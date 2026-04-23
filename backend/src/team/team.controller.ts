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
import { TeamService } from './team.service.js';
import { CreateTeamMemberDto } from './dto/create-team-member.dto.js';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

interface AuthenticatedUser {
  id: string;
  businessId?: string | null;
}

@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  private async getBusinessId(user: AuthenticatedUser): Promise<string> {
    if (user.businessId) {
      return user.businessId;
    }

    const resolvedBusinessId = await this.teamService.resolveBusinessIdForUser(
      user.id,
    );
    if (!resolvedBusinessId) {
      throw new ForbiddenException('User is not associated with any business');
    }
    return resolvedBusinessId;
  }

  @Post()
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() createTeamMemberDto: CreateTeamMemberDto,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.teamService.create(businessId, createTeamMemberDto);
    return { success: true, data };
  }

  @Get()
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    const businessId = await this.getBusinessId(user);
    const data = await this.teamService.findAll(businessId);
    return { success: true, data };
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.teamService.findOne(businessId, id);
    return { success: true, data };
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() updateTeamMemberDto: UpdateTeamMemberDto,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.teamService.update(
      businessId,
      id,
      updateTeamMemberDto,
    );
    return { success: true, data };
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const businessId = await this.getBusinessId(user);
    const data = await this.teamService.remove(businessId, id);
    return { success: true, data };
  }
}
