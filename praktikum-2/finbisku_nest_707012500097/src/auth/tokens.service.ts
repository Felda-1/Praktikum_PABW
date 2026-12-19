import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomUUID } from 'crypto';
import { EntityManager, Repository } from 'typeorm';
import { PersonalAccessToken } from './entities/personal-access-token.entity';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { User } from '../users/entities/user.entity';

const USER_MORPH_TYPE = 'App\\Models\\User';
const JWT_TOKEN_NAME = 'jwt';

@Injectable()
export class TokensService {
  constructor(
    @InjectRepository(PersonalAccessToken)
    private readonly tokensRepository: Repository<PersonalAccessToken>,
    private readonly jwtService: JwtService,
  ) {}

  async issueToken(
    user: User,
    manager?: EntityManager,
  ): Promise<{ token: string; expiresAt: Date | null }> {
    const jti = randomUUID();
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti,
    };
    const token = await this.jwtService.signAsync(payload);
    const decoded = this.jwtService.decode<{ exp?: number } | null>(token);
    const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000) : null;

    const repository = manager
      ? manager.getRepository(PersonalAccessToken)
      : this.tokensRepository;

    const record = repository.create({
      tokenableType: USER_MORPH_TYPE,
      tokenableId: user.id,
      name: JWT_TOKEN_NAME,
      token: this.hashJti(jti),
      abilities: JSON.stringify(['*']),
      lastUsedAt: null,
      expiresAt,
    });
    await repository.save(record);

    return { token, expiresAt };
  }

  async isTokenActive(jti: string, userId: number): Promise<boolean> {
    const record = await this.tokensRepository.findOne({
      where: {
        token: this.hashJti(jti),
        tokenableId: userId,
        tokenableType: USER_MORPH_TYPE,
      },
    });

    if (!record) {
      return false;
    }

    return !record.expiresAt || record.expiresAt.getTime() > Date.now();
  }

  async revokeToken(jti: string, userId: number): Promise<void> {
    await this.tokensRepository.delete({
      token: this.hashJti(jti),
      tokenableId: userId,
      tokenableType: USER_MORPH_TYPE,
    });
  }

  private hashJti(jti: string): string {
    return createHash('sha256').update(jti).digest('hex');
  }
}
