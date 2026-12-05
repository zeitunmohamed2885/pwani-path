
import type { Application, Opportunity, Organization } from '../types';
import { apiClient, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

interface ApiOrganizationApplication {
  id: string;
  opportunityId: string;
  applicantId: string;
  coverNote: string;
  resumeUrl: string | null;
  resumeFileName?: string | null;
  status: Application['status'];
  reviewerNotes: string | null;
  submittedAt: string;
  updatedAt: string;
  applicant: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
    avatarUrl?: string | null;
    profile?: {
      bio?: string | null;
      location?: string | null;
      subCounty?: string | null;
      skills?: string[];
      interests?: string[];
      careerInterests?: string[];
      linkedinUrl?: string | null;
      portfolioUrl?: string | null;
      education?: unknown;
    } | null;
  };
}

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

  async updateMyOrganization(
    updates: Partial<Organization>,
  ): Promise<Organization> {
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
      return apiClient.get<Opportunity[]>('/opportunities/my');
    }

    const org = await this.getMyOrganization();
    const items = mockStore.opportunities.filter(
      (o) => o.organizationId === org.id,
    );

    return mockDelay(items);
  },

  async getOrganizationApplications(): Promise<Application[]> {
    if (!USE_MOCK_API) {
      const [organization, opportunities] = await Promise.all([
        this.getMyOrganization(),
        this.getOrganizationOpportunities(),
      ]);

      const applicationGroups = await Promise.all(
        opportunities.map(async (opportunity) => {
          const applications =
            await apiClient.get<ApiOrganizationApplication[]>(
              `/applications/opportunity/${opportunity.id}`,
            );

          return applications.map((app): Application => ({
            id: app.id,
            opportunityId: app.opportunityId,
            opportunityTitle: opportunity.title,
            opportunityType: opportunity.type,
            organizationId: organization.id,
            organizationName: organization.name,
            applicantId: app.applicant.id,
            applicantName: app.applicant.fullName,
            applicantEmail: app.applicant.email,
            applicantLocation:
              app.applicant.profile?.location ||
              app.applicant.profile?.subCounty ||
              undefined,
            applicantSkills: app.applicant.profile?.skills ?? [],
            coverNote: app.coverNote,
            resumeUrl: app.resumeUrl ?? undefined,
            status: app.status,
            submittedAt: app.submittedAt,
            updatedAt: app.updatedAt,
            reviewerNotes: app.reviewerNotes ?? undefined,
          }));
        }),
      );

      return applicationGroups.flat();
    }

    const org = await this.getMyOrganization();
    const items = mockStore.applications.filter(
      (a) => a.organizationId === org.id,
    );

    return mockDelay(items);
  },
};
