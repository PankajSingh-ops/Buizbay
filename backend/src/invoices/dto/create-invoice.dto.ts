import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { InvoiceStatus } from '@prisma/client';

export class InvoiceItemDto {
  @IsString()
  description!: string;

  @IsNumber()
  quantity!: number;

  @IsNumber()
  rate!: number;

  @IsNumber()
  amount!: number;

  @IsString()
  @IsOptional()
  unit?: string;
}

export class CreateInvoiceDto {
  @IsString()
  clientId!: string;

  @IsString()
  invoiceNumber!: string;

  @IsDateString()
  @IsOptional()
  issueDate?: string;

  @IsDateString()
  dueDate!: string;

  @IsNumber()
  subtotal!: number;

  @IsNumber()
  @IsOptional()
  taxRate?: number;

  @IsNumber()
  @IsOptional()
  taxAmount?: number;

  @IsNumber()
  total!: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsEnum(InvoiceStatus)
  @IsOptional()
  status?: InvoiceStatus;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items!: InvoiceItemDto[];
}
