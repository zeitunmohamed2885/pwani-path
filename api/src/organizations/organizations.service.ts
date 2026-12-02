import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterOrganizationDto } from './dto/register-organization.dto.js';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async register(dto: RegisterOrganizationDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const { email, fullName, password, ...organizationData } = dto;

    const passwordHash = await bcrypt.hash(password, 10);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email,
            fullName,
            passwordHash,
            role: 'ORGANIZATION',
          },
        });

        const organization = await tx.organization.create({
          data: {
            ...organizationData,
            userId: user.id,
            isVerified: false,
          },
        });

        return {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
          },
          organization,
        };
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email or organization registration number is already in use',
        );
      }

      throw error;
    }
  }

  async findByUserId(userId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { userId },
    });

    if (!organization) {
      throw new NotFoundException('Organization profile not found');
    }

    return organization;
  }

  async verifyOrganization(organizationId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    if (organization.isVerified) {
      throw new ConflictException('Organization is already verified');
    }

    return this.prisma.organization.update({
      where: { id: organizationId },
      data: { isVerified: true },
    });
  }
}