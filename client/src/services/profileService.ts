import type { Profile } from '../types';
import { calculateProfileCompletion } from '../utils/formatters';
import { apiClient, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export const profileService = {
  async getMyProfile(): Promise<Profile> {
    if (!USE_MOCK_API) {
      return apiClient.get<Profile>('/profiles/me');
    }

    const currentUser = authService.getCurrentUser();
    const userId = currentUser?.id || 'usr-youth-1';
    if (!mockStore.profiles[userId]) {
      mockStore.profiles[userId] = {
        id: `prof-${userId}`,
        userId,
        fullName: currentUser?.fullName || 'Youth Member',
        email: currentUser?.email || '',
        location: 'Kilifi Town',
        education: [],
        skills: [],
        interests: [],
        preferredOpportunityTypes: [],
        careerInterests: [],
        completionPercentage: calculateProfileCompletion({
          fullName: currentUser?.fullName,
          location: 'Kilifi Town',
        }),
        updatedAt: new Date().toISOString(),
      };
    }

    return mockDelay(mockStore.profiles[userId]);
  },

  async updateMyProfile(updates: Partial<Profile>): Promise<Profile> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Profile>('/profiles/me', updates);
    }

    const existing = await this.getMyProfile();
    const merged: Profile = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    merged.completionPercentage = calculateProfileCompletion(merged);
    mockStore.profiles[existing.userId] = merged;
    return mockDelay(merged);
  },
};
