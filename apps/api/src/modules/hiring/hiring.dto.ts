import {
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ApplicationStatus,
  CareerJobType,
  PublishStatus,
  WorkMode,
} from '@prisma/client';

export class UpsertProjectHiringOpeningDto {
  @IsString() projectId!: string;
  @IsString() @MaxLength(160) roleTitle!: string;
  @IsOptional() @IsString() @MaxLength(160) slug?: string;
  @IsString() @MaxLength(5000) description!: string;
  @IsOptional() @IsArray() @IsString({ each: true }) responsibilities?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) requiredSkills?: string[];
  @IsString() @MaxLength(80) experienceLevel!: string;
  @IsOptional() @IsInt() @Min(1) headcount?: number;
  @IsString() @MaxLength(80) durationLabel!: string;
  @IsString() @MaxLength(120) compensation!: string;
  @IsOptional() @IsEnum(WorkMode) workMode?: WorkMode;
  @IsOptional() @IsDateString() deadline?: string | null;
  @IsOptional() @IsEnum(PublishStatus) status?: PublishStatus;
}

export class SubmitProjectHiringApplicationDto {
  @IsString() @MaxLength(120) applicantName!: string;
  @IsEmail() applicantEmail!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(300) portfolioUrl?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];
  @IsString() @MaxLength(160) availability!: string;
  @IsOptional() @IsString() @MaxLength(3000) coverMessage?: string;
  @IsOptional() @IsString() resumeAssetId?: string | null;
  @IsOptional() @IsString() website?: string;
}

export class ReviewApplicationDto {
  @IsEnum(ApplicationStatus) status!: ApplicationStatus;
  @IsOptional() @IsString() @MaxLength(2000) internalNotes?: string;
  @IsOptional() assignedToProject?: boolean;
}

export class UpsertCareerOpeningDto {
  @IsString() @MaxLength(160) title!: string;
  @IsOptional() @IsString() @MaxLength(160) slug?: string;
  @IsString() @MaxLength(100) department!: string;
  @IsString() @MaxLength(6000) description!: string;
  @IsOptional() @IsArray() @IsString({ each: true }) responsibilities?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) requiredSkills?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) optionalSkills?: string[];
  @IsString() @MaxLength(80) experienceLevel!: string;
  @IsOptional() @IsString() @MaxLength(120) compensationRange?: string;
  @IsOptional() @IsEnum(CareerJobType) jobType?: CareerJobType;
  @IsOptional() @IsEnum(WorkMode) workMode?: WorkMode;
  @IsOptional() @IsString() @MaxLength(120) locationText?: string;
  @IsOptional() @IsInt() @Min(1) vacancies?: number;
  @IsOptional() @IsDateString() deadline?: string | null;
  @IsOptional() @IsObject() formConfig?: Record<string, unknown>;
  @IsOptional() @IsEnum(PublishStatus) status?: PublishStatus;
}

export class SubmitCareerApplicationDto {
  @IsString() @MaxLength(120) applicantName!: string;
  @IsEmail() applicantEmail!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(300) portfolioUrl?: string;
  @IsOptional() @IsString() @MaxLength(300) linkedinUrl?: string;
  @IsOptional() @IsInt() @Min(0) experienceYears?: number | null;
  @IsOptional() @IsString() @MaxLength(4000) coverLetter?: string;
  @IsOptional() @IsString() resumeAssetId?: string | null;
  @IsOptional() @IsObject() extraAnswers?: Record<string, unknown>;
  @IsOptional() @IsString() website?: string;
}
