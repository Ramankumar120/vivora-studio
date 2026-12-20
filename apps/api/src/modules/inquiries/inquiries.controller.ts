import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { InquiryStatus } from '@prisma/client';
import { Request } from 'express';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import {
  AddInquiryNoteDto,
  SubmitContactMessageDto,
  SubmitInquiryDto,
  UpdateInquiryStatusDto,
} from './inquiries.dto';
import { InquiriesService } from './inquiries.service';

@Controller()
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Post('public/inquiries')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  submitInquiry(@Body() dto: SubmitInquiryDto, @Req() req: Request) {
    return this.inquiriesService.submitPublicInquiry(dto, req.ip);
  }

  @Post('public/contact')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  submitContact(@Body() dto: SubmitContactMessageDto, @Req() req: Request) {
    return this.inquiriesService.submitContactMessage(dto, req.ip);
  }

  @Get('admin/inquiries')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:read')
  listAdminInquiries(
    @Query('status') status?: InquiryStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inquiriesService.listAdminInquiries({
      status,
      search,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 25,
    });
  }

  @Get('admin/inquiries/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:read')
  getAdminInquiry(@Param('id') id: string) {
    return this.inquiriesService.getAdminInquiry(id);
  }

  @Patch('admin/inquiries/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:write')
  updateInquiry(
    @Param('id') id: string,
    @Body() dto: UpdateInquiryStatusDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.inquiriesService.updateInquiry(id, dto, user);
  }

  @Post('admin/inquiries/:id/notes')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:write')
  addInquiryNote(
    @Param('id') id: string,
    @Body() dto: AddInquiryNoteDto,
    @CurrentUser() user: AuthUserSummary,
  ) {
    return this.inquiriesService.addInquiryNote(id, dto, user);
  }

  @Post('admin/inquiries/:id/convert-to-project')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:convert')
  convertToProject(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.inquiriesService.convertToProject(id, user);
  }

  @Delete('admin/inquiries/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('inquiries:delete')
  deleteInquiry(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.inquiriesService.deleteInquiry(id, user);
  }
}
