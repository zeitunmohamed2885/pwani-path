
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { StatusBadge } from '../../components/StatusBadge';
import { ToastBanner } from '../../components/ToastBanner';
import { useAuth } from '../../features/auth/useAuth';
import { mentorshipService } from '../../services/mentorshipService';
import type { MentorshipRequest } from '../../types';
import { formatDate } from '../../utils/formatters';

export function MentorshipPage() {
  const { user } = useAuth();
  const isMentor = user?.role === 'MENTOR';

  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchRequests = useCallback(
    () => mentorshipService.getMentorshipRequests(),
    []
  );

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchRequests();
      setRequests(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load mentorship requests.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchRequests]);

  useEffect(() => {
    let active = true;

    fetchRequests()
      .then((items) => {
        if (active) {
          setRequests(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load mentorship requests.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchRequests]);

  const handleRespond = async (
    requestId: string,
    status: 'ACCEPTED' | 'REJECTED' | 'COMPLETED'
  ) => {
    try {
      const defaultMsg =
        status === 'ACCEPTED'
          ? 'Looking forward to working with you!'
          : status === 'COMPLETED'
            ? 'Mentorship cycle marked complete.'
            : 'Thank you for reaching out; my capacity is currently full.';

      const updated = await mentorshipService.respondToRequest(
        requestId,
        status,
        defaultMsg
      );

      setRequests((prev) =>
        prev.map((request) => (request.id === requestId ? updated : request))
      );

      setToast({
        type: 'success',
        message: `Mentorship request ${status.toLowerCase()}.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to update request.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isMentor ? 'Mentorship Dashboard' : 'My Mentorship'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isMentor
              ? 'Review incoming mentorship requests and manage active mentees.'
              : 'Track your mentorship requests and active mentor connections.'}
          </p>
        </div>

        {!isMentor && (
          <Link to="/mentors">
            <Button variant="primary" size="sm">
              Browse Mentors
            </Button>
          </Link>
        )}
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {loading ? (
        <LoadingState message="Loading mentorships..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : requests.length === 0 ? (
        <EmptyState
          title={
            isMentor
              ? 'No mentorship requests yet'
              : 'You have not requested mentorship yet'
          }
          description={
            isMentor
              ? 'When Kilifi youth request your guidance, their requests will appear here.'
              : 'Browse experienced mentors in Kilifi County and send a mentorship request.'
          }
          icon={<HeartHandshake className="h-6 w-6" aria-hidden="true" />}
          action={
            !isMentor && (
              <Link to="/mentors">
                <Button variant="primary">Find a Mentor</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <article
              key={req.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isMentor ? req.youthName : req.mentorName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {isMentor
                      ? `${req.youthLocation} • ${req.youthEmail}`
                      : req.mentorTitle}{' '}
                    &bull; Focus: {req.preferredFocusArea} &bull;{' '}
                    {formatDate(req.createdAt)}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="space-y-1.5 text-sm text-slate-700">
                <p>
                  <span className="font-semibold">Goal:</span> {req.goal}
                </p>
                <p className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                  {req.message}
                </p>
              </div>

              {req.mentorResponse && (
                <p className="rounded-lg bg-teal-50/70 px-3.5 py-2 text-xs text-teal-900 border border-teal-200">
                  <span className="font-semibold">Mentor response:</span>{' '}
                  {req.mentorResponse}
                </p>
              )}

              {isMentor && req.status === 'PENDING' && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRespond(req.id, 'ACCEPTED')}
                  >
                    Accept Request
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRespond(req.id, 'REJECTED')}
                    className="text-rose-600 hover:bg-rose-50"
                  >
                    Decline
                  </Button>
                </div>
              )}

              {isMentor && req.status === 'ACCEPTED' && (
                <div className="flex pt-2 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRespond(req.id, 'COMPLETED')}
                  >
                    Mark Completed
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
