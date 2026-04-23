import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { MongooseDatabaseModule } from './mongoose/mongoose.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { BusinessModule } from './business/business.module.js';
import { ClientsModule } from './clients/clients.module.js';
import { InvoicesModule } from './invoices/invoices.module.js';
import { TeamModule } from './team/team.module.js';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';

/**
 * Root application module wiring together all foundation infrastructure:
 * - ConfigModule (global, reads .env)
 * - ThrottlerModule (rate limiting: 60 requests / 60s)
 * - BullModule (Redis-backed job queues)
 * - ScheduleModule (cron / interval tasks)
 * - MongooseDatabaseModule (MongoDB via Mongoose)
 * - PrismaService (PostgreSQL via Prisma, exported globally)
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: configService.getOrThrow<string>('REDIS_URL'),
      }),
    }),
    ScheduleModule.forRoot(),
    MongooseDatabaseModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    BusinessModule,
    ClientsModule,
    InvoicesModule,
    TeamModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
