import { IsString, IsOptional, IsEmail, IsNumber, IsDateString, IsEnum } from 'class-validator';
import { TeamMemberStatus } from '@prisma/client';

export class CreateTeamMemberDto {
  @IsString()
  name!: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  department?: string;

  @IsNumber()
  @IsOptional()
  salary?: number;

  @IsDateString()
  @IsOptional()
  joinDate?: string;

  @IsEnum(TeamMemberStatus)
  @IsOptional()
  status?: TeamMemberStatus;
}
