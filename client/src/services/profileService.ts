import type { Profile } from '../types';
import { calculateProfileCompletion } from '../utils/formatters';
import { apiClient, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

function withCompletion(profile: Profile): Profile {
  return {
    ...profile,
    completionPercentage: calculateProfileCompletion(profile),
  };
}

export const profileService = {
  async getMyProfile(): Promise<Profile> {
    if (!USE_MOCK_API) {
      const profile = await apiClient.get<Profile>('/profiles/me');
      return withCompletion(profile);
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
        completionPercentage: 0,
        updatedAt: new Date().toISOString(),
      };

      mockStore.profiles[userId] = withCompletion(
        mockStore.profiles[userId]
      );
    }

    return mockDelay(withCompletion(mockStore.profiles[userId]));
  },

  async updateMyProfile(updates: Partial<Profile>): Promise<Profile> {
    if (!USE_MOCK_API) {
      const updated = await apiClient.patch<Profile>(
        '/profiles/me',
        updates
      );

      return withCompletion(updated);
    }

    const existing = await this.getMyProfile();

    const merged: Profile = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    const completed = withCompletion(merged);
    mockStore.profiles[existing.userId] = completed;

    return mockDelay(completed);
  },
};