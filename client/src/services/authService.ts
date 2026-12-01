import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types';
import { calculateProfileCompletion } from '../utils/formatters';
import {
  apiClient,
  ApiClientError,
  clearAuthSession,
  mockDelay,
  setAuthSession,
  USER_STORAGE_KEY,
  USE_MOCK_API,
} from './api';
import { mockStore } from './mockStore';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    if (!USE_MOCK_API) {
      const res = await apiClient.post<AuthResponse>('/auth/login', payload);
      setAuthSession(res.accessToken, JSON.stringify(res.user));
      return res;
    }

    const email = payload.email.trim().toLowerCase();
    const user = mockStore.users.find((u) => u.email.toLowerCase() === email);
    if (!user || payload.password.trim().length < 6) {
      throw new ApiClientError('Invalid email or password.', 401);
    }

    const token = `mock-jwt.${user.id}.${user.role}`;
    setAuthSession(token, JSON.stringify(user));
    return mockDelay({ accessToken: token, user });
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    if (!USE_MOCK_API) {
      const res = await apiClient.post<AuthResponse>('/auth/register', payload);
      setAuthSession(res.accessToken, JSON.stringify(res.user));
      return res;
    }

    const email = payload.email.trim().toLowerCase();
    if (mockStore.users.some((u) => u.email.toLowerCase() === email)) {
      throw new ApiClientError('An account with this email already exists.', 409);
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      email,
      fullName: payload.fullName.trim(),
      role: payload.role,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    mockStore.users.push(newUser);

    if (payload.role === 'YOUTH') {
      const location = payload.location || 'Kilifi Town';
      mockStore.profiles[newUser.id] = {
        id: `prof-${Date.now()}`,
        userId: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        location,
        education: [],
        skills: [],
        interests: [],
        preferredOpportunityTypes: [],
        careerInterests: [],
        completionPercentage: calculateProfileCompletion({
          fullName: newUser.fullName,
          location,
        }),
        updatedAt: new Date().toISOString(),
      };
    } else if (payload.role === 'ORGANIZATION') {
      mockStore.organizations.push({
        id: `org-${Date.now()}`,
        userId: newUser.id,
        name: payload.organizationName?.trim() || newUser.fullName,
        sector: payload.sector?.trim() || 'Community & Development',
        description: 'Organization registered on PwaniPath.',
        location: payload.location || 'Kilifi Town',
        contactEmail: newUser.email,
        isVerified: false,
        createdAt: new Date().toISOString(),
      });
    } else if (payload.role === 'MENTOR') {
      mockStore.mentors.push({
        id: `men-${Date.now()}`,
        userId: newUser.id,
        fullName: newUser.fullName,
        title: 'Industry Mentor',
        organization: payload.organizationName?.trim() || 'Independent',
        sector: payload.sector?.trim() || 'Career Development',
        location: payload.location || 'Kilifi Town',
        bio: 'Dedicated to mentoring youth across Kilifi County.',
        expertise: ['Career Strategy'],
        yearsOfExperience: 5,
        availability: 'AVAILABLE',
        menteesCount: 0,
        maxMentees: 5,
        languages: ['English', 'Kiswahili'],
      });
    }

    const token = `mock-jwt.${newUser.id}.${newUser.role}`;
    setAuthSession(token, JSON.stringify(newUser));
    return mockDelay({ accessToken: token, user: newUser });
  },

  logout(): void {
    clearAuthSession();
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
};
