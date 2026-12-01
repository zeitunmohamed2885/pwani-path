import type { Application, ApplicationStatus } from '../types';
import { apiClient, ApiClientError, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export interface SubmitApplicationPayload {
  opportunityId: string;
  coverNote: string;
  resumeUrl?: string;
}

export const applicationService = {
  async getMyApplications(): Promise<Application[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Application[]>('/applications/my');
    }

    const user = authService.getCurrentUser();
    const userId = user?.id || 'usr-youth-1';
    const items = mockStore.applications.filter((a) => a.applicantId === userId);
    return mockDelay(items);
  },

  async getApplicationById(id: string): Promise<Application> {
    if (!USE_MOCK_API) {
      return apiClient.get<Application>(`/applications/${id}`);
    }

    const found = mockStore.applications.find((a) => a.id === id);
    if (!found) throw new ApiClientError('Application not found.', 404);
    return mockDelay(found);
  },

  async submitApplication(payload: SubmitApplicationPayload): Promise<Application> {
    if (!USE_MOCK_API) {
      return apiClient.post<Application>('/applications', payload);
    }

    const user = authService.getCurrentUser();
    if (!user) throw new ApiClientError('Please sign in to apply.', 401);

    const opp = mockStore.opportunities.find((o) => o.id === payload.opportunityId);
    if (!opp) throw new ApiClientError('Opportunity not found.', 404);

    const existing = mockStore.applications.find(
      (a) =>
        a.opportunityId === payload.opportunityId &&
        a.applicantId === user.id &&
        a.status !== 'WITHDRAWN'
    );
    if (existing) {
      throw new ApiClientError('You have already applied to this opportunity.', 409);
    }

    const profile = mockStore.profiles[user.id];
    const now = new Date().toISOString();
    const created: Application = {
      id: `app-${Date.now()}`,
      opportunityId: opp.id,
      opportunityTitle: opp.title,
      opportunityType: opp.type,
      organizationId: opp.organizationId,
      organizationName: opp.organizationName,
      applicantId: user.id,
      applicantName: user.fullName,
      applicantEmail: user.email,
      applicantLocation: profile?.location || 'Kilifi County',
      applicantSkills: profile?.skills || [],
      coverNote: payload.coverNote.trim(),
      resumeUrl: payload.resumeUrl?.trim() || undefined,
      status: 'SUBMITTED',
      submittedAt: now,
      updatedAt: now,
    };

    mockStore.applications.unshift(created);
    opp.applicantsCount += 1;

    mockStore.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: user.id,
      type: 'APPLICATION_SUBMITTED',
      title: 'Application Submitted',
      message: `Your application for "${opp.title}" has been sent to ${opp.organizationName}.`,
      isRead: false,
      link: '/applications',
      createdAt: now,
    });

    return mockDelay(created);
  },

  async withdrawApplication(id: string): Promise<Application> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Application>(`/applications/${id}/withdraw`);
    }

    const app = mockStore.applications.find((a) => a.id === id);
    if (!app) throw new ApiClientError('Application not found.', 404);
    app.status = 'WITHDRAWN';
    app.updatedAt = new Date().toISOString();
    return mockDelay(app);
  },

  async updateApplicationStatus(
    id: string,
    status: Exclude<ApplicationStatus, 'WITHDRAWN'>,
    reviewerNotes?: string
  ): Promise<Application> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Application>(`/applications/${id}/status`, {
        status,
        reviewerNotes,
      });
    }

    const app = mockStore.applications.find((a) => a.id === id);
    if (!app) throw new ApiClientError('Application not found.', 404);
    app.status = status;
    if (reviewerNotes !== undefined) app.reviewerNotes = reviewerNotes;
    app.updatedAt = new Date().toISOString();
    return mockDelay(app);
  },
};
