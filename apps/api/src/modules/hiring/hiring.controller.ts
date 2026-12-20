import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApplicationStatus } from '@prisma/client';
import { Response } from 'express';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import {
  ReviewApplicationDto,
  SubmitCareerApplicationDto,
  SubmitProjectHiringApplicationDto,
  UpsertCareerOpeningDto,
  UpsertProjectHiringOpeningDto,
} from './hiring.dto';
import { HiringService } from './hiring.service';

@Controller()
export class HiringController {
  constructor(private readonly hiringService: HiringService) {}

  // --- Public Project-Based Hiring ---
  @Get('public/project-hiring')
  listPublicProjectHiring() {
    return this.hiringService.listPublicProjectHiring();
  }

  @Post('public/project-hiring/:openingId/apply')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  applyProjectHiring(
    @Param('openingId') openingId: string,
    @Body() dto: SubmitProjectHiringApplicationDto,
  ) {
    return this.hiringService.submitProjectHiringApplication(openingId, dto);
  }

  // --- Public Studio Careers ---
  @Get('public/careers')
  listPublicCareers() {
    return this.hiringService.listPublicCareers();
  }

  @Get('public/careers/:slug')
  getPublicCareer(@Param('slug') slug: string) {
    return this.hiringService.getPublicCareerBySlug(slug);
  }

  @Post('public/careers/:careerId/apply')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  applyCareer(@Param('careerId') careerId: string, @Body() dto: SubmitCareerApplicationDto) {
    return this.hiringService.submitCareerApplication(careerId, dto);
  }

  // --- Admin Project-Based Hiring ---
  @Get('admin/project-hiring')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('project_hiring:read')
  listAdminProjectHiring() {
    return this.hiringService.listAdminProjectHiring();
  }

  @Post('admin/project-hiring')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('project_hiring:write')
  createProjectHiring(
    @Body() dto: UpsertProjectHiringOpeningDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.hiringService.createProjectHiringOpening(dto, user);
  }

  @Patch('admin/project-hiring/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('project_hiring:write')
  updateProjectHiring(
    @Param('id') id: string,
    @Body() dto: Partial<UpsertProjectHiringOpeningDto>,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.hiringService.updateProjectHiringOpening(id, dto, user);
  }

  @Get('admin/project-hiring/applications')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('project_hiring:read')
  listProjectHiringApps(
    @Query('openingId') openingId?: string,
    @Query('status') status?: ApplicationStatus,
  ) {
    return this.hiringService.listProjectHiringApplications(openingId, status);
  }

  @Patch('admin/project-hiring/applications/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('project_hiring:review')
  reviewProjectHiringApp(
    @Param('id') id: string,
    @Body() dto: ReviewApplicationDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.hiringService.reviewProjectHiringApplication(id, dto, user);
  }

  // --- Admin Studio Careers ---
  @Get('admin/careers')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:read')
  listAdminCareers() {
    return this.hiringService.listAdminCareers();
  }

  @Post('admin/careers')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:write')
  createCareer(@Body() dto: UpsertCareerOpeningDto, @CurrentUser() user: AuthUserSummary) {
    return this.hiringService.createCareerOpening(dto, user);
  }

  @Patch('admin/careers/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:write')
  updateCareer(
    @Param('id') id: string,
    @Body() dto: Partial<UpsertCareerOpeningDto>,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.hiringService.updateCareerOpening(id, dto, user);
  }

  @Get('admin/careers/applications')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:read')
  listCareerApps(
    @Query('careerId') careerId?: string,
    @Query('status') status?: ApplicationStatus,
  ) {
    return this.hiringService.listCareerApplications(careerId, status);
  }

  @Get('admin/careers/applications/export')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:export')
  async exportCareerApps(
    @Query('careerId') careerId: string | undefined,
    @CurrentUser() user: AuthUserSummary,
    @Res() res: Response,
  ) {
    const csv = await this.hiringService.exportCareerApplicationsCsv(careerId, user);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="vyora-career-applications.csv"');
    return res.send(csv);
  }

  @Patch('admin/careers/applications/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('careers:review')
  reviewCareerApp(
    @Param('id') id: string,
    @Body() dto: ReviewApplicationDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.hiringService.reviewCareerApplication(id, dto, user);
  }
}
