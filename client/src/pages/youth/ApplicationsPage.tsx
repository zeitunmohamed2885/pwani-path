import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { ApplicationStatus } from '../../components/ApplicationStatus';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { ToastBanner } from '../../components/ToastBanner';
import { applicationService } from '../../services/applicationService';
import type { Application } from '../../types';
import { formatDate } from '../../utils/formatters';

export function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchApplications = useCallback(() => {
    return applicationService.getMyApplications();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchApplications();
      setApplications(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your applications.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchApplications]);

  useEffect(() => {
    let active = true;

    fetchApplications()
      .then((items) => {
        if (active) {
          setApplications(items);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your applications.'
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchApplications]);

  const handleWithdraw = async (id: string) => {
    try {
      const updated = await applicationService.withdrawApplication(id);

      setApplications((prev) =>
        prev.map((a) => (a.id === id ? updated : a))
      );

      setToast({ type: 'success', message: 'Application withdrawn.' });
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Could not withdraw application.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Applications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track the progress of every opportunity you have applied for on
          PwaniPath.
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
        <ErrorState message={error} onRetry={handleRetry} />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Browse verified opportunities across Kilifi County and submit your first application."
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link to="/opportunities">
              <Button variant="primary">Browse Opportunities</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const canWithdraw =
              app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW';

            return (
              <article
                key={app.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <Link
                      to={`/opportunities/${app.opportunityId}`}
                      className="text-base font-bold text-slate-900 hover:text-teal-700"
                    >
                      {app.opportunityTitle}
                    </Link>
                    <p className="text-sm text-slate-600">
                      {app.organizationName} &bull; Applied on{' '}
                      {formatDate(app.submittedAt)}
                    </p>
                  </div>
                  <ApplicationStatus status={app.status} />
                </div>

                {app.reviewerNotes && (
                  <p className="rounded-lg bg-slate-50 px-3.5 py-2 text-xs text-slate-700 border border-slate-200/80">
                    <span className="font-semibold">Reviewer note:</span>{' '}
                    {app.reviewerNotes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <Link
                    to={`/opportunities/${app.opportunityId}`}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    View Opportunity Details
                  </Link>

                  {canWithdraw && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleWithdraw(app.id)}
                      className="border border-rose-300 bg-rose-50 text-rose-700 hover:border-rose-400 hover:bg-rose-100 hover:text-rose-800 rounded-lg px-4"
                    >
                      Withdraw Application
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}