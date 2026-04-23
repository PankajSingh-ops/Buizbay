import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
} from '@nestjs/common';
import { ClientsService } from './clients.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { UpdateClientDto } from './dto/update-client.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

interface AuthenticatedUser {
  id: string;
  businessId?: string | null;
}

@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  private async getBusinessId(user: AuthenticatedUser): Promise<string> {
    if (user.businessId) {
      return user.businessId;
    }

    const resolvedBusinessId =
      await this.clientsService.resolveBusinessIdForUser(user.id);
    if (!resolvedBusinessId) {
      throw new ForbiddenException('User is not associated with any business');
    }

    return resolvedBusinessId;
  }

  @Post()
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createClientDto: CreateClientDto,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.clientsService.create(businessId, createClientDto);
    return { success: true, data };
  }

  @Get()
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    const businessId = await this.getBusinessId(user);
    const data = await this.clientsService.findAll(businessId);
    return { success: true, data };
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.clientsService.findOne(businessId, id);
    return { success: true, data };
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.clientsService.update(
      businessId,
      id,
      updateClientDto,
    );
    return { success: true, data };
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.clientsService.remove(businessId, id);
    return { success: true, data };
  }
}
