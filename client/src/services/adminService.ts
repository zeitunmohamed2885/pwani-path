
import type {
  AdminStatistics,
  Application,
  Opportunity,
  Organization,
  User,
} from '../types';
import {
  apiClient,
  ApiClientError,
  mockDelay,
  USE_MOCK_API,
} from './api';
import { mockStore } from './mockStore';

export const adminService = {
  async getStatistics(): Promise<AdminStatistics> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Admin statistics endpoint is not implemented yet.',
        501,
      );
    }

    const stats: AdminStatistics = {
      totalUsers: mockStore.users.length,
      totalYouth: mockStore.users.filter((u) => u.role === 'YOUTH').length,
      totalOrganizations: mockStore.organizations.length,
      totalMentors: mockStore.mentors.length,
      verifiedOpportunities: mockStore.opportunities.filter(
        (o) => o.status === 'VERIFIED',
      ).length,
      pendingOpportunities: mockStore.opportunities.filter(
        (o) => o.status === 'SUBMITTED' || o.status === 'UNDER_REVIEW',
      ).length,
      activeOpportunities: mockStore.opportunities.filter(
        (o) => o.status === 'VERIFIED' && new Date(o.deadline) > new Date(),
      ).length,
      totalApplications: mockStore.applications.length,
      acceptedApplications: mockStore.applications.filter(
        (a) => a.status === 'ACCEPTED',
      ).length,
    };

    return mockDelay(stats);
  },

  async getAllOpportunities(): Promise<Opportunity[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Opportunity[]>('/opportunities/admin/pending');
    }

    return mockDelay(
      [...mockStore.opportunities].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      ),
    );
  },

  async verifyOpportunity(id: string): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Opportunity>(
        `/opportunities/admin/${id}/review`,
        { approved: true },
      );
    }

    const opp = mockStore.opportunities.find((o) => o.id === id);
    if (!opp) throw new ApiClientError('Opportunity not found.', 404);

    opp.status = 'VERIFIED';
    opp.organizationVerified = true;
    opp.rejectionReason = undefined;
    opp.updatedAt = new Date().toISOString();

    return mockDelay(opp);
  },

  async rejectOpportunity(
    id: string,
    reason: string,
  ): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Opportunity>(
        `/opportunities/admin/${id}/review`,
        {
          approved: false,
          rejectionReason: reason,
        },
      );
    }

    const opp = mockStore.opportunities.find((o) => o.id === id);
    if (!opp) throw new ApiClientError('Opportunity not found.', 404);

    opp.status = 'REJECTED';
    opp.rejectionReason = reason;
    opp.updatedAt = new Date().toISOString();

    return mockDelay(opp);
  },

  async archiveOpportunity(id: string): Promise<Opportunity> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Archive opportunity endpoint is not implemented yet.',
        501,
      );
    }

    const opp = mockStore.opportunities.find((o) => o.id === id);
    if (!opp) throw new ApiClientError('Opportunity not found.', 404);

    opp.status = 'ARCHIVED';
    opp.updatedAt = new Date().toISOString();

    return mockDelay(opp);
  },

  async getUsers(): Promise<User[]> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Admin users endpoint is not implemented yet.',
        501,
      );
    }

    return mockDelay(mockStore.users);
  },

  async getOrganizations(): Promise<Organization[]> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Admin organizations endpoint is not implemented yet.',
        501,
      );
    }

    return mockDelay(mockStore.organizations);
  },

  async toggleOrganizationVerification(
    id: string,
  ): Promise<Organization> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Organization verification endpoint is not implemented yet.',
        501,
      );
    }

    const org = mockStore.organizations.find((o) => o.id === id);
    if (!org) throw new ApiClientError('Organization not found.', 404);

    org.isVerified = !org.isVerified;
    return mockDelay(org);
  },

  async getAllApplications(): Promise<Application[]> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Admin applications endpoint is not implemented yet.',
        501,
      );
    }

    return mockDelay(mockStore.applications);
  },
};
