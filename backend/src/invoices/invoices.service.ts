import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import { UpdateInvoiceDto } from './dto/update-invoice.dto.js';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async create(businessId: string, data: CreateInvoiceDto) {
    const { items, ...invoiceData } = data;

    return this.prisma.client.invoice.create({
      data: {
        ...invoiceData,
        businessId,
        items: {
          create: items,
        },
      },
      include: {
        items: true,
        client: true,
      },
    });
  }

  async findAll(businessId: string) {
    return this.prisma.client.invoice.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
      },
    });
  }

  async findOne(businessId: string, id: string) {
    const invoice = await this.prisma.client.invoice.findFirst({
      where: { id, businessId },
      include: {
        client: true,
        items: true,
        payments: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async update(businessId: string, id: string, data: UpdateInvoiceDto) {
    await this.findOne(businessId, id); // Ensure ownership

    return this.prisma.client.invoice.update({
      where: { id },
      data,
    });
  }

  async remove(businessId: string, id: string) {
    await this.findOne(businessId, id); // Ensure ownership

    return this.prisma.client.invoice.delete({
      where: { id },
    });
  }
}
