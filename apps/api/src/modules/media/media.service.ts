import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { MediaVisibility } from '@prisma/client';
import { promises as fs } from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Readable } from 'stream';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../../common/audit/audit.service';
import { sanitizePlainText } from '../../common/security/sanitize.util';

const ALLOWED_PUBLIC_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'application/pdf',
]);

const ALLOWED_PRIVATE_MIMES = new Set([
  ...ALLOWED_PUBLIC_MIMES,
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

@Injectable()
export class MediaService {
  private readonly driver: 'local' | 's3';
  private readonly localRoot: string;
  private readonly s3Client: S3Client | null = null;
  private readonly s3Bucket: string;
  private readonly maxBytes: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {
    this.driver = this.config.get<string>('STORAGE_DRIVER') === 's3' ? 's3' : 'local';
    this.localRoot = path.resolve(this.config.get<string>('LOCAL_STORAGE_PATH') || './storage');
    this.s3Bucket = this.config.get<string>('S3_BUCKET') || 'vyora-studio-media';
    const maxMb = Number(this.config.get<string>('MAX_UPLOAD_MB') || '25');
    this.maxBytes = maxMb * 1024 * 1024;

    if (this.driver === 's3') {
      const endpoint = this.config.get<string>('S3_ENDPOINT');
      this.s3Client = new S3Client({
        region: this.config.get<string>('S3_REGION') || 'us-east-1',
        ...(endpoint ? { endpoint, forcePathStyle: true } : {}),
        credentials: {
          accessKeyId: this.config.get<string>('S3_ACCESS_KEY_ID') || '',
          secretAccessKey: this.config.get<string>('S3_SECRET_ACCESS_KEY') || '',
        },
      });
    }
  }

  validateUpload(file: Express.Multer.File | undefined, visibility: MediaVisibility): Express.Multer.File {
    if (!file) {
      throw new BadRequestException('No file uploaded.');
    }
    if (file.size <= 0 || file.size > this.maxBytes) {
      throw new BadRequestException(`File size must be between 1 byte and ${this.maxBytes} bytes.`);
    }
    const allowed = visibility === MediaVisibility.PUBLIC ? ALLOWED_PUBLIC_MIMES : ALLOWED_PRIVATE_MIMES;
    if (!allowed.has(file.mimetype)) {
      throw new BadRequestException(`Unsupported file type: ${file.mimetype}`);
    }
    return file;
  }

  async saveUploadedFile(
    file: Express.Multer.File,
    options: {
      visibility: MediaVisibility;
      folder?: string;
      altText?: string;
      uploadedById?: string;
      actorEmail?: string;
    },
  ) {
    this.validateUpload(file, options.visibility);

    const safeExt = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12) || '.bin';
    const folder = (options.folder || 'general').replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase() || 'general';
    const id = uuidv4();
    const filename = `${id}${safeExt}`;
    const storageKey = `${options.visibility.toLowerCase()}/${folder}/${filename}`;

    if (this.driver === 's3' && this.s3Client) {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.s3Bucket,
          Key: storageKey,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
    } else {
      const fullPath = path.join(this.localRoot, storageKey);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, file.buffer);
    }

    const asset = await this.prisma.mediaAsset.create({
      data: {
        filename,
        originalName: sanitizePlainText(file.originalname).slice(0, 200),
        mimeType: file.mimetype,
        sizeBytes: file.size,
        storageDriver: this.driver,
        storageKey,
        visibility: options.visibility,
        folder,
        altText: options.altText ? sanitizePlainText(options.altText) : null,
        uploadedById: options.uploadedById ?? null,
      },
    });

    const publicUrl =
      options.visibility === MediaVisibility.PUBLIC ? `/api/v1/media/public/${asset.id}` : null;

    const updated = await this.prisma.mediaAsset.update({
      where: { id: asset.id },
      data: { publicUrl },
    });

    if (options.uploadedById) {
      await this.audit.record({
        actorId: options.uploadedById,
        actorEmail: options.actorEmail ?? null,
        action: 'MEDIA_UPLOADED',
        targetType: 'MediaAsset',
        targetId: updated.id,
        metadata: { folder, visibility: options.visibility, mimeType: file.mimetype },
      });
    }

    return updated;
  }

  async listAssets(params: { folder?: string; visibility?: MediaVisibility; page?: number; limit?: number }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 30));
    const where = {
      ...(params.folder ? { folder: params.folder } : {}),
      ...(params.visibility ? { visibility: params.visibility } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.mediaAsset.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async readAssetStream(id: string, allowPrivate: boolean) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException('Media asset not found.');
    }
    if (asset.visibility === MediaVisibility.PRIVATE && !allowPrivate) {
      throw new ForbiddenException('Private assets cannot be accessed publicly.');
    }

    if (asset.storageDriver === 's3' && this.s3Client) {
      const response = await this.s3Client.send(
        new GetObjectCommand({
          Bucket: this.s3Bucket,
          Key: asset.storageKey,
        }),
      );
      return {
        asset,
        stream: response.Body as Readable,
      };
    }

    const fullPath = path.resolve(this.localRoot, asset.storageKey);
    if (!fullPath.startsWith(this.localRoot)) {
      throw new ForbiddenException('Invalid storage path.');
    }
    const buffer = await fs.readFile(fullPath).catch(() => null);
    if (!buffer) {
      throw new NotFoundException('Asset binary missing in storage.');
    }
    return {
      asset,
      buffer,
    };
  }

  async deleteAsset(id: string, actorId: string, actorEmail: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException('Media asset not found.');
    }

    if (asset.storageDriver === 's3' && this.s3Client) {
      await this.s3Client
        .send(new DeleteObjectCommand({ Bucket: this.s3Bucket, Key: asset.storageKey }))
        .catch(() => undefined);
    } else {
      const fullPath = path.resolve(this.localRoot, asset.storageKey);
      if (fullPath.startsWith(this.localRoot)) {
        await fs.unlink(fullPath).catch(() => undefined);
      }
    }

    await this.prisma.mediaAsset.delete({ where: { id } });
    await this.audit.record({
      actorId,
      actorEmail,
      action: 'MEDIA_DELETED',
      targetType: 'MediaAsset',
      targetId: id,
      metadata: { originalName: asset.originalName },
    });

    return { deleted: true };
  }
}
