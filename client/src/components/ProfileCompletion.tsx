import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface ProfileCompletionProps {
  percentage: number;
  showEditLink?: boolean;
}

export function ProfileCompletion({
  percentage,
  showEditLink = true,
}: ProfileCompletionProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const isComplete = clamped >= 100;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Profile Completion</h3>
          <p className="text-xs text-slate-500">
            {isComplete
              ? 'Your profile is ready for verified opportunities.'
              : 'Complete your skills, education, and career interests to improve matching.'}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 text-sm font-bold ${
            isComplete ? 'text-emerald-700' : 'text-teal-700'
          }`}
        >
          {isComplete && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
          {clamped}%
        </span>
      </div>

      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completion percentage"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isComplete ? 'bg-emerald-600' : 'bg-teal-600'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {showEditLink && !isComplete && (
        <Link
          to="/profile"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          Complete your profile
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
