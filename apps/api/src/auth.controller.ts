import { Body, Controller, Get, Inject, Post, Req, Res, UseGuards, ValidationPipe } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
import { SessionGuard, type AuthenticatedRequest } from './session.guard';

const COOKIE_NAME = 'premium_session';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
    path: '/'
  };
}

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body(new ValidationPipe({ expectedType: RegisterDto, whitelist: true, transform: true })) dto: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.register(dto.email, dto.password);
    response.cookie(COOKIE_NAME, result.token, cookieOptions());
    return result;
  }

  @Post('login')
  async login(@Body(new ValidationPipe({ expectedType: LoginDto, whitelist: true, transform: true })) dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(dto.email, dto.password);
    response.cookie(COOKIE_NAME, result.token, cookieOptions());
    return result;
  }

  @Post('logout')
  async logout(@Req() request: AuthenticatedRequest, @Res({ passthrough: true }) response: Response) {
    const token = request.headers.authorization?.startsWith('Bearer ')
      ? request.headers.authorization.slice('Bearer '.length)
      : request.cookies?.premium_session;
    if (token) {
      await this.auth.logout(token);
    }
    response.clearCookie(COOKIE_NAME, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  @UseGuards(SessionGuard)
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}
