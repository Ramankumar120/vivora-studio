import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ProjectStatus } from '@prisma/client';

export class CreateProjectDto {
  @IsString() @MaxLength(160) name!: string;
  @IsOptional() @IsString() @MaxLength(160) slug?: string;
  @IsOptional() @IsString() @MaxLength(160) clientName?: string;
  @IsOptional() @IsBoolean() clientPublic?: boolean;
  @IsOptional() @IsString() @MaxLength(100) industry?: string;
  @IsString() @MaxLength(80) category!: string;
  @IsString() @MaxLength(400) summary!: string;
  @IsString() @MaxLength(8000) description!: string;
  @IsOptional() @IsString() @MaxLength(4000) objectives?: string;
  @IsOptional() @IsString() @MaxLength(4000) outcomes?: string;
  @IsOptional() @IsString() @MaxLength(4000) scope?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) deliverables?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) techStack?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) requiredSkills?: string[];
  @IsOptional() @IsString() @MaxLength(15000) caseStudy?: string;
  @IsOptional() @IsNumber() @Min(0) budget?: number | null;
  @IsOptional() @IsString() @MaxLength(10) currency?: string;
  @IsOptional() @IsString() @MaxLength(80) timelineLabel?: string;
  @IsOptional() @IsDateString() startDate?: string | null;
  @IsOptional() @IsDateString() deadline?: string | null;
  @IsOptional() @IsDateString() completedAt?: string | null;
  @IsOptional() @IsEnum(ProjectStatus) status?: ProjectStatus;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() isPublic?: boolean;
  @IsOptional() @IsString() coverImageUrl?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) galleryUrls?: string[];
  @IsOptional() @IsString() videoUrl?: string | null;
  @IsOptional() @IsString() @MaxLength(160) seoTitle?: string;
  @IsOptional() @IsString() @MaxLength(320) seoDescription?: string;
  @IsOptional() @IsString() projectManagerId?: string | null;
}

export class UpdateProjectDto extends CreateProjectDto {}

export class AssignProjectMemberDto {
  @IsString() userId!: string;
  @IsString() @MaxLength(80) roleInProject!: string;
}
