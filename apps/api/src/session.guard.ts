import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import type { Request } from 'express';
import type { PublicUser } from '@premium/shared-types';
import { AuthService } from './auth.service';

export interface AuthenticatedRequest extends Request {
  user: PublicUser;
  sessionToken: string;
  cookies: Record<string, string | undefined>;
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }
    const user = await this.auth.validateToken(token);
    if (!user) {
      throw new UnauthorizedException('Invalid or expired session');
    }
    request.user = user;
    request.sessionToken = token;
    return true;
  }

  extractToken(request: AuthenticatedRequest): string | undefined {
    const authorization = request.headers.authorization;
    if (authorization?.startsWith('Bearer ')) {
      return authorization.slice('Bearer '.length);
    }
    return request.cookies?.premium_session;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(@Inject(SessionGuard) private readonly sessionGuard: SessionGuard) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const allowed = await this.sessionGuard.canActivate(context);
    if (!allowed) {
      return false;
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (request.user.role !== 'admin') {
      throw new ForbiddenException('Administrator role required');
    }
    return true;
  }
}
