
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, opportunityId: string, dto: CreateApplicationDto) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.status !== 'VERIFIED') {
      throw new ForbiddenException(
        'You can only apply to verified opportunities',
      );
    }

    if (opportunity.deadline < new Date()) {
      throw new ForbiddenException('Application deadline has passed');
    }

    if (opportunity.applicationMethod !== 'PLATFORM') {
      throw new ForbiddenException(
        'This opportunity does not accept applications through PwaniPath',
      );
    }

    const existingApplication = await this.prisma.application.findFirst({
      where: {
        applicantId: userId,
        opportunityId,
      },
    });

    if (existingApplication) {
      throw new ConflictException(
        'You have already applied to this opportunity',
      );
    }

    return this.prisma.application.create({
      data: {
        applicantId: userId,
        opportunityId,
        coverNote: dto.coverNote,
        resumeUrl: dto.resumeUrl,
        status: 'SUBMITTED',
      },
    });
  }

  async findMyApplications(userId: string) {
    return this.prisma.application.findMany({
      where: { applicantId: userId },
      include: {
        opportunity: {
          select: {
            id: true,
            title: true,
            type: true,
            location: true,
            deadline: true,
            organization: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async findOpportunityApplications(userId: string, opportunityId: string) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
      include: { organization: true },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.organization.userId !== userId) {
      throw new ForbiddenException(
        'You can only view applications for your own opportunities',
      );
    }

    return this.prisma.application.findMany({
      where: { opportunityId },
      include: {
        applicant: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }
}
