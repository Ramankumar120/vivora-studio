import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PublishStatus } from '@prisma/client';

export class UpdateStudioSettingsDto {
  @IsOptional() @IsString() @MaxLength(120) studioName?: string;
  @IsOptional() @IsString() @MaxLength(40) shortName?: string;
  @IsOptional() @IsString() @MaxLength(160) tagline?: string;
  @IsOptional() @IsString() @MaxLength(200) descriptor?: string;
  @IsOptional() @IsString() @MaxLength(12) establishedYear?: string;
  @IsOptional() @IsString() logoAssetId?: string | null;
  @IsOptional() @IsString() logoUrl?: string | null;
  @IsOptional() @IsString() @MaxLength(32) primaryColor?: string;
  @IsOptional() @IsString() @MaxLength(32) backgroundColor?: string;
  @IsOptional() @IsString() @MaxLength(32) textColor?: string;
  @IsOptional() @IsString() @MaxLength(32) mutedColor?: string;
  @IsOptional() @IsString() @MaxLength(160) contactEmail?: string | null;
  @IsOptional() @IsString() @MaxLength(60) contactPhone?: string | null;
  @IsOptional() @IsString() @MaxLength(200) locationText?: string | null;
  @IsOptional() @IsObject() socialLinks?: Record<string, string>;
  @IsOptional() @IsString() @MaxLength(160) seoTitle?: string;
  @IsOptional() @IsString() @MaxLength(320) seoDescription?: string;
  @IsOptional() @IsObject() announcementBanner?: Record<string, unknown> | null;
  @IsOptional() @IsObject() footerConfig?: Record<string, unknown>;
  @IsOptional() @IsArray() navigationLinks?: Array<Record<string, unknown>>;
  @IsOptional() @IsObject() emailSettings?: Record<string, unknown>;
}

export class UpdateSitePageDto {
  @IsOptional() @IsString() @MaxLength(160) title?: string;
  @IsObject() draftPayload!: Record<string, unknown>;
}

export class UpsertServiceDto {
  @IsString() @MaxLength(120) title!: string;
  @IsOptional() @IsString() @MaxLength(120) slug?: string;
  @IsOptional() @IsString() @MaxLength(200) subtitle?: string;
  @IsString() @MaxLength(4000) description!: string;
  @IsOptional() @IsArray() @IsString({ each: true }) deliverables?: string[];
  @IsOptional() @IsArray() processSteps?: Array<Record<string, string>>;
  @IsOptional() @IsNumber() @Min(0) startingPrice?: number | null;
  @IsOptional() @IsString() @MaxLength(10) currency?: string;
  @IsOptional() @IsBoolean() customQuotation?: boolean;
  @IsOptional() @IsNumber() displayOrder?: number;
  @IsOptional() @IsString() status?: PublishStatus;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsString() @MaxLength(60) iconName?: string;
}
