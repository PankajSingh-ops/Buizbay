import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBusinessDto } from './dto/create-business.dto.js';
import { UpdateBusinessDto } from './dto/update-business.dto.js';

@Injectable()
export class BusinessService {
  constructor(private prisma: PrismaService) {}

  async createBusiness(userId: string, data: CreateBusinessDto) {
    const existing = await this.prisma.client.business.findUnique({
      where: { userId },
    });

    if (existing) {
      throw new ConflictException('User already has a business');
    }

    return this.prisma.client.business.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  async getBusinessByUserId(userId: string) {
    const business = await this.prisma.client.business.findUnique({
      where: { userId },
      include: {
        clients: true,
        teamMembers: true,
      }
    });

    if (!business) {
      throw new NotFoundException('Business not found for this user');
    }

    return business;
  }

  async updateBusiness(userId: string, data: UpdateBusinessDto) {
    const existing = await this.prisma.client.business.findUnique({
      where: { userId },
    });

    if (!existing) {
      throw new NotFoundException('Business not found for this user');
    }

    return this.prisma.client.business.update({
      where: { userId },
      data,
    });
  }
}
