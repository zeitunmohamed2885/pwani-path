import { Test, TestingModule } from '@nestjs/testing';
import { OpportunitiesController } from './opportunities.controller.js';
import { OpportunitiesService } from './opportunities.service.js';

describe('OpportunitiesController', () => {
  let controller: OpportunitiesController;

  const opportunitiesServiceMock = {
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    findMyOpportunities: vi.fn(),
    findSavedOpportunities: vi.fn(),
    saveOpportunity: vi.fn(),
    removeSavedOpportunity: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OpportunitiesController],
      providers: [
        {
          provide: OpportunitiesService,
          useValue: opportunitiesServiceMock,
        },
      ],
    }).compile();

    controller = module.get<OpportunitiesController>(OpportunitiesController);
  });

  it('should retrieve opportunities using the authenticated user id', async () => {
    const expectedResult = [
      {
        id: 'opp-1',
        organizationId: 'org-1',
        title: 'Digital Skills Training',
        status: 'DRAFT',
      },
    ];

    opportunitiesServiceMock.findMyOpportunities.mockResolvedValue(
      expectedResult,
    );

    const request = {
      user: {
        id: 'user-1',
        email: 'org@example.com',
        role: 'ORGANIZATION',
      },
    } as any;

    const result = await controller.findMyOpportunities(request);

    expect(result).toEqual(expectedResult);

    expect(opportunitiesServiceMock.findMyOpportunities).toHaveBeenCalledWith(
      'user-1',
    );
  });

  it('should create an opportunity using the authenticated user id', async () => {
    const dto = {
      title: 'Digital Skills Training',
      type: 'TRAINING' as const,
      location: 'Kilifi',
      description:
        'A practical digital skills training opportunity for young people.',
      requirements: ['Basic computer knowledge'],
      requiredSkills: ['Computer Literacy'],
      benefits: ['Certificate'],
      deadline: '2027-01-30T00:00:00.000Z',
      applicationMethod: 'PLATFORM' as const,
    };

    const expectedResult = {
      id: 'opp-1',
      organizationId: 'org-1',
      title: 'Digital Skills Training',
      status: 'DRAFT',
    };

    opportunitiesServiceMock.create.mockResolvedValue(expectedResult);

    const request = {
      user: {
        id: 'user-1',
        email: 'org@example.com',
        role: 'ORGANIZATION',
      },
    } as any;

    const result = await controller.create(request, dto);

    expect(result).toEqual(expectedResult);
    expect(opportunitiesServiceMock.create).toHaveBeenCalledWith('user-1', dto);
  });

  it('should update an opportunity using the authenticated user id', async () => {
    const dto = {
      title: 'Updated Digital Skills Training',
    };

    const expectedResult = {
      id: 'opp-1',
      organizationId: 'org-1',
      title: 'Updated Digital Skills Training',
      status: 'DRAFT',
    };

    opportunitiesServiceMock.update.mockResolvedValue(expectedResult);

    const request = {
      user: {
        id: 'user-1',
        email: 'org@example.com',
        role: 'ORGANIZATION',
      },
    } as any;

    const result = await controller.update(request, 'opp-1', dto);

    expect(result).toEqual(expectedResult);
    expect(opportunitiesServiceMock.update).toHaveBeenCalledWith(
      'user-1',
      'opp-1',
      dto,
    );
  });

  it('should delete an opportunity using the authenticated user id', async () => {
    const expectedResult = {
      id: 'opp-1',
      organizationId: 'org-1',
      title: 'Digital Skills Training',
      status: 'DRAFT',
    };

    opportunitiesServiceMock.remove.mockResolvedValue(expectedResult);

    const request = {
      user: {
        id: 'user-1',
        email: 'org@example.com',
        role: 'ORGANIZATION',
      },
    } as any;

    const result = await controller.remove(request, 'opp-1');

    expect(result).toEqual(expectedResult);
    expect(opportunitiesServiceMock.remove).toHaveBeenCalledWith(
      'user-1',
      'opp-1',
    );
  });
  it('should retrieve saved opportunities using the authenticated user id', async () => {
    const expectedResult = [{ id: 'saved-1', opportunityId: 'opp-1' }];
    opportunitiesServiceMock.findSavedOpportunities.mockResolvedValue(
      expectedResult,
    );

    const request = {
      user: { id: 'youth-1', email: 'youth@example.com', role: 'YOUTH' },
    } as any;

    const result = await controller.findSavedOpportunities(request);

    expect(result).toEqual(expectedResult);
    expect(
      opportunitiesServiceMock.findSavedOpportunities,
    ).toHaveBeenCalledWith('youth-1');
  });

  it('should save an opportunity using the authenticated user id', async () => {
    const expectedResult = { id: 'saved-1', opportunityId: 'opp-1' };
    opportunitiesServiceMock.saveOpportunity.mockResolvedValue(expectedResult);

    const request = {
      user: { id: 'youth-1', email: 'youth@example.com', role: 'YOUTH' },
    } as any;

    const result = await controller.saveOpportunity(request, 'opp-1');

    expect(result).toEqual(expectedResult);
    expect(opportunitiesServiceMock.saveOpportunity).toHaveBeenCalledWith(
      'youth-1',
      'opp-1',
    );
  });

  it('should remove a saved opportunity using the authenticated user id', async () => {
    const expectedResult = {
      message: 'Opportunity removed from saved list',
    };
    opportunitiesServiceMock.removeSavedOpportunity.mockResolvedValue(
      expectedResult,
    );

    const request = {
      user: { id: 'youth-1', email: 'youth@example.com', role: 'YOUTH' },
    } as any;

    const result = await controller.removeSavedOpportunity(request, 'opp-1');

    expect(result).toEqual(expectedResult);
    expect(
      opportunitiesServiceMock.removeSavedOpportunity,
    ).toHaveBeenCalledWith('youth-1', 'opp-1');
  });
});
