import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateOpportunityDto } from './dto/create-opportunity.dto.js';
import { UpdateOpportunityDto } from './dto/update-opportunity.dto.js';

@Injectable()
export class OpportunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyOpportunities(userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    return this.prisma.opportunity.findMany({
      where: { organizationId: organization.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, dto: CreateOpportunityDto) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    if (!organization.isVerified) {
      throw new ForbiddenException(
        'Your organization must be verified before creating opportunities',
      );
    }

    return this.prisma.opportunity.create({
      data: {
        title: dto.title,
        type: dto.type,
        location: dto.location,
        isRemote: dto.isRemote,
        description: dto.description,
        requirements: dto.requirements,
        requiredSkills: dto.requiredSkills,
        benefits: dto.benefits,
        stipendOrSalary: dto.stipendOrSalary,
        deadline: new Date(dto.deadline),
        applicationMethod: dto.applicationMethod,
        externalApplicationUrl: dto.externalApplicationUrl,
        applicationEmail: dto.applicationEmail,
        slotsAvailable: dto.slotsAvailable,
        organizationId: organization.id,
        status: 'DRAFT',
      },
    });
  }

  async update(
    userId: string,
    opportunityId: string,
    dto: UpdateOpportunityDto,
  ) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.organizationId !== organization.id) {
      throw new ForbiddenException(
        'You can only update your own opportunities',
      );
    }

    if (opportunity.status !== 'DRAFT' && opportunity.status !== 'REJECTED') {
      throw new ForbiddenException(
        'Only draft or rejected opportunities can be updated',
      );
    }

    return this.prisma.opportunity.update({
      where: { id: opportunityId },
      data: {
        title: dto.title,
        type: dto.type,
        location: dto.location,
        isRemote: dto.isRemote,
        description: dto.description,
        requirements: dto.requirements,
        requiredSkills: dto.requiredSkills,
        benefits: dto.benefits,
        stipendOrSalary: dto.stipendOrSalary,
        deadline: dto.deadline ? new Date(dto.deadline) : undefined,
        applicationMethod: dto.applicationMethod,
        externalApplicationUrl: dto.externalApplicationUrl,
        applicationEmail: dto.applicationEmail,
        slotsAvailable: dto.slotsAvailable,
      },
    });
  }

  async remove(userId: string, opportunityId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.organizationId !== organization.id) {
      throw new ForbiddenException(
        'You can only delete your own opportunities',
      );
    }

    if (opportunity.status !== 'DRAFT' && opportunity.status !== 'REJECTED') {
      throw new ForbiddenException(
        'Only draft or rejected opportunities can be deleted',
      );
    }

    return this.prisma.opportunity.delete({
      where: { id: opportunityId },
    });
  }

  async submit(userId: string, opportunityId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    if (!organization.isVerified) {
      throw new ForbiddenException(
        'Your organization must be verified before submitting opportunities',
      );
    }

    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.organizationId !== organization.id) {
      throw new ForbiddenException(
        'You can only submit your own opportunities',
      );
    }

    if (opportunity.status !== 'DRAFT' && opportunity.status !== 'REJECTED') {
      throw new ForbiddenException(
        'Only draft or rejected opportunities can be submitted',
      );
    }

    return this.prisma.opportunity.update({
      where: { id: opportunityId },
      data: {
        status: 'SUBMITTED',
        rejectionReason: null,
      },
    });
  }

  async findPendingReview() {
    return this.prisma.opportunity.findMany({
      where: {
        status: 'SUBMITTED',
        organization: { isVerified: true },
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            sector: true,
            location: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async review(
    opportunityId: string,
    approved: boolean,
    rejectionReason?: string,
  ) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id: opportunityId },
    });

    if (!opportunity) {
      throw new NotFoundException('Opportunity not found');
    }

    if (opportunity.status !== 'SUBMITTED') {
      throw new ForbiddenException(
        'Only submitted opportunities can be reviewed',
      );
    }

    if (!approved && !rejectionReason?.trim()) {
      throw new BadRequestException('A rejection reason is required');
    }

    return this.prisma.opportunity.update({
      where: { id: opportunityId },
      data: {
        status: approved ? 'VERIFIED' : 'REJECTED',
        rejectionReason: approved ? null : rejectionReason?.trim(),
      },
    });
  }

  async findPublicOpportunities() {
    return this.prisma.opportunity.findMany({
      where: {
        status: 'VERIFIED',
        deadline: { gte: new Date() },
        organization: { isVerified: true },
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            sector: true,
            location: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  async findSavedOpportunities(userId: string) {
    return this.prisma.savedOpportunity.findMany({
      where: { userId },
      include: {
        opportunity: {
          include: {
            organization: {
              select: {
                id: true,
                name: true,
                isVerified: true,
                logoUrl: true,
              },
            },
          },
        },
      },
      orderBy: { savedAt: 'desc' },
    });
  }

  async saveOpportunity(userId: string, opportunityId: string) {
    const opportunity = await this.prisma.opportunity.findFirst({
      where: {
        id: opportunityId,
        status: 'VERIFIED',
        deadline: { gte: new Date() },
        organization: { isVerified: true },
      },
    });

    if (!opportunity) {
      throw new NotFoundException('Available opportunity not found');
    }

    return this.prisma.savedOpportunity.upsert({
      where: {
        userId_opportunityId: {
          userId,
          opportunityId,
        },
      },
      update: {},
      create: {
        userId,
        opportunityId,
      },
      include: {
        opportunity: {
          include: {
            organization: {
              select: {
                id: true,
                name: true,
                isVerified: true,
                logoUrl: true,
              },
            },
          },
        },
      },
    });
  }

  async removeSavedOpportunity(userId: string, opportunityId: string) {
    await this.prisma.savedOpportunity.deleteMany({
      where: {
        userId,
        opportunityId,
      },
    });

    return { message: 'Opportunity removed from saved list' };
  }
}
