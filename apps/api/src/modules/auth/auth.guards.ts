import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, PERMISSIONS } from '@vyora/shared-types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { constantTimeEqual, hashToken } from '../../common/security/sanitize.util';
import { AuthenticatedRequest, PERMISSIONS_KEY, SKIP_CSRF_KEY } from './auth.decorators';

export const SESSION_COOKIE_NAME = 'vyora_sid';
export const CSRF_COOKIE_NAME = 'vyora_csrf';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const rawSid = req.cookies?.[SESSION_COOKIE_NAME];

    if (!rawSid || typeof rawSid !== 'string') {
      throw new UnauthorizedException('Authentication required.');
    }

    const tokenHash = hashToken(rawSid);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            membership: {
              include: {
                role: true,
              },
            },
          },
        },
      },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('Session expired or revoked.');
    }

    const membership = session.user.membership;
    if (!membership || membership.status !== 'ACTIVE') {
      throw new ForbiddenException('Administrator membership is not active.');
    }

    const mutatingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
    const skipCsrf = this.reflector.getAllAndOverride<boolean>(SKIP_CSRF_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (mutatingMethods.has(req.method.toUpperCase()) && !skipCsrf) {
      const headerVal = req.headers['x-csrf-token'];
      const csrfHeader = Array.isArray(headerVal) ? headerVal[0] : headerVal;
      if (!csrfHeader || !constantTimeEqual(csrfHeader, session.csrfSecret)) {
        throw new ForbiddenException('Invalid or missing CSRF token.');
      }
    }

    const isOwner = membership.role.key === 'OWNER';
    const permissions = isOwner
      ? [...PERMISSIONS]
      : (Array.from(
          new Set([...membership.role.permissions, ...membership.customPermissions]),
        ) as Permission[]);

    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      avatarUrl: session.user.avatarUrl,
      membershipId: membership.id,
      membershipStatus: membership.status,
      roleKey: membership.role.key,
      roleName: membership.role.name,
      isOwner,
      permissions,
    };
    req.sessionId = session.id;
    req.csrfSecret = session.csrfSecret;

    // Best-effort touch lastActiveAt without blocking request latency
    this.prisma.session
      .update({
        where: { id: session.id },
        data: { lastActiveAt: new Date() },
      })
      .catch(() => undefined);

    return true;
  }
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required || required.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!req.user) {
      throw new UnauthorizedException('Authentication required.');
    }

    if (req.user.isOwner) {
      return true;
    }

    const granted = new Set(req.user.permissions);
    const hasAll = required.every((perm) => granted.has(perm));
    if (!hasAll) {
      throw new ForbiddenException('Insufficient permissions for this operation.');
    }

    return true;
  }
}
