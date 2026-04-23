import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { Public } from './auth/decorators/public.decorator.js';

/**
 * Root application controller providing the health-check endpoint.
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** Returns API health status with uptime and timestamp. */
  @Public()
  @Get('health')
  getHealth(): { status: string; uptime: number; timestamp: string } {
    return this.appService.getHealth();
  }
}
