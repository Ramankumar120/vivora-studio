import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Permission, AuthUserSummary } from '@vyora/shared-types';

export const PERMISSIONS_KEY = 'vyora_required_permissions';
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

export const SKIP_CSRF_KEY = 'vyora_skip_csrf';
export const SkipCsrf = () => SetMetadata(SKIP_CSRF_KEY, true);

export interface AuthenticatedRequest {
  user: AuthUserSummary;
  sessionId: string;
  csrfSecret: string;
  cookies?: Record<string, string>;
  headers: Record<string, string | string[] | undefined>;
  method: string;
  ip?: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserSummary => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user;
  },
);
