import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('ProfilesService', () => {
  let service: ProfilesService;

  const prisma = {
    profile: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfilesService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<ProfilesService>(ProfilesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a profile when one does not exist', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);

      const profile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Kilifi',
      };

      prisma.profile.create.mockResolvedValue(profile);

      const result = await service.create('user-1', {
        location: 'Kilifi',
      });

      expect(result).toEqual(profile);
      expect(prisma.profile.create).toHaveBeenCalled();
    });

    it('should reject duplicate profiles', async () => {
      prisma.profile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-1',
      });

      await expect(
        service.create('user-1', { location: 'Kilifi' }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.profile.create).not.toHaveBeenCalled();
    });
  });

  describe('findMyProfile', () => {
    it('should return the user profile', async () => {
      const profile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Kilifi',
      };

      prisma.profile.findUnique.mockResolvedValue(profile);

      const result = await service.findMyProfile('user-1');

      expect(result).toEqual(profile);
    });

    it('should throw when the profile does not exist', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);

      await expect(
        service.findMyProfile('user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an existing profile', async () => {
      prisma.profile.findUnique.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-1',
      });

      const updatedProfile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Malindi',
      };

      prisma.profile.update.mockResolvedValue(updatedProfile);

      const result = await service.update('user-1', {
        location: 'Malindi',
      });

      expect(result).toEqual(updatedProfile);
      expect(prisma.profile.update).toHaveBeenCalled();
    });

    it('should throw when updating a missing profile', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);

      await expect(
        service.update('user-1', { location: 'Malindi' }),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.profile.update).not.toHaveBeenCalled();
    });
  });
});