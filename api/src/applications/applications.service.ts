
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateApplicationDto } from './dto/create-application.dto.js';

const MAX_CV_SIZE = 5 * 1024 * 1024;
const PDF_SIGNATURE = Buffer.from('%PDF-');

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  private getCvDirectory(): string {
    return path.resolve(
      process.env.CV_STORAGE_DIR ||
        path.join(process.cwd(), 'private-uploads', 'cvs'),
    );
  }

  private validateCv(file: Express.Multer.File): void {
    if (!file || !file.buffer) {
      throw new BadRequestException('A CV in PDF format is required');
    }

    if (file.size > MAX_CV_SIZE) {
      throw new BadRequestException('CV must not exceed 5 MB');
    }

    if (
      file.mimetype !== 'application/pdf' ||
      path.extname(file.originalname).toLowerCase() !== '.pdf'
    ) {
      throw new BadRequestException('Only PDF CV files are accepted');
    }

    if (
      file.buffer.length < PDF_SIGNATURE.length ||
      !file.buffer.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)
    ) {
      throw new BadRequestException('The uploaded file is not a valid PDF');
    }
  }

  private sanitizeFileName(originalName: string): string {
    const baseName = path.basename(originalName);

    const safeName = baseName
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/^\.+/, '')
      .slice(0, 120);

    return safeName.toLowerCase().endsWith('.pdf')
      ? safeName
      : 'resume.pdf';
  }

  async create(
    userId: string,
    opportunityId: string,
    dto: CreateApplicationDto,
    file: Express.Multer.File,
  ) {
    this.validateCv(file);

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

    const cvDirectory = this.getCvDirectory();
    await mkdir(cvDirectory, { recursive: true });

    const fileKey = `${randomUUID()}.pdf`;
    const filePath = path.join(cvDirectory, fileKey);
    const originalFileName = this.sanitizeFileName(file.originalname);

    await writeFile(filePath, file.buffer, {
      flag: 'wx',
      mode: 0o600,
    });

    try {
      return await this.prisma.application.create({
        data: {
          applicantId: userId,
          opportunityId,
          coverNote: dto.coverNote,
          resumeFileKey: fileKey,
          resumeFileName: originalFileName,
          resumeUrl: null,
          status: 'SUBMITTED',
        },
        include: {
          opportunity: {
            select: {
              id: true,
              title: true,
              type: true,
              organization: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      await unlink(filePath).catch(() => undefined);
      throw error;
    }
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

  async findOpportunityApplications(
    userId: string,
    opportunityId: string,
  ) {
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
            phone: true,
            avatarUrl: true,
            profile: {
              select: {
                bio: true,
                location: true,
                subCounty: true,
                education: true,
                skills: true,
                interests: true,
                careerInterests: true,
                linkedinUrl: true,
                portfolioUrl: true,
              },
            },
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async getCvForDownload(
    applicationId: string,
    userId: string,
    role: string,
  ) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        opportunity: {
          include: {
            organization: true,
          },
        },
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (role !== 'ADMIN') {
      if (
        role !== 'ORGANIZATION' ||
        application.opportunity.organization.userId !== userId
      ) {
        throw new ForbiddenException(
          'You are not allowed to access this CV',
        );
      }
    }

    if (!application.resumeFileKey) {
      throw new NotFoundException(
        'No uploaded CV exists for this application',
      );
    }

    if (!/^[0-9a-f-]{36}\.pdf$/i.test(application.resumeFileKey)) {
      throw new NotFoundException('CV file not found');
    }

    const cvDirectory = this.getCvDirectory();
    const filePath = path.resolve(
      cvDirectory,
      application.resumeFileKey,
    );

    if (path.dirname(filePath) !== cvDirectory) {
      throw new NotFoundException('CV file not found');
    }

    return {
      filePath,
      fileName: application.resumeFileName || 'resume.pdf',
    };
  }

  async withdraw(userId: string, applicationId: string) {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (application.applicantId !== userId) {
      throw new ForbiddenException(
        'You can only withdraw your own applications',
      );
    }

    if (
      application.status !== 'SUBMITTED' &&
      application.status !== 'UNDER_REVIEW'
    ) {
      throw new ConflictException(
        'This application can no longer be withdrawn',
      );
    }

    return this.prisma.application.update({
      where: { id: applicationId },
      data: { status: 'WITHDRAWN' },
    });
  }
}
