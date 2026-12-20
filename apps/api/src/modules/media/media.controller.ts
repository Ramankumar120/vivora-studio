import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { MediaVisibility } from '@prisma/client';
import { Response } from 'express';
import { AuthUserSummary } from '@vyora/shared-types';
import { CurrentUser, RequirePermissions } from '../auth/auth.decorators';
import { PermissionGuard, SessionAuthGuard } from '../auth/auth.guards';
import { MediaService } from './media.service';

@Controller()
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  // Public media streaming (ONLY PUBLIC assets; PRIVATE resumes/attachments strictly blocked)
  @Get('media/public/:id')
  async streamPublicAsset(@Param('id') id: string, @Res() res: Response) {
    const result = await this.mediaService.readAssetStream(id, false);
    res.setHeader('Content-Type', result.asset.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (result.buffer) {
      return res.send(result.buffer);
    }
    return result.stream?.pipe(res);
  }

  // Public upload endpoint for resumes & inquiry attachments (strictly stored PRIVATE)
  @Post('public/uploads/private')
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file'))
  async uploadPublicSubmissionAttachment(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    const safeFolder = folder === 'resumes' ? 'resumes' : 'inquiry-attachments';
    const asset = await this.mediaService.saveUploadedFile(file, {
      visibility: MediaVisibility.PRIVATE,
      folder: safeFolder,
    });
    return {
      assetId: asset.id,
      originalName: asset.originalName,
      mimeType: asset.mimeType,
      sizeBytes: asset.sizeBytes,
    };
  }

  // Admin Media Library
  @Get('admin/media')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('media:read')
  listAdminMedia(
    @Query('folder') folder?: string,
    @Query('visibility') visibility?: MediaVisibility,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.mediaService.listAssets({
      folder,
      visibility,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 30,
    });
  }

  @Post('admin/media')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('media:write')
  @UseInterceptors(FileInterceptor('file'))
  uploadAdminMedia(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUserSummary,
    @Body('visibility') visibility?: MediaVisibility,
    @Body('folder') folder?: string,
    @Body('altText') altText?: string,
  ) {
    const resolvedVisibility =
      visibility === MediaVisibility.PRIVATE ? MediaVisibility.PRIVATE : MediaVisibility.PUBLIC;
    return this.mediaService.saveUploadedFile(file, {
      visibility: resolvedVisibility,
      folder: folder || 'studio',
      altText,
      uploadedById: user.id,
      actorEmail: user.email,
    });
  }

  // Private document streaming for authorized staff ONLY (resumes, inquiry files)
  @Get('admin/media/private/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('media:private_read')
  async streamPrivateAsset(@Param('id') id: string, @Res() res: Response) {
    const result = await this.mediaService.readAssetStream(id, true);
    res.setHeader('Content-Type', result.asset.mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(result.asset.originalName)}"`,
    );
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (result.buffer) {
      return res.send(result.buffer);
    }
    return result.stream?.pipe(res);
  }

  @Delete('admin/media/:id')
  @UseGuards(SessionAuthGuard, PermissionGuard)
  @RequirePermissions('media:delete')
  deleteAdminMedia(@Param('id') id: string, @CurrentUser() user: AuthUserSummary) {
    return this.mediaService.deleteAsset(id, user.id, user.email);
  }
}
