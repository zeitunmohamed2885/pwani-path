import { Link } from 'react-router-dom';
import {
  Bookmark,
  Building2,
  Calendar,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import type { Opportunity } from '../types';
import { formatDate, getDaysUntilDeadline } from '../utils/formatters';
import { OpportunityTypeBadge, VerificationBadge } from './StatusBadge';

interface OpportunityCardProps {
  opportunity: Opportunity;
  isSaved?: boolean;
  isSaving?: boolean;
  onToggleSave?: (opportunityId: string) => void;
  showSaveButton?: boolean;
}

export function OpportunityCard({
  opportunity,
  isSaved = false,
  isSaving = false,
  onToggleSave,
  showSaveButton = true,
}: OpportunityCardProps) {
  const daysLeft = getDaysUntilDeadline(opportunity.deadline);
  const isClosingSoon = daysLeft > 0 && daysLeft <= 7;
  const isExpired = daysLeft <= 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <OpportunityTypeBadge type={opportunity.type} />
            <VerificationBadge
              verified={opportunity.organizationVerified && opportunity.status === 'VERIFIED'}
              status={opportunity.status}
            />
          </div>
          {showSaveButton && onToggleSave && (
            <button
               type="button"
              disabled={isSaving}
               onClick={() => onToggleSave(opportunity.id)}
                 aria-label={
                 isSaving
                   ? 'Updating saved status'
                    : isSaved
                    ? 'Remove from saved opportunities'
                    : 'Save opportunity'
                  }
                     aria-pressed={isSaved}
                     className={`rounded-lg p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                       isSaved
                        ? 'bg-teal-50 text-teal-700'
                        : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                       >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? 'fill-teal-700' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-900 line-clamp-2">
          <Link
            to={`/opportunities/${opportunity.id}`}
            className="hover:text-teal-700 focus-visible:outline-none focus-visible:underline"
          >
            {opportunity.title}
          </Link>
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
          <Building2 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="truncate font-medium">{opportunity.organizationName}</span>
        </div>

        <p className="mt-3 text-sm text-slate-600 line-clamp-2">
          {opportunity.description}
        </p>

        {opportunity.requiredSkills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {opportunity.requiredSkills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
            {opportunity.requiredSkills.length > 3 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                +{opportunity.requiredSkills.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {opportunity.location}
          </span>
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              isExpired
                ? 'text-rose-600'
                : isClosingSoon
                ? 'text-amber-700'
                : 'text-slate-600'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {isExpired ? 'Closed' : `Due ${formatDate(opportunity.deadline)}`}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-teal-800">
            {opportunity.stipendOrSalary || 'See listing details'}
          </span>
          <Link
            to={`/opportunities/${opportunity.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
