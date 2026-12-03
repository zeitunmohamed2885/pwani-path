
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApplicationsService } from './applications.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';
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

@Controller('applications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
  ) {}

  @Post(':opportunityId')
  @Roles('YOUTH')
  create(
    @Req() req: AuthenticatedRequest,
    @Param('opportunityId') opportunityId: string,
    @Body() dto: CreateApplicationDto,
  ) {
    return this.applicationsService.create(
      req.user.id,
      opportunityId,
      dto,
    );
  }

  @Get('my')
  @Roles('YOUTH')
  findMyApplications(@Req() req: AuthenticatedRequest) {
    return this.applicationsService.findMyApplications(req.user.id);
  }

  @Get('opportunity/:opportunityId')
  @Roles('ORGANIZATION')
  findOpportunityApplications(
    @Req() req: AuthenticatedRequest,
    @Param('opportunityId') opportunityId: string,
  ) {
    return this.applicationsService.findOpportunityApplications(
      req.user.id,
      opportunityId,
    );
  }
}
