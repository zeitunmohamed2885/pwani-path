import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProfileDto } from './dto/create-profile.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateProfileDto) {
    const existingProfile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    if (existingProfile) {
      throw new ConflictException('Profile already exists');
    }

    const { dateOfBirth, ...profileData } = dto;

    return this.prisma.profile.create({
      data: {
        ...profileData,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        userId,
      },
    });
  }

  async findMyProfile(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    const { user, ...profileData } = profile;

    return {
      ...profileData,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    };
  }

  async update(userId: string, dto: UpdateProfileDto) {
    const existingProfile = await this.prisma.profile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      throw new NotFoundException('Profile not found');
    }

    const {
      fullName,
      phone,
      education,
      dateOfBirth,
      ...profileData
    } = dto;

    return this.prisma.$transaction(async (tx) => {
      if (fullName !== undefined || phone !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: {
            ...(fullName !== undefined && { fullName }),
            ...(phone !== undefined && { phone }),
          },
        });
      }

      await tx.profile.update({
        where: { userId },
        data: {
          ...profileData,
          ...(education !== undefined && {
            education: JSON.parse(JSON.stringify(education)),
          }),
          ...(dateOfBirth !== undefined && {
            dateOfBirth: new Date(dateOfBirth),
          }),
        },
      });

      const updated = await tx.profile.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
              phone: true,
            },
          },
        },
      });

      if (!updated) {
        throw new NotFoundException('Profile not found');
      }

      const { user, ...updatedProfile } = updated;

    return {
  ...updatedProfile,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
     };
    });
  }
}