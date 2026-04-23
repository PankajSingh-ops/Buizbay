import { Injectable, NotFoundException } from '@nestjs/common';
import type { PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { UpdateClientDto } from './dto/update-client.dto.js';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  private get prismaClient(): PrismaClient {
    return this.prisma.client as PrismaClient;
  }

  async resolveBusinessIdForUser(userId: string): Promise<string | null> {
    const business = await this.prismaClient.business.findUnique({
      where: { userId },
      select: { id: true },
    });

    return business?.id ?? null;
  }

  create(businessId: string, data: CreateClientDto) {
    return this.prismaClient.client.create({
      data: {
        ...data,
        businessId,
      },
    });
  }

  findAll(businessId: string) {
    return this.prismaClient.client.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(businessId: string, id: string) {
    const client = await this.prismaClient.client.findFirst({
      where: { id, businessId },
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return client;
  }

  async update(businessId: string, id: string, data: UpdateClientDto) {
    await this.findOne(businessId, id); // Ensure it exists and belongs to the business

    return this.prismaClient.client.update({
      where: { id },
      data,
    });
  }

  async remove(businessId: string, id: string) {
    await this.findOne(businessId, id); // Ensure it exists and belongs to the business

    return this.prismaClient.client.delete({
      where: { id },
    });
  }
}
