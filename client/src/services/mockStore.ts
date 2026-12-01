import type {
  Application,
  Mentor,
  MentorshipRequest,
  Notification,
  Opportunity,
  Organization,
  Profile,
  SavedOpportunity,
  User,
} from '../types';
import {
  MOCK_APPLICATIONS,
  MOCK_MENTORS,
  MOCK_MENTORSHIP_REQUESTS,
  MOCK_NOTIFICATIONS,
  MOCK_OPPORTUNITIES,
  MOCK_ORGANIZATIONS,
  MOCK_PROFILES,
  MOCK_SAVED_OPPORTUNITIES,
  MOCK_USERS,
} from './mockData';

/**
 * In-memory mutable store for development mock mode only.
 * Allows interactive testing of CRUD flows without hardcoding data in UI components.
 */
export const mockStore = {
  users: structuredClone(MOCK_USERS) as User[],
  profiles: structuredClone(MOCK_PROFILES) as Record<string, Profile>,
  organizations: structuredClone(MOCK_ORGANIZATIONS) as Organization[],
  opportunities: structuredClone(MOCK_OPPORTUNITIES) as Opportunity[],
  savedOpportunities: structuredClone(MOCK_SAVED_OPPORTUNITIES) as SavedOpportunity[],
  applications: structuredClone(MOCK_APPLICATIONS) as Application[],
  mentors: structuredClone(MOCK_MENTORS) as Mentor[],
  mentorshipRequests: structuredClone(MOCK_MENTORSHIP_REQUESTS) as MentorshipRequest[],
  notifications: structuredClone(MOCK_NOTIFICATIONS) as Notification[],
};
