import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthUserSummary } from '@vyora/shared-types';
import { constantTimeEqual, generateSecureToken } from '../../common/security/sanitize.util';
import { AuthenticatedRequest, CurrentUser } from './auth.decorators';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME, SessionAuthGuard } from './auth.guards';
import { AuthService } from './auth.service';

const OAUTH_STATE_COOKIE = 'vyora_oauth_state';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions(httpOnly: boolean, maxAgeMs?: number) {
    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    const secure = this.config.get<string>('COOKIE_SECURE') === 'true' || isProd;
    const domain = this.config.get<string>('COOKIE_DOMAIN') || undefined;
    return {
      httpOnly,
      secure,
      sameSite: 'lax' as const,
      path: '/',
      ...(domain ? { domain } : {}),
      ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
    };
  }

  @Get('status')
  getAuthStatus() {
    return {
      googleOAuthConfigured: this.authService.isGoogleOAuthConfigured(),
    };
  }

  @Get('google')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  initiateGoogleLogin(@Res() res: Response) {
    const webUrl = this.config.get<string>('WEB_URL') || 'http://localhost:5173';
    if (!this.authService.isGoogleOAuthConfigured()) {
      return res.redirect(`${webUrl}/admin/access-denied?reason=oauth_not_configured`);
    }

    const state = generateSecureToken(24);
    res.cookie(OAUTH_STATE_COOKIE, state, this.cookieOptions(true, 10 * 60 * 1000));
    const url = this.authService.generateGoogleAuthUrl(state);
    return res.redirect(url);
  }

  @Get('google/callback')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async handleGoogleCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') oauthError: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const webUrl = this.config.get<string>('WEB_URL') || 'http://localhost:5173';
    const expectedState = req.cookies?.[OAUTH_STATE_COOKIE];
    res.clearCookie(OAUTH_STATE_COOKIE, this.cookieOptions(true));

    if (oauthError) {
      return res.redirect(`${webUrl}/admin/access-denied?reason=oauth_cancelled`);
    }

    if (!code || !state || !expectedState || !constantTimeEqual(state, expectedState)) {
      return res.redirect(`${webUrl}/admin/access-denied?reason=invalid_state`);
    }

    try {
      const identity = await this.authService.exchangeCodeForGoogleIdentity(code);
      const result = await this.authService.authenticateGoogleIdentity(
        identity,
        req.ip,
        req.headers['user-agent'],
      );

      if (!result.ok) {
        return res.redirect(`${webUrl}/admin/access-denied?reason=${result.reason}`);
      }

      const maxAgeMs = result.session.expiresAt.getTime() - Date.now();
      res.cookie(
        SESSION_COOKIE_NAME,
        result.session.rawSessionToken,
        this.cookieOptions(true, maxAgeMs),
      );
      res.cookie(
        CSRF_COOKIE_NAME,
        result.session.csrfSecret,
        this.cookieOptions(false, maxAgeMs),
      );

      return res.redirect(`${webUrl}/admin/dashboard`);
    } catch {
      return res.redirect(`${webUrl}/admin/access-denied?reason=verification_failed`);
    }
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  getCurrentUser(@CurrentUser() user: AuthUserSummary, @Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response) {
    // Ensure CSRF cookie stays synchronized with active session
    res.cookie(CSRF_COOKIE_NAME, req.csrfSecret, this.cookieOptions(false));
    return {
      user,
      csrfToken: req.csrfSecret,
    };
  }

  @Get('sessions')
  @UseGuards(SessionAuthGuard)
  async listSessions(@CurrentUser() user: AuthUserSummary, @Req() req: AuthenticatedRequest) {
    const sessions = await this.authService.listUserSessions(user.id);
    return sessions.map((s) => ({
      ...s,
      isCurrent: s.id === req.sessionId,
    }));
  }

  @Delete('sessions/:id')
  @UseGuards(SessionAuthGuard)
  async revokeSpecificSession(
    @Param('id') id: string,
    @CurrentUser() user: AuthUserSummary,
  ) {
    await this.authService.revokeSession(id, user.id, user.email);
    return { revoked: true };
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard)
  async logout(
    @CurrentUser() user: AuthUserSummary,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.revokeSession(req.sessionId, user.id, user.email);
    res.clearCookie(SESSION_COOKIE_NAME, this.cookieOptions(true));
    res.clearCookie(CSRF_COOKIE_NAME, this.cookieOptions(false));
    return { loggedOut: true };
  }

  @Post('logout-all')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard)
  async logoutAll(
    @CurrentUser() user: AuthUserSummary,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.revokeAllSessionsForUser(user.id, user.id, user.email);
    res.clearCookie(SESSION_COOKIE_NAME, this.cookieOptions(true));
    res.clearCookie(CSRF_COOKIE_NAME, this.cookieOptions(false));
    return { loggedOutAll: true };
  }
}
