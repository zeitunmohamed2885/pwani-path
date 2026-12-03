import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { OpportunitiesService } from './opportunities.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('OpportunitiesService', () => {
  let service: OpportunitiesService;

  const prismaMock = {
    organization: {
      findUnique: vi.fn(),
    },
    opportunity: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpportunitiesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<OpportunitiesService>(OpportunitiesService);
  });

  it('should throw if the organization profile does not exist', async () => {
    prismaMock.organization.findUnique.mockResolvedValue(null);

    await expect(
      service.create('user-1', {
        title: 'Digital Skills Training',
        type: 'TRAINING',
        location: 'Kilifi',
        description:
          'A practical digital skills training opportunity for young people.',
        requirements: ['Basic computer knowledge'],
        requiredSkills: ['Computer Literacy'],
        benefits: ['Certificate'],
        deadline: '2027-01-30T00:00:00.000Z',
        applicationMethod: 'PLATFORM',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw if the organization is not verified', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: false,
    });

    await expect(
      service.create('user-1', {
        title: 'Digital Skills Training',
        type: 'TRAINING',
        location: 'Kilifi',
        description:
          'A practical digital skills training opportunity for young people.',
        requirements: ['Basic computer knowledge'],
        requiredSkills: ['Computer Literacy'],
        benefits: ['Certificate'],
        deadline: '2027-01-30T00:00:00.000Z',
        applicationMethod: 'PLATFORM',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should create a DRAFT opportunity for a verified organization', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: true,
    });

    const createdOpportunity = {
      id: 'opp-1',
      organizationId: 'org-1',
      title: 'Digital Skills Training',
      type: 'TRAINING',
      status: 'DRAFT',
    };

    prismaMock.opportunity.create.mockResolvedValue(
      createdOpportunity,
    );

    const result = await service.create('user-1', {
      title: 'Digital Skills Training',
      type: 'TRAINING',
      location: 'Kilifi',
      description:
        'A practical digital skills training opportunity for young people.',
      requirements: ['Basic computer knowledge'],
      requiredSkills: ['Computer Literacy'],
      benefits: ['Certificate'],
      deadline: '2027-01-30T00:00:00.000Z',
      applicationMethod: 'PLATFORM',
    });

    expect(result).toEqual(createdOpportunity);

    expect(prismaMock.opportunity.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: 'Digital Skills Training',
        organizationId: 'org-1',
        status: 'DRAFT',
        deadline: new Date('2027-01-30T00:00:00.000Z'),
      }),
    });
  });
    it('should throw if the organization profile does not exist when updating', async () => {
    prismaMock.organization.findUnique.mockResolvedValue(null);

    await expect(
      service.update('user-1', 'opp-1', {
        title: 'Updated Training Opportunity',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw if the opportunity does not exist', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    prismaMock.opportunity.findUnique.mockResolvedValue(null);

    await expect(
      service.update('user-1', 'opp-1', {
        title: 'Updated Training Opportunity',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should prevent an organization from updating another organization opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opp-1',
      organizationId: 'org-2',
      status: 'DRAFT',
    });

    await expect(
      service.update('user-1', 'opp-1', {
        title: 'Unauthorized Update',
      }),
    ).rejects.toThrow(ForbiddenException);

    expect(prismaMock.opportunity.update).not.toHaveBeenCalled();
  });
    it('should successfully update its own DRAFT opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opp-1',
      organizationId: 'org-1',
      status: 'DRAFT',
    });

    const updatedOpportunity = {
      id: 'opp-1',
      organizationId: 'org-1',
      title: 'Updated Digital Skills Training',
      status: 'DRAFT',
    };

    prismaMock.opportunity.update.mockResolvedValue(updatedOpportunity);

    const result = await service.update('user-1', 'opp-1', {
      title: 'Updated Digital Skills Training',
    });

    expect(result).toEqual(updatedOpportunity);
    expect(prismaMock.opportunity.update).toHaveBeenCalledWith({
      where: { id: 'opp-1' },
      data: {
        title: 'Updated Digital Skills Training',
        deadline: undefined,
      },
    });
  });

  it('should prevent editing a VERIFIED opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opp-1',
      organizationId: 'org-1',
      status: 'VERIFIED',
    });

    await expect(
      service.update('user-1', 'opp-1', {
        title: 'Attempted Update',
      }),
    ).rejects.toThrow(ForbiddenException);

    expect(prismaMock.opportunity.update).not.toHaveBeenCalled();
  });
    it('should throw if the organization profile does not exist when deleting', async () => {
    prismaMock.organization.findUnique.mockResolvedValue(null);

    await expect(
      service.remove('user-1', 'opportunity-1'),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.opportunity.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.opportunity.delete).not.toHaveBeenCalled();
  });

  it('should throw if the opportunity does not exist when deleting', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: true,
    });

    prismaMock.opportunity.findUnique.mockResolvedValue(null);

    await expect(
      service.remove('user-1', 'opportunity-1'),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.opportunity.delete).not.toHaveBeenCalled();
  });

  it('should prevent an organization from deleting another organization opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: true,
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opportunity-1',
      organizationId: 'org-2',
      status: 'DRAFT',
    });

    await expect(
      service.remove('user-1', 'opportunity-1'),
    ).rejects.toThrow(ForbiddenException);

    expect(prismaMock.opportunity.delete).not.toHaveBeenCalled();
  });

  it('should successfully delete its own DRAFT opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: true,
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opportunity-1',
      organizationId: 'org-1',
      status: 'DRAFT',
    });

    prismaMock.opportunity.delete.mockResolvedValue({
      id: 'opportunity-1',
      organizationId: 'org-1',
      status: 'DRAFT',
    });

    const result = await service.remove('user-1', 'opportunity-1');

    expect(result).toEqual({
      id: 'opportunity-1',
      organizationId: 'org-1',
      status: 'DRAFT',
    });

    expect(prismaMock.opportunity.delete).toHaveBeenCalledWith({
      where: { id: 'opportunity-1' },
    });
  });
    it('should prevent deleting a VERIFIED opportunity', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
      isVerified: true,
    });

    prismaMock.opportunity.findUnique.mockResolvedValue({
      id: 'opportunity-1',
      organizationId: 'org-1',
      status: 'VERIFIED',
    });

    await expect(
      service.remove('user-1', 'opportunity-1'),
    ).rejects.toThrow(ForbiddenException);

    expect(prismaMock.opportunity.delete).not.toHaveBeenCalled();
  });

  it('should throw if the organization profile does not exist when retrieving opportunities', async () => {
    prismaMock.organization.findUnique.mockResolvedValue(null);

    await expect(
      service.findMyOpportunities('user-1'),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.opportunity.findMany).not.toHaveBeenCalled();
  });

  it('should retrieve only opportunities belonging to the authenticated organization', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    const opportunities = [
      {
        id: 'opp-1',
        organizationId: 'org-1',
        title: 'Digital Skills Training',
        status: 'DRAFT',
      },
      {
        id: 'opp-2',
        organizationId: 'org-1',
        title: 'Digital Marketing Apprenticeship',
        status: 'DRAFT',
      },
    ];

    prismaMock.opportunity.findMany.mockResolvedValue(opportunities);

    const result = await service.findMyOpportunities('user-1');

    expect(result).toEqual(opportunities);

    expect(prismaMock.organization.findUnique).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    });

    expect(prismaMock.opportunity.findMany).toHaveBeenCalledWith({
      where: {
        organizationId: 'org-1',
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  });

  it('should return an empty array when the organization has no opportunities', async () => {
    prismaMock.organization.findUnique.mockResolvedValue({
      id: 'org-1',
      userId: 'user-1',
    });

    prismaMock.opportunity.findMany.mockResolvedValue([]);

    const result = await service.findMyOpportunities('user-1');

    expect(result).toEqual([]);
  });

});