import {
  IsArray,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { AdminMembershipStatus } from '@prisma/client';

export class InviteAdminDto {
  @IsEmail() email!: string;
  @IsOptional() @IsString() @MaxLength(120) name?: string;
  @IsString() roleId!: string;
  @IsOptional() @IsArray() @IsString({ each: true }) customPermissions?: string[];
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}

export class UpdateMembershipDto {
  @IsOptional() @IsString() roleId?: string;
  @IsOptional() @IsEnum(AdminMembershipStatus) status?: AdminMembershipStatus;
  @IsOptional() @IsArray() @IsString({ each: true }) customPermissions?: string[];
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}

export class CreateCustomRoleDto {
  @IsString() @MaxLength(80) name!: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsArray() @IsString({ each: true }) permissions!: string[];
}

export class UpdateRoleDto {
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsOptional() @IsString() @MaxLength(300) description?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) permissions?: string[];
}
