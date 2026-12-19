import { Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { ValidationFailedException } from '../common/exceptions/validation-failed.exception';
import { User } from '../users/entities/user.entity';
import { serializeUser, UserResponse } from '../users/user.serializer';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
import { TokensService } from './tokens.service';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly tokensService: TokensService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    try {
      const result = await this.dataSource.transaction(async (manager) => {
        const usersRepository = manager.getRepository(User);
        const existing = await usersRepository.findOne({
          where: { email: dto.email },
        });

        if (existing) {
          throw new ValidationFailedException({
            email: ['Email sudah terdaftar.'],
          });
        }

        const user = usersRepository.create({
          name: dto.name,
          email: dto.email,
          password: passwordHash,
          role: 'user',
          emailVerifiedAt: null,
          rememberToken: null,
        });
        await usersRepository.save(user);

        const { token } = await this.tokensService.issueToken(user, manager);
        return { user, token };
      });

      return {
        message: 'Registrasi berhasil.',
        data: {
          user: serializeUser(result.user),
          token: result.token,
          token_type: 'Bearer',
        },
      };
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string } | undefined;
        if (driverError?.code === 'ER_DUP_ENTRY') {
          throw new ValidationFailedException({
            email: ['Email sudah terdaftar.'],
          });
        }
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const { token } = await this.tokensService.issueToken(user);

    return {
      message: 'Login berhasil.',
      data: {
        user: serializeUser(user),
        token,
        token_type: 'Bearer',
      },
    };
  }

  async logout(user: AuthenticatedUser): Promise<{ message: string }> {
    await this.tokensService.revokeToken(user.jti, user.id);
    return { message: 'Logout berhasil.' };
  }

  async me(userId: number): Promise<{ message: string; data: UserResponse }> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    return {
      message: 'Data pengguna berhasil diambil.',
      data: serializeUser(user),
    };
  }
}
