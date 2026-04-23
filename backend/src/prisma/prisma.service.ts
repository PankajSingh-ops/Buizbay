import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require('@prisma/client');
type PrismaClientType = InstanceType<typeof PrismaClient>;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly _client: PrismaClientType;
  private readonly _pool: Pool;

  constructor() {
    this._pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    const adapter = new PrismaPg(this._pool);
    this._client = new PrismaClient({ adapter });
  }

  get client(): PrismaClientType {
    return this._client;
  }

  async onModuleInit(): Promise<void> {
    await this._client.$connect();
    this.logger.log('PostgreSQL connected via Prisma + pg adapter');
  }

  async onModuleDestroy(): Promise<void> {
    await this._client.$disconnect();
    await this._pool.end();
    this.logger.log('PostgreSQL disconnected');
  }
}