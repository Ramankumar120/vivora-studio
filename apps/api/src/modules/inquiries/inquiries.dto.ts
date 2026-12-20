import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { InquiryStatus } from '@prisma/client';

export class SubmitInquiryDto {
  @IsString() @MaxLength(120) fullName!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsString() @MaxLength(40) phone?: string;
  @IsOptional() @IsString() @MaxLength(120) company?: string;
  @IsString() @MaxLength(160) projectTitle!: string;
  @IsString() @MaxLength(80) projectCategory!: string;
  @IsString() @MaxLength(4000) projectOverview!: string;
  @IsString() @MaxLength(4000) problemToSolve!: string;
  @IsString() @MaxLength(4000) projectObjectives!: string;
  @IsOptional() @IsArray() @IsString({ each: true }) requiredFeatures?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) preferredTechnologies?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) referenceLinks?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) expectedDeliverables?: string[];
  @IsOptional() @IsNumber() @Min(0) estimatedBudget?: number | null;
  @IsOptional() @IsString() @MaxLength(10) currency?: string;
  @IsOptional() @IsDateString() preferredStartDate?: string | null;
  @IsOptional() @IsDateString() expectedDeadline?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) attachmentAssetIds?: string[];
  @IsOptional() @IsString() @MaxLength(3000) additionalNotes?: string;
  @IsBoolean() privacyConsent!: boolean;
  // Honeypot anti-spam field (must remain empty)
  @IsOptional() @IsString() website?: string;
}

export class SubmitContactMessageDto {
  @IsString() @MaxLength(120) name!: string;
  @IsEmail() email!: string;
  @IsString() @MaxLength(160) subject!: string;
  @IsString() @MaxLength(3000) message!: string;
  @IsBoolean() privacyConsent!: boolean;
  @IsOptional() @IsString() website?: string;
}

export class UpdateInquiryStatusDto {
  @IsEnum(InquiryStatus) status!: InquiryStatus;
  @IsOptional() @IsString() @MaxLength(1000) comment?: string;
  @IsOptional() @IsNumber() @Min(0) quotedAmount?: number | null;
  @IsOptional() @IsString() @MaxLength(10) currency?: string;
  @IsOptional() @IsString() assignedManagerId?: string | null;
}

export class AddInquiryNoteDto {
  @IsString() @MaxLength(2000) content!: string;
}
