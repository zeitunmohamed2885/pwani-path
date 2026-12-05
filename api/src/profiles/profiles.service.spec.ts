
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
    user: {
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    prisma.$transaction.mockImplementation(
      async (callback: (tx: typeof prisma) => Promise<unknown>) =>
        callback(prisma),
    );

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
    it('should return the user profile with account details', async () => {
      const profile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Kilifi',
        user: {
          fullName: 'Amina Said',
          email: 'amina@example.com',
          phone: '0712345678',
        },
      };

      prisma.profile.findUnique.mockResolvedValue(profile);

      const result = await service.findMyProfile('user-1');

      expect(result).toEqual({
        id: 'profile-1',
        userId: 'user-1',
        location: 'Kilifi',
        fullName: 'Amina Said',
        email: 'amina@example.com',
        phone: '0712345678',
      });

      expect(prisma.profile.findUnique).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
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
    });

    it('should throw when the profile does not exist', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);

      await expect(
        service.findMyProfile('user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an existing profile using a transaction', async () => {
      const existingProfile = {
        id: 'profile-1',
        userId: 'user-1',
      };

      const updatedProfile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Malindi',
        user: {
          fullName: 'Amina Said',
          email: 'amina@example.com',
          phone: '0712345678',
        },
      };

      prisma.profile.findUnique
        .mockResolvedValueOnce(existingProfile)
        .mockResolvedValueOnce(updatedProfile);

      prisma.profile.update.mockResolvedValue({
        id: 'profile-1',
        userId: 'user-1',
        location: 'Malindi',
      });

      const result = await service.update('user-1', {
        location: 'Malindi',
      });

      expect(result).toEqual({
        id: 'profile-1',
        userId: 'user-1',
        location: 'Malindi',
        fullName: 'Amina Said',
        email: 'amina@example.com',
        phone: '0712345678',
      });

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.profile.update).toHaveBeenCalled();
    });

    it('should update account details when fullName or phone is provided', async () => {
      const existingProfile = {
        id: 'profile-1',
        userId: 'user-1',
      };

      const updatedProfile = {
        id: 'profile-1',
        userId: 'user-1',
        location: 'Kilifi',
        user: {
          fullName: 'New Name',
          email: 'amina@example.com',
          phone: '0798765432',
        },
      };

      prisma.profile.findUnique
        .mockResolvedValueOnce(existingProfile)
        .mockResolvedValueOnce(updatedProfile);

      const result = await service.update('user-1', {
        fullName: 'New Name',
        phone: '0798765432',
      });

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: {
          fullName: 'New Name',
          phone: '0798765432',
        },
      });

      expect(result.fullName).toBe('New Name');
      expect(result.phone).toBe('0798765432');
    });

    it('should throw when updating a missing profile', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);

      await expect(
        service.update('user-1', { location: 'Malindi' }),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(prisma.profile.update).not.toHaveBeenCalled();
    });
  });
});
