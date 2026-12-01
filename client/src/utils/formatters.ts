export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getDaysUntilDeadline(deadlineString: string): number {
  const deadline = new Date(deadlineString);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function calculateProfileCompletion(profile: {
  fullName?: string;
  phone?: string;
  bio?: string;
  location?: string;
  education?: unknown[];
  skills?: string[];
  interests?: string[];
  preferredOpportunityTypes?: string[];
  careerInterests?: string[];
}): number {
  const checks = [
    Boolean(profile.fullName?.trim()),
    Boolean(profile.phone?.trim()),
    Boolean(profile.bio?.trim()),
    Boolean(profile.location?.trim()),
    Boolean(profile.education && profile.education.length > 0),
    Boolean(profile.skills && profile.skills.length > 0),
    Boolean(profile.interests && profile.interests.length > 0),
    Boolean(profile.preferredOpportunityTypes && profile.preferredOpportunityTypes.length > 0),
    Boolean(profile.careerInterests && profile.careerInterests.length > 0),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}
