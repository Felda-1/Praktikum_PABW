import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Repository } from 'typeorm';
import type { AuthData, PublicUser } from '../../common/interfaces/api-response.interface.js';
import { ValidationException } from '../../common/exceptions/validation.exception.js';
import { serializeUser } from '../../common/utils/resource.serializer.js';
import { User } from '../users/entities/user.entity.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { PersonalAccessToken } from './entities/personal-access-token.entity.js';

const BCRYPT_ROUNDS = 12;
const TOKEN_NAME = 'api-token';
const TOKENABLE_TYPE = 'App\\Models\\User';

function hashToken(secret: string): string {
  return createHash('sha256').update(secret).digest('hex');
}

function hashesMatch(a: string, b: string): boolean {
  const first = Buffer.from(a, 'utf8');
  const second = Buffer.from(b, 'utf8');
  return first.length === second.length && timingSafeEqual(first, second);
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(PersonalAccessToken)
    private readonly tokenRepository: Repository<PersonalAccessToken>,
  ) {}

  async register(dto: RegisterDto): Promise<{ message: string; data: AuthData }> {
    if (dto.password !== dto.password_confirmation) {
      throw new ValidationException({
        password: ['Konfirmasi password tidak cocok.'],
      });
    }

    const email = dto.email.trim().toLowerCase();
    const existing = await this.userRepository.findOne({ where: { email } });
    if (existing) {
      throw new ValidationException({ email: ['Email sudah digunakan.'] });
    }

    const user = this.userRepository.create({
      name: dto.name.trim(),
      email,
      password: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      email_verified_at: null,
      remember_token: null,
    });
    const saved = await this.userRepository.save(user);
    const token = await this.issueToken(saved.id);

    return {
      message: 'Registrasi berhasil.',
      data: {
        user: serializeUser(saved),
        token,
        token_type: 'Bearer',
      },
    };
  }

  async login(dto: LoginDto): Promise<{ message: string; data: AuthData }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const token = await this.issueToken(user.id);

    return {
      message: 'Login berhasil.',
      data: {
        user: serializeUser(user),
        token,
        token_type: 'Bearer',
      },
    };
  }

  async logout(tokenId: number): Promise<{ message: string }> {
    await this.tokenRepository.delete({ id: tokenId });
    return { message: 'Logout berhasil.' };
  }

  me(user: User): { message: string; data: PublicUser } {
    return {
      message: 'Data pengguna berhasil diambil.',
      data: serializeUser(user),
    };
  }

  async authenticate(plainToken: string): Promise<{ user: User; tokenId: number }> {
    const separator = plainToken.indexOf('|');
    if (separator <= 0) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const id = Number(plainToken.slice(0, separator));
    const secret = plainToken.slice(separator + 1);
    if (!Number.isInteger(id) || id <= 0 || secret.length === 0) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const tokenRow = await this.tokenRepository.findOne({ where: { id } });
    if (!tokenRow || tokenRow.tokenable_type !== TOKENABLE_TYPE) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    if (!hashesMatch(tokenRow.token, hashToken(secret))) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    if (tokenRow.expires_at && tokenRow.expires_at.getTime() < Date.now()) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const user = await this.userRepository.findOne({ where: { id: tokenRow.tokenable_id } });
    if (!user) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    await this.tokenRepository.update({ id: tokenRow.id }, { last_used_at: new Date() });
    return { user, tokenId: tokenRow.id };
  }

  private async issueToken(userId: number): Promise<string> {
    const secret = randomBytes(20).toString('hex');
    const token = this.tokenRepository.create({
      tokenable_type: TOKENABLE_TYPE,
      tokenable_id: userId,
      name: TOKEN_NAME,
      token: hashToken(secret),
      abilities: null,
      last_used_at: null,
      expires_at: null,
    });
    const saved = await this.tokenRepository.save(token);
    return `${saved.id}|${secret}`;
  }
}
