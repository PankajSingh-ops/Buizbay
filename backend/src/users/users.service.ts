import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    business: true;
    subscription: true;
  };
}>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private sanitizeUser(
    user: UserWithRelations,
  ): Omit<UserWithRelations, 'passwordHash'> {
    const { passwordHash, ...result } = user;
    void passwordHash;
    return result;
  }

  async getProfile(userId: string) {
    const prismaClient = this.prisma.client as PrismaClient;
    const user = await prismaClient.user.findUnique({
      where: { id: userId },
      include: {
        business: true,
        subscription: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async updateProfile(userId: string, data: UpdateUserDto) {
    const updateData: UpdateUserDto = {};
    if (typeof data.name === 'string') {
      updateData.name = data.name.trim();
    }

    const prismaClient = this.prisma.client as PrismaClient;
    const user = await prismaClient.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        business: true,
        subscription: true,
      },
    });

    return this.sanitizeUser(user);
  }
}
