import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthUserSummary, PERMISSIONS } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import {
  CreateCustomRoleDto,
  InviteAdminDto,
  UpdateMembershipDto,
  UpdateRoleDto,
} from './admin-access.dto';
import { AdminAccessService } from './admin-access.service';

@Controller('admin')
@UseGuards(SessionAuthGuard, PermissionGuard)
export class AdminAccessController {
  constructor(private readonly service: AdminAccessService) {}

  @Get('permissions')
  @RequirePermissions('roles:read')
  listAvailablePermissions() {
    return { permissions: PERMISSIONS };
  }

  @Get('admin-users')
  @RequirePermissions('admin_users:read')
  listAdminUsers() {
    return this.service.listMemberships();
  }

  @Post('admin-users/invite')
  @RequirePermissions('admin_users:write')
  inviteAdmin(@Body() dto: InviteAdminDto, @CurrentUser() user: AuthUserSummary) {
    return this.service.inviteAdmin(dto, user);
  }

  @Patch('admin-users/:id')
  @RequirePermissions('admin_users:write')
  updateAdminMembership(
    @Param('id') id: string,
    @Body() dto: UpdateMembershipDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.service.updateMembership(id, dto, user);
  }

  @Delete('admin-users/:id')
  @RequirePermissions('admin_users:revoke')
  revokeAdminMembership(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.service.revokeMembership(id, user);
  }

  @Get('roles')
  @RequirePermissions('roles:read')
  listRoles() {
    return this.service.listRoles();
  }

  @Post('roles')
  @RequirePermissions('roles:write')
  createRole(@Body() dto: CreateCustomRoleDto, @CurrentUser() user: AuthUserSummary) {
    return this.service.createCustomRole(dto, user);
  }

  @Patch('roles/:id')
  @RequirePermissions('roles:write')
  updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.service.updateRole(id, dto, user);
  }

  @Delete('roles/:id')
  @RequirePermissions('roles:delete')
  deleteRole(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.service.deleteRole(id, user);
  }

  @Get('audit-logs')
  @RequirePermissions('audit_logs:read')
  listAuditLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string,
  ) {
    return this.service.listAuditLogs(
      page ? Number(page) : 1,
      limit ? Number(limit) : 40,
      action,
    );
  }
}
