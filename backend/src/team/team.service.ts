import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTeamMemberDto } from './dto/create-team-member.dto.js';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto.js';

@Injectable()
export class TeamService {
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

  private normalizeCreateJoinDate(
    data: CreateTeamMemberDto,
  ): CreateTeamMemberDto {
    if (!data.joinDate) {
      return data;
    }

    const parsed = new Date(data.joinDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('joinDate must be a valid date');
    }

    return {
      ...data,
      joinDate: parsed.toISOString(),
    };
  }

  private normalizeUpdateJoinDate(
    data: UpdateTeamMemberDto,
  ): UpdateTeamMemberDto {
    if (!data.joinDate) {
      return data;
    }

    const parsed = new Date(data.joinDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('joinDate must be a valid date');
    }

    return {
      ...data,
      joinDate: parsed.toISOString(),
    };
  }

  create(businessId: string, data: CreateTeamMemberDto) {
    const normalizedData = this.normalizeCreateJoinDate(data);

    return this.prismaClient.teamMember.create({
      data: {
        ...normalizedData,
        businessId,
      },
    });
  }

  findAll(businessId: string) {
    return this.prismaClient.teamMember.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(businessId: string, id: string) {
    const member = await this.prismaClient.teamMember.findFirst({
      where: { id, businessId },
    });

    if (!member) {
      throw new NotFoundException('Team member not found');
    }

    return member;
  }

  async update(businessId: string, id: string, data: UpdateTeamMemberDto) {
    await this.findOne(businessId, id); // Ensure it exists and belongs to the business
    const normalizedData = this.normalizeUpdateJoinDate(data);

    return this.prismaClient.teamMember.update({
      where: { id },
      data: normalizedData,
    });
  }

  async remove(businessId: string, id: string) {
    await this.findOne(businessId, id); // Ensure it exists and belongs to the business

    return this.prismaClient.teamMember.delete({
      where: { id },
    });
  }
}
