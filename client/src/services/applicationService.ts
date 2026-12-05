
import type { Application, ApplicationStatus } from '../types';
import {
  apiClient,
  ApiClientError,
  mockDelay,
  USE_MOCK_API,
} from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export interface SubmitApplicationPayload {
  opportunityId: string;
  coverNote: string;
  resumeFile: File;
}

interface ApiApplication {
  id: string;
  opportunityId: string;
  applicantId: string;
  coverNote: string;
  resumeUrl: string | null;
  status: ApplicationStatus;
  reviewerNotes: string | null;
  submittedAt: string;
  updatedAt: string;
  opportunity: {
    id: string;
    title: string;
    type: Application['opportunityType'];
    organization: {
      name: string;
    };
  };
}

function mapApplication(app: ApiApplication): Application {
  return {
    id: app.id,
    opportunityId: app.opportunityId,
    opportunityTitle: app.opportunity.title,
    opportunityType: app.opportunity.type,
    organizationId: '',
    organizationName: app.opportunity.organization.name,
    applicantId: app.applicantId,
    applicantName: '',
    applicantEmail: '',
    coverNote: app.coverNote,
    resumeUrl: app.resumeUrl || undefined,
    status: app.status,
    submittedAt: app.submittedAt,
    updatedAt: app.updatedAt,
    reviewerNotes: app.reviewerNotes || undefined,
  };
}

export const applicationService = {
  async downloadApplicationCv(applicationId: string): Promise<Blob> {
    if (!USE_MOCK_API) {
      return apiClient.download(`/applications/${applicationId}/cv`);
    }

    throw new ApiClientError(
      'CV downloads are not available in mock mode.',
      501,
    );
  },

  async getMyApplications(): Promise<Application[]> {
    if (!USE_MOCK_API) {
      const response = await apiClient.get<
        ApiApplication[] | { value: ApiApplication[]; Count: number }
      >('/applications/my');

      const applications = Array.isArray(response)
        ? response
        : response.value;

      return applications.map(mapApplication);
    }

    const user = authService.getCurrentUser();
    const userId = user?.id || 'usr-youth-1';
    const items = mockStore.applications.filter(
      (a) => a.applicantId === userId,
    );

    return mockDelay(items);
  },

  async getApplicationById(id: string): Promise<Application> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'The application details endpoint is not yet supported by the API.',
        501,
      );
    }

    const found = mockStore.applications.find((a) => a.id === id);
    if (!found) {
      throw new ApiClientError('Application not found.', 404);
    }

    return mockDelay(found);
  },

  async submitApplication(
    payload: SubmitApplicationPayload,
  ): Promise<Application> {
    if (!payload.resumeFile) {
      throw new ApiClientError('Please upload your CV before applying.', 400);
    }

    if (!USE_MOCK_API) {
      const formData = new FormData();

      formData.append('coverNote', payload.coverNote);
      formData.append('resume', payload.resumeFile);

      const response = await apiClient.postFormData<ApiApplication>(
        `/applications/${payload.opportunityId}`,
        formData,
      );

      return mapApplication(response);
    }

    const user = authService.getCurrentUser();
    if (!user) {
      throw new ApiClientError('Please sign in to apply.', 401);
    }

    const opp = mockStore.opportunities.find(
      (o) => o.id === payload.opportunityId,
    );

    if (!opp) {
      throw new ApiClientError('Opportunity not found.', 404);
    }

    const existing = mockStore.applications.find(
      (a) =>
        a.opportunityId === payload.opportunityId &&
        a.applicantId === user.id &&
        a.status !== 'WITHDRAWN',
    );

    if (existing) {
      throw new ApiClientError(
        'You have already applied to this opportunity.',
        409,
      );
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
      resumeUrl: payload.resumeFile.name,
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
      await apiClient.patch(`/applications/${id}/withdraw`);

      const applications = await this.getMyApplications();
      const updated = applications.find((app) => app.id === id);

      if (!updated) {
        throw new ApiClientError(
          'Application not found after withdrawal.',
          404,
        );
      }

      return updated;
    }

    const app = mockStore.applications.find((a) => a.id === id);

    if (!app) {
      throw new ApiClientError('Application not found.', 404);
    }

    app.status = 'WITHDRAWN';
    app.updatedAt = new Date().toISOString();

    return mockDelay(app);
  },

  async updateApplicationStatus(
    id: string,
    status: Exclude<ApplicationStatus, 'WITHDRAWN'>,
    reviewerNotes?: string,
  ): Promise<Application> {
    if (!USE_MOCK_API) {
      throw new ApiClientError(
        'Application status updates are not yet supported by the API.',
        501,
      );
    }

    const app = mockStore.applications.find((a) => a.id === id);

    if (!app) {
      throw new ApiClientError('Application not found.', 404);
    }

    app.status = status;

    if (reviewerNotes !== undefined) {
      app.reviewerNotes = reviewerNotes;
    }

    app.updatedAt = new Date().toISOString();

    return mockDelay(app);
  },
};
