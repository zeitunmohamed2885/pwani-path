import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types';
import {
  apiClient,
  clearAuthSession,
  setAuthSession,
  USER_STORAGE_KEY,
} from './api';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      '/auth/login',
      payload,
    );

    setAuthSession(
      response.accessToken,
      JSON.stringify(response.user),
    );

    return response;
  },

  async register(payload: RegisterPayload): Promise<User> {
    if (payload.role === 'ORGANIZATION') {
      const response = await apiClient.post<{
        user: User;
        organization: unknown;
      }>('/organizations/register', {
        email: payload.email.trim(),
        password: payload.password,
        fullName: payload.fullName.trim(),
        name: payload.organizationName?.trim(),
        sector: payload.sector?.trim(),
        description: payload.organizationDescription?.trim(),
        location: payload.location,
        contactEmail:
          payload.contactEmail?.trim() || payload.email.trim(),
      });

      return response.user;
    }

    return apiClient.post<User>('/auth/register', {
      email: payload.email.trim(),
      password: payload.password,
      fullName: payload.fullName.trim(),
    });
  },

  logout(): void {
    clearAuthSession();
  },

  getCurrentUser(): User | null {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },
};
