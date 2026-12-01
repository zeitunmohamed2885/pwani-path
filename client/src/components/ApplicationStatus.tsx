import type { ApplicationStatus as AppStatusType } from '../types';
import { StatusBadge } from './StatusBadge';

const STATUS_DESCRIPTIONS: Record<AppStatusType, string> = {
  SUBMITTED: 'Received by the organization and awaiting initial review.',
  UNDER_REVIEW: 'The hiring or selection team is reviewing your application.',
  SHORTLISTED: 'You have been shortlisted for the next stage.',
  ACCEPTED: 'Congratulations! Your application has been accepted.',
  REJECTED: 'The organization did not move forward with your application.',
  WITHDRAWN: 'You withdrew this application.',
};

export function ApplicationStatus({
  status,
  showDescription = false,
}: {
  status: AppStatusType;
  showDescription?: boolean;
}) {
  return (
    <div className="inline-flex flex-col gap-1">
      <div>
        <StatusBadge status={status} />
      </div>
      {showDescription && (
        <p className="text-xs text-slate-600">{STATUS_DESCRIPTIONS[status]}</p>
      )}
    </div>
  );
}
