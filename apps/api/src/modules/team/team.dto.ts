import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpsertTeamMemberDto {
  @IsOptional() @IsString() userId?: string | null;
  @IsString() @MaxLength(120) name!: string;
  @IsString() @MaxLength(120) roleTitle!: string;
  @IsOptional() @IsString() @MaxLength(80) department?: string;
  @IsString() @MaxLength(2000) bio!: string;
  @IsOptional() @IsString() avatarUrl?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) skills?: string[];
  @IsOptional() @IsString() @MaxLength(40) availability?: string;
  @IsOptional() @IsObject() socialLinks?: Record<string, string>;
  @IsOptional() @IsBoolean() isPublic?: boolean;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsNumber() displayOrder?: number;
}
