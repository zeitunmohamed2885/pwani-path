import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationsService } from './organizations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('OrganizationsService', () => {
  let service: OrganizationsService;

  const transactionMock = {
    user: {
      create: vi.fn(),
    },
    organization: {
      create: vi.fn(),
    },
  };

  const prismaMock = {
    user: {
      findUnique: vi.fn(),
    },
    organization: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const registrationDto = {
    email: 'test.org@example.com',
    password: 'SecurePass123!',
    fullName: 'Test Representative',
    name: 'Kilifi Skills Centre',
    sector: 'Technology',
    description:
      'An organization providing digital skills training to young people.',
    location: 'Kilifi',
    contactEmail: 'contact@example.com',
    contactPhone: '+254700123456',
    website: 'https://example.com',
    registrationNumber: 'KSC-001',
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);

    prismaMock.user.findUnique.mockResolvedValue(null);

    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof transactionMock) => Promise<unknown>) =>
        callback(transactionMock),
    );

    transactionMock.user.create.mockResolvedValue({
      id: 'user-1',
      email: registrationDto.email,
      fullName: registrationDto.fullName,
      role: 'ORGANIZATION',
    });

    transactionMock.organization.create.mockImplementation(
      async ({ data }) => ({
        id: 'org-1',
        ...data,
      }),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register an organization successfully', async () => {
      const result = await service.register(registrationDto);

      expect(result.user.role).toBe('ORGANIZATION');
      expect(result.organization.isVerified).toBe(false);
      expect(result.user).not.toHaveProperty('passwordHash');

      expect(transactionMock.user.create).toHaveBeenCalled();
      expect(transactionMock.organization.create).toHaveBeenCalled();
    });

    it('should reject an already registered email', async () => {
      prismaMock.user.findUnique.mockResolvedValue({
        id: 'existing-user',
        email: registrationDto.email,
      });

      await expect(
        service.register(registrationDto),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.$transaction).not.toHaveBeenCalled();
    });

    it('should reject duplicate registration numbers', async () => {
      const error = Object.assign(new Error('Unique constraint failed'), {
        code: 'P2002',
      });

      prismaMock.$transaction.mockRejectedValue(error);

      await expect(
        service.register(registrationDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findByUserId', () => {
    it('should return an organization profile', async () => {
      const organization = {
        id: 'org-1',
        userId: 'user-1',
        name: 'Kilifi Skills Centre',
      };

      prismaMock.organization.findUnique.mockResolvedValue(organization);

      await expect(service.findByUserId('user-1')).resolves.toEqual(
        organization,
      );
    });

    it('should throw when the organization profile does not exist', async () => {
      prismaMock.organization.findUnique.mockResolvedValue(null);

      await expect(
        service.findByUserId('missing-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('verifyOrganization', () => {
    it('should verify an unverified organization', async () => {
      prismaMock.organization.findUnique.mockResolvedValue({
        id: 'org-1',
        isVerified: false,
      });

      prismaMock.organization.update.mockResolvedValue({
        id: 'org-1',
        isVerified: true,
      });

      const result = await service.verifyOrganization('org-1');

      expect(result.isVerified).toBe(true);
      expect(prismaMock.organization.update).toHaveBeenCalledWith({
        where: { id: 'org-1' },
        data: { isVerified: true },
      });
    });

    it('should reject an organization that is already verified', async () => {
      prismaMock.organization.findUnique.mockResolvedValue({
        id: 'org-1',
        isVerified: true,
      });

      await expect(
        service.verifyOrganization('org-1'),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.organization.update).not.toHaveBeenCalled();
    });

    it('should throw when the organization does not exist', async () => {
      prismaMock.organization.findUnique.mockResolvedValue(null);

      await expect(
        service.verifyOrganization('missing-org'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});