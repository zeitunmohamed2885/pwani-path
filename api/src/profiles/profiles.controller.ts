import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { ProfilesService } from './profiles.service.js';
import { CreateProfileDto } from './dto/create-profile.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

interface AuthenticatedRequest {
  user: {
    id: string;
    role: string;
  };
}

@Controller('profiles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('YOUTH')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Post('me')
  create(
    @Request() req: AuthenticatedRequest,
    @Body() dto: CreateProfileDto,
  ) {
    return this.profilesService.create(req.user.id, dto);
  }

  @Get('me')
  findMyProfile(@Request() req: AuthenticatedRequest) {
    return this.profilesService.findMyProfile(req.user.id);
  }

  @Patch('me')
  update(
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profilesService.update(req.user.id, dto);
  }
}