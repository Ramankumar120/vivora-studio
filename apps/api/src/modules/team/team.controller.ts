import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import { UpsertTeamMemberDto } from './team.dto';
import { TeamService } from './team.service';

@Controller()
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('public/team')
  listPublicTeam() {
    return this.teamService.listPublicTeam();
  }

  @Get('admin/team')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('team:read')
  listAdminTeam() {
    return this.teamService.listAdminTeam();
  }

  @Post('admin/team')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('team:write')
  createTeamMember(@Body() dto: UpsertTeamMemberDto, @CurrentUser() user: AuthUserSummary) {
    return this.teamService.createTeamMember(dto, user.id, user.email);
  }

  @Patch('admin/team/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('team:write')
  updateTeamMember(
    @Param('id') id: string,
    @Body() dto: Partial<UpsertTeamMemberDto>,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.teamService.updateTeamMember(id, dto, user.id, user.email);
  }

  @Delete('admin/team/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('team:delete')
  deleteTeamMember(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.teamService.deleteTeamMember(id, user.id, user.email);
  }
}
