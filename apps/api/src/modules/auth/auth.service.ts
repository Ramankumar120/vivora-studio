import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdminMembershipStatus } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { generateSecureToken, hashToken } from '../../common/security/sanitize.util';

export interface GoogleIdentityPayload {
  email: string;
  emailVerified: boolean;
  sub: string;
  name: string;
  avatarUrl: string | null;
}

export interface SessionIssuanceResult {
  rawSessionToken: string;
  csrfSecret: string;
  expiresAt: Date;
  userId: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  isGoogleOAuthConfigured(): boolean {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.config.get<string>('GOOGLE_CLIENT_SECRET');
    return Boolean(clientId && clientSecret);
  }

  private createOAuthClient(): OAuth2Client {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.config.get<string>('GOOGLE_CLIENT_SECRET');
    const redirectUri = this.config.get<string>('GOOGLE_CALLBACK_URL');
    if (!clientId || !clientSecret || !redirectUri) {
      throw new UnauthorizedException(
        'Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL.',
      );
    }
    return new OAuth2Client(clientId, clientSecret, redirectUri);
  }

  generateGoogleAuthUrl(state: string): string {
    const client = this.createOAuthClient();
    return client.generateAuthUrl({
      access_type: 'online',
      scope: ['openid', 'email', 'profile'],
      state,
      prompt: 'select_account',
    });
  }

  async exchangeCodeForGoogleIdentity(code: string): Promise<GoogleIdentityPayload> {
    const client = this.createOAuthClient();
    const { tokens } = await client.getToken(code);
    if (!tokens.id_token) {
      throw new UnauthorizedException('Google did not return an ID token.');
    }

    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.sub) {
      throw new UnauthorizedException('Invalid Google identity payload.');
    }

    return {
      email: payload.email.trim().toLowerCase(),
      emailVerified: Boolean(payload.email_verified),
      sub: payload.sub,
      name: payload.name || payload.email.split('@')[0],
      avatarUrl: payload.picture || null,
    };
  }

  async authenticateGoogleIdentity(
    identity: GoogleIdentityPayload,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<
    | { ok: true; session: SessionIssuanceResult }
    | { ok: false; reason: 'unverified_email' | 'unauthorized' | 'suspended' | 'revoked' }
  > {
    if (!identity.emailVerified) {
      await this.audit.record({
        actorEmail: identity.email,
        action: 'AUTH_DENIED_UNVERIFIED_EMAIL',
        targetType: 'Auth',
        ipAddress,
        userAgent,
      });
      return { ok: false, reason: 'unverified_email' };
    }

    const user = await this.prisma.user.findUnique({
      where: { email: identity.email },
      include: {
        membership: {
          include: { role: true },
        },
      },
    });

    if (!user || !user.membership) {
      await this.audit.record({
        actorEmail: identity.email,
        action: 'AUTH_DENIED_UNINVITED',
        targetType: 'Auth',
        ipAddress,
        userAgent,
        metadata: { googleSub: identity.sub },
      });
      return { ok: false, reason: 'unauthorized' };
    }

    const membership = user.membership;
    if (membership.status === AdminMembershipStatus.SUSPENDED) {
      await this.audit.record({
        actorId: user.id,
        actorEmail: user.email,
        action: 'AUTH_DENIED_SUSPENDED',
        targetType: 'AdminMembership',
        targetId: membership.id,
        ipAddress,
        userAgent,
      });
      return { ok: false, reason: 'suspended' };
    }

    if (membership.status === AdminMembershipStatus.REVOKED) {
      await this.audit.record({
        actorId: user.id,
        actorEmail: user.email,
        action: 'AUTH_DENIED_REVOKED',
        targetType: 'AdminMembership',
        targetId: membership.id,
        ipAddress,
        userAgent,
      });
      return { ok: false, reason: 'revoked' };
    }

    const ttlHours = Number(this.config.get<string>('SESSION_TTL_HOURS') || '24');
    const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
    const rawSessionToken = generateSecureToken(32);
    const tokenHash = hashToken(rawSessionToken);
    const csrfSecret = generateSecureToken(24);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          googleSub: identity.sub,
          name: identity.name,
          avatarUrl: identity.avatarUrl,
          emailVerified: true,
          lastLoginAt: new Date(),
        },
      });

      if (membership.status === AdminMembershipStatus.INVITED) {
        await tx.adminMembership.update({
          where: { id: membership.id },
          data: {
            status: AdminMembershipStatus.ACTIVE,
            activatedAt: new Date(),
          },
        });
      }

      await tx.session.create({
        data: {
          tokenHash,
          csrfSecret,
          userId: user.id,
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
          expiresAt,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          actorEmail: user.email,
          action: 'AUTH_LOGIN_SUCCESS',
          targetType: 'Session',
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
          metadata: { roleKey: membership.role.key },
        },
      });
    });

    this.logger.log(`Authenticated admin ${user.email} (${membership.role.key})`);

    return {
      ok: true,
      session: {
        rawSessionToken,
        csrfSecret,
        expiresAt,
        userId: user.id,
      },
    };
  }

  async revokeSession(sessionId: string, actorId: string, actorEmail: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { id: sessionId, userId: actorId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'AUTH_LOGOUT',
      targetType: 'Session',
      targetId: sessionId,
    });
  }

  async revokeAllSessionsForUser(userId: string, actorId: string, actorEmail: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'AUTH_REVOKE_ALL_SESSIONS',
      targetType: 'User',
      targetId: userId,
    });
  }

  async listUserSessions(userId: string) {
    return this.prisma.session.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        lastActiveAt: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { lastActiveAt: 'desc' },
    });
  }
}
