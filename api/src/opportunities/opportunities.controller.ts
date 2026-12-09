import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { OpportunitiesService } from './opportunities.service.js';
import { CreateOpportunityDto } from './dto/create-opportunity.dto.js';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto.js';
import { ReviewOpportunityDto } from './dto/review-opportunity.dto.js';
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

@Controller('opportunities')
export class OpportunitiesController {
  constructor(private readonly opportunitiesService: OpportunitiesService) {}

  @Get()
  findPublicOpportunities() {
    return this.opportunitiesService.findPublicOpportunities();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Get('my')
  findMyOpportunities(@Req() req: AuthenticatedRequest) {
    return this.opportunitiesService.findMyOpportunities(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/pending')
  findPendingReview() {
    return this.opportunitiesService.findPendingReview();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch('admin/:id/review')
  review(@Param('id') id: string, @Body() dto: ReviewOpportunityDto) {
    return this.opportunitiesService.review(
      id,
      dto.approved,
      dto.rejectionReason,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateOpportunityDto) {
    return this.opportunitiesService.create(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Post(':id/submit')
  submit(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.opportunitiesService.submit(req.user.id, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Patch(':id')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateOpportunityDto,
  ) {
    return this.opportunitiesService.update(req.user.id, id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ORGANIZATION')
  @Delete(':id')
  remove(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.opportunitiesService.remove(req.user.id, id);
  }
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('YOUTH')
  @Get('saved')
  findSavedOpportunities(@Req() req: AuthenticatedRequest) {
    return this.opportunitiesService.findSavedOpportunities(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('YOUTH')
  @Post(':id/save')
  saveOpportunity(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.opportunitiesService.saveOpportunity(req.user.id, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('YOUTH')
  @Delete(':id/save')
  removeSavedOpportunity(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.opportunitiesService.removeSavedOpportunity(req.user.id, id);
  }
}
