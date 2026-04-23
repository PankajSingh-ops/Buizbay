import { Controller, Get, Post, Body, Patch, Param, Delete, ForbiddenException } from '@nestjs/common';
import { InvoicesService } from './invoices.service.js';
import { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import { UpdateInvoiceDto } from './dto/update-invoice.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  private getBusinessId(user: any): string {
    if (!user.businessId) {
      throw new ForbiddenException('User is not associated with any business');
    }
    return user.businessId;
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() createInvoiceDto: CreateInvoiceDto) {
    const data = await this.invoicesService.create(this.getBusinessId(user), createInvoiceDto);
    return { success: true, data };
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    const data = await this.invoicesService.findAll(this.getBusinessId(user));
    return { success: true, data };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: any, @Param('id') id: string) {
    const data = await this.invoicesService.findOne(this.getBusinessId(user), id);
    return { success: true, data };
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
  ) {
    const data = await this.invoicesService.update(this.getBusinessId(user), id, updateInvoiceDto);
    return { success: true, data };
  }

  @Delete(':id')
  async remove(@CurrentUser() user: any, @Param('id') id: string) {
    const data = await this.invoicesService.remove(this.getBusinessId(user), id);
    return { success: true, data };
  }
}
