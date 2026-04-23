import { Controller, Post, Get, Patch, Body, ConflictException } from '@nestjs/common';
import { BusinessService } from './business.service.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CreateBusinessDto } from './dto/create-business.dto.js';
import { UpdateBusinessDto } from './dto/update-business.dto.js';

@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post()
  async createBusiness(
    @CurrentUser() user: any,
    @Body() createBusinessDto: CreateBusinessDto,
  ) {
    const data = await this.businessService.createBusiness(user.id, createBusinessDto);
    return { success: true, data };
  }

  @Get('me')
  async getMyBusiness(@CurrentUser() user: any) {
    const data = await this.businessService.getBusinessByUserId(user.id);
    return { success: true, data };
  }

  @Patch('me')
  async updateMyBusiness(
    @CurrentUser() user: any,
    @Body() updateBusinessDto: UpdateBusinessDto,
  ) {
    const data = await this.businessService.updateBusiness(user.id, updateBusinessDto);
    return { success: true, data };
  }
}
