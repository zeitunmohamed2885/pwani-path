import type { Mentor, MentorshipRequest, MentorshipStatus } from '../types';
import { apiClient, ApiClientError, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export interface CreateMentorshipRequestPayload {
  mentorId: string;
  goal: string;
  message: string;
  preferredFocusArea: string;
}

export const mentorshipService = {
  async getMentors(search?: string, sector?: string): Promise<Mentor[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Mentor[]>('/mentors', { search, sector });
    }

    const query = search?.trim().toLowerCase() || '';
    const items = mockStore.mentors.filter((m) => {
      if (sector && m.sector !== sector) return false;
      if (query) {
        const hay = [m.fullName, m.title, m.organization, m.sector, ...m.expertise]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return mockDelay(items);
  },

  async getMentorById(id: string): Promise<Mentor> {
    if (!USE_MOCK_API) {
      return apiClient.get<Mentor>(`/mentors/${id}`);
    }

    const found = mockStore.mentors.find((m) => m.id === id);
    if (!found) throw new ApiClientError('Mentor not found.', 404);
    return mockDelay(found);
  },

  async requestMentorship(
    payload: CreateMentorshipRequestPayload
  ): Promise<MentorshipRequest> {
    if (!USE_MOCK_API) {
      return apiClient.post<MentorshipRequest>('/mentorship-requests', payload);
    }

    const user = authService.getCurrentUser();
    if (!user) throw new ApiClientError('Please sign in to request mentorship.', 401);

    const mentor = mockStore.mentors.find((m) => m.id === payload.mentorId);
    if (!mentor) throw new ApiClientError('Mentor not found.', 404);

    const profile = mockStore.profiles[user.id];
    const now = new Date().toISOString();
    const created: MentorshipRequest = {
      id: `mreq-${Date.now()}`,
      mentorId: mentor.id,
      mentorName: mentor.fullName,
      mentorTitle: mentor.title,
      youthId: user.id,
      youthName: user.fullName,
      youthEmail: user.email,
      youthLocation: profile?.location || 'Kilifi County',
      goal: payload.goal.trim(),
      message: payload.message.trim(),
      preferredFocusArea: payload.preferredFocusArea,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };

    mockStore.mentorshipRequests.unshift(created);
    return mockDelay(created);
  },

  async getMentorshipRequests(): Promise<MentorshipRequest[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<MentorshipRequest[]>('/mentorship-requests');
    }

    const user = authService.getCurrentUser();
    if (!user) return mockDelay([]);

    if (user.role === 'MENTOR') {
      const mentor = mockStore.mentors.find((m) => m.userId === user.id);
      const items = mentor
        ? mockStore.mentorshipRequests.filter((r) => r.mentorId === mentor.id)
        : mockStore.mentorshipRequests;
      return mockDelay(items);
    }

    const items = mockStore.mentorshipRequests.filter((r) => r.youthId === user.id);
    return mockDelay(items);
  },

  async respondToRequest(
    requestId: string,
    status: Extract<MentorshipStatus, 'ACCEPTED' | 'REJECTED' | 'COMPLETED'>,
    mentorResponse?: string
  ): Promise<MentorshipRequest> {
    if (!USE_MOCK_API) {
      return apiClient.patch<MentorshipRequest>(`/mentorship-requests/${requestId}`, {
        status,
        mentorResponse,
      });
    }

    const req = mockStore.mentorshipRequests.find((r) => r.id === requestId);
    if (!req) throw new ApiClientError('Mentorship request not found.', 404);
    req.status = status;
    if (mentorResponse) req.mentorResponse = mentorResponse;
    req.updatedAt = new Date().toISOString();
    return mockDelay(req);
  },
};
