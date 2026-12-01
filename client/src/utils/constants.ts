import type { OpportunityType } from '../types';

export const KILIFI_LOCATIONS = [
  'Kilifi Town',
  'Malindi',
  'Watamu',
  'Mtwapa',
  'Mariakani',
  'Ganze',
  'Kaloleni',
  'Rabai',
  'Magarini',
  'Remote / County-wide',
] as const;

export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  EMPLOYMENT: 'Employment',
  INTERNSHIP: 'Internship',
  APPRENTICESHIP: 'Apprenticeship',
  TRAINING: 'Training & Skills',
  SCHOLARSHIP: 'Scholarship',
  MENTORSHIP: 'Mentorship',
  ENTREPRENEURSHIP: 'Entrepreneurship',
  VOLUNTEER: 'Volunteer',
};

export const OPPORTUNITY_TYPES: OpportunityType[] = [
  'EMPLOYMENT',
  'INTERNSHIP',
  'APPRENTICESHIP',
  'TRAINING',
  'SCHOLARSHIP',
  'MENTORSHIP',
  'ENTREPRENEURSHIP',
  'VOLUNTEER',
];

export const COMMON_SKILLS = [
  'Digital Literacy',
  'Web Development',
  'Data Analysis',
  'Graphic Design',
  'Digital Marketing',
  'Hospitality & Tourism',
  'Sustainable Agriculture',
  'Blue Economy & Fisheries',
  'Solar & Renewable Energy',
  'Project Management',
  'Financial Literacy',
  'Community Health',
  'Carpentry & Masonry',
  'Electrical Installation',
  'Tailoring & Fashion',
  'Communication',
  'Entrepreneurship',
] as const;
