
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Request, Response } from 'express';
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
  @UseInterceptors(
    FileInterceptor('resume', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
      },
      fileFilter: (_req, file, callback) => {
        const isPdf =
          file.mimetype === 'application/pdf' &&
          file.originalname.toLowerCase().endsWith('.pdf');

        if (!isPdf) {
          return callback(
            new BadRequestException('Only PDF CV files are accepted'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  create(
    @Req() req: AuthenticatedRequest,
    @Param('opportunityId') opportunityId: string,
    @Body() dto: CreateApplicationDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.applicationsService.create(
      req.user.id,
      opportunityId,
      dto,
      file,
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

  @Get(':id/cv')
  @Roles('ORGANIZATION', 'ADMIN')
  async downloadCv(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const cv = await this.applicationsService.getCvForDownload(
      id,
      req.user.id,
      req.user.role,
    );

    return res.download(cv.filePath, cv.fileName);
  }

  @Patch(':id/withdraw')
  @Roles('YOUTH')
  withdraw(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.applicationsService.withdraw(req.user.id, id);
  }
}
