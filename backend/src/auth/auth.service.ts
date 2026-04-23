import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.client.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { business: true }
    });

    if (user && user.passwordHash) {
      const isMatch = await bcrypt.compare(pass, user.passwordHash);
      if (isMatch) {
        const { passwordHash, ...result } = user;
        return { ...result, businessId: user.business?.id ?? null };
      }
    }
    return null;
  }

  async login(user: any) {
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role, 
      plan: user.plan,
      businessId: user.businessId ?? null
    };
    
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan,
      businessId: user.businessId ?? null,
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { 
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d' 
      }),
    };
  }

  async register(data: any) {
    const email = data.email.trim().toLowerCase();

    const existing = await this.prisma.client.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.client.user.create({
      data: {
        email,
        name: data.name.trim(),
        passwordHash,
      },
      include: { business: true },
    });

    const { passwordHash: _, ...result } = user;
    return this.login({ ...result, businessId: user.business?.id ?? null });
  }

  async validateGoogleUser(profile: { email: string; name: string }) {
    const email = profile.email.trim().toLowerCase();

    let user = await this.prisma.client.user.findUnique({
      where: { email },
      include: { business: true }
    });

    if (!user) {
      user = await this.prisma.client.user.create({
        data: {
          email,
          name: profile.name.trim(),
          isVerified: true,
        },
        include: { business: true }
      });
    }

    const { passwordHash, ...result } = user;
    return { ...result, businessId: user.business?.id ?? null };
  }
}
