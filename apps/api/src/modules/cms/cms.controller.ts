import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import { UpdateSitePageDto, UpdateStudioSettingsDto, UpsertServiceDto } from './cms.dto';
import { CmsService } from './cms.service';

@Controller()
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  // --- Public CMS APIs ---
  @Get('public/settings')
  getPublicSettings() {
    return this.cmsService.getPublicSettings();
  }

  @Get('public/pages/:slug')
  getPublicPage(@Param('slug') slug: string) {
    return this.cmsService.getPublicPage(slug);
  }

  @Get('public/services')
  getPublicServices() {
    return this.cmsService.listPublicServices();
  }

  @Get('public/services/:slug')
  getPublicServiceBySlug(@Param('slug') slug: string) {
    return this.cmsService.getPublicServiceBySlug(slug);
  }

  // --- Admin Dashboard ---
  @Get('admin/dashboard')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('dashboard:view')
  getDashboard(@CurrentUser() user: AuthUserSummary) {
    return this.cmsService.getDashboardOverview(user.permissions, user.id, user.isOwner);
  }

  // --- Admin Studio Settings ---
  @Get('admin/settings')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('settings:read')
  getAdminSettings() {
    return this.cmsService.getAdminSettings();
  }

  @Put('admin/settings')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('settings:write')
  updateAdminSettings(@Body() dto: UpdateStudioSettingsDto, @CurrentUser() user: AuthUserSummary) {
    return this.cmsService.updateAdminSettings(dto, user.id, user.email);
  }

  // --- Admin CMS Pages ---
  @Get('admin/pages')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('content:read')
  listAdminPages() {
    return this.cmsService.listAdminPages();
  }

  @Get('admin/pages/:slug')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('content:read')
  getAdminPage(@Param('slug') slug: string) {
    return this.cmsService.getAdminPage(slug);
  }

  @Put('admin/pages/:slug')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('content:write')
  updateAdminPage(
    @Param('slug') slug: string,
    @Body() dto: UpdateSitePageDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.cmsService.updateAdminPageDraft(slug, dto, user.id, user.email);
  }

  @Post('admin/pages/:slug/publish')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('content:publish')
  publishAdminPage(@Param('slug') slug: string, @CurrentUser() user: AuthUserSummary) {
    return this.cmsService.publishAdminPage(slug, user.id, user.email);
  }

  // --- Admin Services ---
  @Get('admin/services')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('services:read')
  listAdminServices() {
    return this.cmsService.listAdminServices();
  }

  @Post('admin/services')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('services:write')
  createService(@Body() dto: UpsertServiceDto, @CurrentUser() user: AuthUserSummary) {
    return this.cmsService.createService(dto, user.id, user.email);
  }

  @Patch('admin/services/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('services:write')
  updateService(
    @Param('id') id: string,
    @Body() dto: Partial<UpsertServiceDto>,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.cmsService.updateService(id, dto, user.id, user.email);
  }

  @Delete('admin/services/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('services:delete')
  deleteService(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.cmsService.deleteService(id, user.id, user.email);
  }
}
