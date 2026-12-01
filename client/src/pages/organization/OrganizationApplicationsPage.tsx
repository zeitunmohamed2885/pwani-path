import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { StatusBadge } from '../../components/StatusBadge';
import { ToastBanner } from '../../components/ToastBanner';
import { applicationService } from '../../services/applicationService';
import { organizationService } from '../../services/organizationService';
import type { Application, ApplicationStatus } from '../../types';
import { formatDate } from '../../utils/formatters';

const PERMITTED_ORG_STATUSES: Exclude<ApplicationStatus, 'WITHDRAWN'>[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'ACCEPTED',
  'REJECTED',
];

export function OrganizationApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await organizationService.getOrganizationApplications();
      setApplications(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load applications.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const handleStatusChange = async (
    appId: string,
    nextStatus: Exclude<ApplicationStatus, 'WITHDRAWN'>
  ) => {
    try {
      const updated = await applicationService.updateApplicationStatus(
        appId,
        nextStatus
      );
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      setToast({
        type: 'success',
        message: `Application updated to ${nextStatus.replace(/_/g, ' ')}.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update status.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Incoming Applications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review youth applicants and update their application status.
        </p>
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {loading ? (
        <LoadingState message="Loading applications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadApplications} />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications received yet"
          description="Once youth apply to your verified opportunities, their applications will appear here."
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <article
              key={app.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {app.applicantName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {app.applicantEmail} &bull; {app.applicantLocation || 'Kilifi County'}{' '}
                    &bull; Applied {formatDate(app.submittedAt)}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-teal-800">
                    For: {app.opportunityTitle}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 border border-slate-100">
                {app.coverNote}
              </p>

              {app.applicantSkills && app.applicantSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {app.applicantSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {app.status !== 'WITHDRAWN' && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="text-xs font-medium text-slate-500">
                    Update status:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PERMITTED_ORG_STATUSES.map((statusOption) => (
                      <Button
                        key={statusOption}
                        size="sm"
                        variant={app.status === statusOption ? 'primary' : 'outline'}
                        disabled={app.status === statusOption}
                        onClick={() => handleStatusChange(app.id, statusOption)}
                      >
                        {statusOption.replace(/_/g, ' ')}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
