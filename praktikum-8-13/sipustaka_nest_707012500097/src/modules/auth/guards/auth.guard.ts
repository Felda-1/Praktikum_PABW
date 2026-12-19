import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../../common/decorators/current-user.decorator.js';
import { AuthService } from '../auth.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const plainToken = header.slice(7).trim();
    if (!plainToken) {
      throw new UnauthorizedException('Unauthenticated.');
    }

    const { user, tokenId } = await this.authService.authenticate(plainToken);
    request.user = user;
    request.authTokenId = tokenId;
    return true;
  }
}
