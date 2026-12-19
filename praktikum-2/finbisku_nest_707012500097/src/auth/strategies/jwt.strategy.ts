import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { TokensService } from '../tokens.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly tokensService: TokensService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0 || !payload.jti) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const active = await this.tokensService.isTokenActive(payload.jti, userId);
    if (!active) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      jti: payload.jti,
      tokenExpiresAt: payload.exp ? new Date(payload.exp * 1000) : null,
    };
  }
}
