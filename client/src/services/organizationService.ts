import type { Application, Opportunity, Organization } from '../types';
import { apiClient, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export const organizationService = {
  async getMyOrganization(): Promise<Organization> {
    if (!USE_MOCK_API) {
      return apiClient.get<Organization>('/organizations/me');
    }

    const user = authService.getCurrentUser();
    const org =
      mockStore.organizations.find((o) => o.userId === user?.id) ||
      mockStore.organizations[0];
    return mockDelay(org);
  },

  async updateMyOrganization(updates: Partial<Organization>): Promise<Organization> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Organization>('/organizations/me', updates);
    }

    const org = await this.getMyOrganization();
    const idx = mockStore.organizations.findIndex((o) => o.id === org.id);
    const updated = { ...org, ...updates };
    if (idx !== -1) mockStore.organizations[idx] = updated;
    return mockDelay(updated);
  },

  async getOrganizationOpportunities(): Promise<Opportunity[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Opportunity[]>('/organizations/me/opportunities');
    }

    const org = await this.getMyOrganization();
    const items = mockStore.opportunities.filter((o) => o.organizationId === org.id);
    return mockDelay(items);
  },

  async getOrganizationApplications(): Promise<Application[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Application[]>('/organizations/me/applications');
    }

    const org = await this.getMyOrganization();
    const items = mockStore.applications.filter((a) => a.organizationId === org.id);
    return mockDelay(items);
  },
};
