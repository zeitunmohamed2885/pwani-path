import { Test, TestingModule } from '@nestjs/testing';
import { OrganizationsController } from './organizations.controller.js';
import { OrganizationsService } from './organizations.service.js';

describe('OrganizationsController', () => {
  let controller: OrganizationsController;

  const organizationsServiceMock = {
    register: vi.fn(),
    findByUserId: vi.fn(),
    verifyOrganization: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrganizationsController],
      providers: [
        {
          provide: OrganizationsService,
          useValue: organizationsServiceMock,
        },
      ],
    }).compile();

    controller = module.get<OrganizationsController>(
      OrganizationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should register an organization', async () => {
    const dto = {
      email: 'test@example.com',
      password: 'SecurePass123!',
      fullName: 'Test Representative',
      name: 'Kilifi Skills Centre',
      sector: 'Technology',
      description: 'An organization providing digital skills training.',
      location: 'Kilifi',
      contactEmail: 'contact@example.com',
    };

    const expected = { id: 'org-1' };

    organizationsServiceMock.register.mockResolvedValue(expected);

    await expect(controller.register(dto)).resolves.toEqual(expected);
    expect(organizationsServiceMock.register).toHaveBeenCalledWith(dto);
  });

  it('should retrieve the authenticated organization profile', async () => {
    const request = {
      user: {
        id: 'user-1',
        email: 'test@example.com',
        role: 'ORGANIZATION',
      },
    };

    const expected = { id: 'org-1' };

    organizationsServiceMock.findByUserId.mockResolvedValue(expected);

    await expect(
      controller.getMyOrganization(request as never),
    ).resolves.toEqual(expected);

    expect(organizationsServiceMock.findByUserId).toHaveBeenCalledWith(
      'user-1',
    );
  });

  it('should verify an organization by ID', async () => {
    const expected = { id: 'org-1', isVerified: true };

    organizationsServiceMock.verifyOrganization.mockResolvedValue(expected);

    await expect(
      controller.verifyOrganization('org-1'),
    ).resolves.toEqual(expected);

    expect(
      organizationsServiceMock.verifyOrganization,
    ).toHaveBeenCalledWith('org-1');
  });
});