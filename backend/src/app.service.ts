import { Injectable } from '@nestjs/common';

/**
 * Root application service providing health-check data.
 */
@Injectable()
export class AppService {
  /** Returns current API health status. */
  getHealth(): { status: string; uptime: number; timestamp: string } {
    return {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}
