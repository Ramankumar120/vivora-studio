import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProjectStatus } from '@prisma/client';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import { AssignProjectMemberDto, CreateProjectDto } from './projects.dto';
import { ProjectsService } from './projects.service';

@Controller()
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  // --- Public Work / Case Studies ---
  @Get('public/projects')
  listPublicProjects(
    @Query('category') category?: string,
    @Query('featured') featured?: string,
  ) {
    return this.projectsService.listPublicProjects({
      category,
      featured: featured === 'true',
    });
  }

  @Get('public/projects/:slug')
  getPublicProject(@Param('slug') slug: string) {
    return this.projectsService.getPublicProjectBySlug(slug);
  }

  private assertCanReadProjects(user: AuthUserSummary) {
    if (
      !user.isOwner &&
      !user.permissions.includes('projects:read_all') &&
      !user.permissions.includes('projects:read_assigned')
    ) {
      throw new ForbiddenException('Insufficient permissions to view projects.');
    }
  }

  // --- Admin Projects ---
  @Get('admin/projects')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  listAdminProjects(
    @CurrentUser() user: AuthUserSummary,
    @Query('status') status?: ProjectStatus,
    @Query('search') search?: string,
  ) {
    this.assertCanReadProjects(user);
    return this.projectsService.listAdminProjects(user, { status, search });
  }

  @Get('admin/projects/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  getAdminProject(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    this.assertCanReadProjects(user);
    return this.projectsService.getAdminProject(id, user);
  }

  @Post('admin/projects')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('projects:write')
  createProject(@Body() dto: CreateProjectDto, @CurrentUser() user: AuthUserSummary) {
    return this.projectsService.createProject(dto, user);
  }

  @Patch('admin/projects/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('projects:write')
  updateProject(
    @Param('id') id: string,
    @Body() dto: Partial<CreateProjectDto>,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.projectsService.updateProject(id, dto, user);
  }

  @Delete('admin/projects/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('projects:delete')
  deleteProject(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.projectsService.deleteProject(id, user);
  }

  @Post('admin/projects/:id/assignments')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('projects:assign')
  assignMember(
    @Param('id') id: string,
    @Body() dto: AssignProjectMemberDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.projectsService.assignMember(id, dto, user);
  }

  @Delete('admin/projects/:id/assignments/:userId')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('projects:assign')
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.projectsService.removeMember(id, userId, user);
  }
}
