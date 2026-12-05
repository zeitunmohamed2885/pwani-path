export type UserRole = 'YOUTH' | 'ORGANIZATION' | 'MENTOR' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Skill {
  id: string;
  name: string;
  category?: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
  isCurrent?: boolean;
}

export interface Profile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: string;
  location: string; // e.g., Kilifi Town, Malindi, Watamu, Mtwapa, Mariakani, Ganze, Kaloleni, Rabai
  subCounty?: string;
  education: EducationEntry[];
  skills: string[];
  interests: string[];
  preferredOpportunityTypes: OpportunityType[];
  careerInterests: string[];
  linkedinUrl?: string;
  portfolioUrl?: string;
  completionPercentage: number;
  updatedAt: string;
}

export interface Organization {
  id: string;
  userId: string;
  name: string;
  sector: string;
  description: string;
  location: string;
  website?: string;
  contactEmail: string;
  contactPhone?: string;
  registrationNumber?: string;
  isVerified: boolean;
  logoUrl?: string;
  createdAt: string;
}

export type OpportunityType =
  | 'EMPLOYMENT'
  | 'INTERNSHIP'
  | 'APPRENTICESHIP'
  | 'TRAINING'
  | 'SCHOLARSHIP'
  | 'MENTORSHIP'
  | 'ENTREPRENEURSHIP'
  | 'VOLUNTEER';

export type OpportunityStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'ARCHIVED';

export type ApplicationMethod = 'PLATFORM' | 'EXTERNAL_LINK' | 'EMAIL';

export interface Opportunity {
  id: string;
  title: string;
  organizationId: string;
  organizationName: string;
  organizationVerified: boolean;
  type: OpportunityType;
  status: OpportunityStatus;
  location: string;
  isRemote?: boolean;
  description: string;
  requirements: string[];
  requiredSkills: string[];
  benefits?: string[];
  stipendOrSalary?: string;
  deadline: string;
  applicationMethod: ApplicationMethod;
  externalApplicationUrl?: string;
  applicationEmail?: string;
  slotsAvailable?: number;
  applicantsCount: number;
  createdAt: string;
  updatedAt: string;
  rejectionReason?: string;
}

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN';

export interface Application {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  opportunityType: OpportunityType;
  organizationId: string;
  organizationName: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantLocation?: string;
  applicantSkills?: string[];
  coverNote: string;
  resumeUrl?: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  reviewerNotes?: string;
}

export interface SavedOpportunity {
  id: string;
  opportunityId: string;
  opportunity: Opportunity;
  savedAt: string;
}

export interface Mentor {
  id: string;
  userId: string;
  fullName: string;
  title: string;
  organization: string;
  sector: string;
  location: string;
  bio: string;
  expertise: string[];
  yearsOfExperience: number;
  availability: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
  menteesCount: number;
  maxMentees: number;
  languages: string[];
  avatarUrl?: string;
}

export type MentorshipStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';

export interface MentorshipRequest {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorTitle: string;
  youthId: string;
  youthName: string;
  youthEmail: string;
  youthLocation: string;
  goal: string;
  message: string;
  preferredFocusArea: string;
  status: MentorshipStatus;
  createdAt: string;
  updatedAt: string;
  mentorResponse?: string;
}

export type NotificationType =
  | 'APPLICATION_SUBMITTED'
  | 'APPLICATION_STATUS_CHANGED'
  | 'OPPORTUNITY_VERIFIED'
  | 'OPPORTUNITY_REJECTED'
  | 'DEADLINE_APPROACHING'
  | 'MENTORSHIP_REQUEST_RECEIVED'
  | 'MENTORSHIP_REQUEST_ACCEPTED'
  | 'MENTORSHIP_REQUEST_REJECTED';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface AdminStatistics {
  totalUsers: number;
  totalYouth: number;
  totalOrganizations: number;
  totalMentors: number;
  verifiedOpportunities: number;
  pendingOpportunities: number;
  activeOpportunities: number;
  totalApplications: number;
  acceptedApplications: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'ADMIN' | 'MENTOR'>;
  location?: string;
  organizationName?: string;
  sector?: string;
  organizationDescription?: string;
  contactEmail?: string;
}

export interface OpportunityQueryParams {
  search?: string;
  type?: OpportunityType | '';
  location?: string;
  verifiedOnly?: boolean;
  status?: OpportunityStatus | '';
  page?: number;
  limit?: number;
}
