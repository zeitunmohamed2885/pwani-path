import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import type {
  ApplicationStatus,
  MentorshipStatus,
  OpportunityStatus,
  OpportunityType,
} from '../types';
import { OPPORTUNITY_TYPE_LABELS } from '../utils/constants';

type BadgeStatus = ApplicationStatus | OpportunityStatus | MentorshipStatus;

const STATUS_STYLES: Record<BadgeStatus, string> = {
  // Application
  SUBMITTED: 'bg-sky-50 text-sky-700 border-sky-200',
  UNDER_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  SHORTLISTED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  WITHDRAWN: 'bg-slate-100 text-slate-600 border-slate-200',
  // Opportunity
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  EXPIRED: 'bg-orange-50 text-orange-700 border-orange-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
  // Mentorship
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  COMPLETED: 'bg-teal-50 text-teal-700 border-teal-200',
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {label}
    </span>
  );
}

export function OpportunityTypeBadge({ type }: { type: OpportunityType }) {
  return (
    <span className="inline-flex items-center rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 border border-teal-200/80">
      {OPPORTUNITY_TYPE_LABELS[type]}
    </span>
  );
}

export function VerificationBadge({
  verified,
  status,
}: {
  verified: boolean;
  status?: OpportunityStatus;
}) {
  if (verified && (!status || status === 'VERIFIED')) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Verified
      </span>
    );
  }

  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 border border-rose-200">
        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
        Not Verified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      Pending Verification
    </span>
  );
}
