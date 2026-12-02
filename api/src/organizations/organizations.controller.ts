import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { OrganizationsService } from './organizations.service.js';
import { RegisterOrganizationDto } from './dto/register-organization.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@Controller('organizations')
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterOrganizationDto) {
    return this.organizationsService.register(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Get('me')
  getMyOrganization(@Req() req: AuthenticatedRequest) {
    return this.organizationsService.findByUserId(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id/verify')
  verifyOrganization(@Param('id') id: string) {
    return this.organizationsService.verifyOrganization(id);
  }
}