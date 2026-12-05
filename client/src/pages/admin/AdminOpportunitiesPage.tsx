import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, CheckCircle2, Eye, XCircle } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { Modal } from '../../components/Modal';
import { OpportunityTypeBadge, StatusBadge } from '../../components/StatusBadge';
import { Textarea } from '../../components/Textarea';
import { ToastBanner } from '../../components/ToastBanner';
import { adminService } from '../../services/adminService';
import type { Opportunity } from '../../types';
import { formatDate } from '../../utils/formatters';

type FilterTab = 'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'ARCHIVED';

export function AdminOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [tab, setTab] = useState<FilterTab>('PENDING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [rejectTarget, setRejectTarget] = useState<Opportunity | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const fetchOpportunities = useCallback(() => {
    return adminService.getAllOpportunities();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchOpportunities();
      setOpportunities(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load opportunities.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOpportunities]);

  useEffect(() => {
    let active = true;

    fetchOpportunities()
      .then((items) => {
        if (active) {
          setOpportunities(items);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Unable to load opportunities.'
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
  }, [fetchOpportunities]);

  const handleVerify = async (id: string) => {
    try {
      const updated = await adminService.verifyOpportunity(id);
      setOpportunities((prev) => prev.map((o) => (o.id === id ? updated : o)));
      setToast({
        type: 'success',
        message: `"${updated.title}" has been verified and published.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to verify.',
      });
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectTarget) return;

    if (!rejectReason.trim()) {
      setRejectError('Please provide a reason for rejection.');
      return;
    }

    try {
      const updated = await adminService.rejectOpportunity(
        rejectTarget.id,
        rejectReason.trim()
      );

      setOpportunities((prev) =>
        prev.map((o) => (o.id === rejectTarget.id ? updated : o))
      );
      setRejectTarget(null);
      setRejectReason('');
      setRejectError('');
      setToast({
        type: 'success',
        message: `"${updated.title}" has been rejected.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to reject.',
      });
    }
  };

  const handleArchive = async (id: string) => {
    try {
      const updated = await adminService.archiveOpportunity(id);
      setOpportunities((prev) => prev.map((o) => (o.id === id ? updated : o)));
      setToast({
        type: 'success',
        message: `"${updated.title}" has been archived.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to archive.',
      });
    }
  };

  const filtered = opportunities.filter((o) => {
    if (tab === 'PENDING') {
      return o.status === 'SUBMITTED' || o.status === 'UNDER_REVIEW';
    }
    if (tab === 'VERIFIED') return o.status === 'VERIFIED';
    if (tab === 'REJECTED') return o.status === 'REJECTED';
    if (tab === 'ARCHIVED') return o.status === 'ARCHIVED';
    return true;
  });

  const pendingCount = opportunities.filter(
    (o) => o.status === 'SUBMITTED' || o.status === 'UNDER_REVIEW'
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Opportunity Verification &amp; Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review submitted listings, verify legitimate opportunities, reject
          incomplete submissions, or archive expired listings.
        </p>
      </div>

      <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs sm:text-sm text-teal-900 flex flex-wrap items-center gap-2">
        <span className="font-bold">Verification Workflow:</span>
        <span className="rounded bg-white px-2 py-0.5 font-medium border border-teal-200">
          1. Submitted / Under Review
        </span>
        <span>&rarr;</span>
        <span className="rounded bg-white px-2 py-0.5 font-medium border border-teal-200">
          2. Admin Inspects Details
        </span>
        <span>&rarr;</span>
        <span className="rounded bg-emerald-100 text-emerald-900 px-2 py-0.5 font-semibold">
          3. Verify (Public)
        </span>
        <span>or</span>
        <span className="rounded bg-rose-100 text-rose-900 px-2 py-0.5 font-semibold">
          Reject with Reason
        </span>
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { key: 'PENDING', label: `Pending Review (${pendingCount})` },
            { key: 'ALL', label: `All (${opportunities.length})` },
            { key: 'VERIFIED', label: 'Verified' },
            { key: 'REJECTED', label: 'Rejected' },
            { key: 'ARCHIVED', label: 'Archived' },
          ] as { key: FilterTab; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading opportunities..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No opportunities in this queue"
          description="Switch tabs above to inspect other opportunity statuses."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((opp) => (
            <article
              key={opp.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <OpportunityTypeBadge type={opp.type} />
                    <StatusBadge status={opp.status} />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    {opp.title}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {opp.organizationName} &bull; {opp.location} &bull; Deadline:{' '}
                    {formatDate(opp.deadline)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link to={`/opportunities/${opp.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                    >
                      Details
                    </Button>
                  </Link>

                  {opp.status !== 'VERIFIED' && opp.status !== 'ARCHIVED' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleVerify(opp.id)}
                      leftIcon={
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      }
                    >
                      Verify
                    </Button>
                  )}

                  {opp.status !== 'REJECTED' && opp.status !== 'ARCHIVED' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setRejectTarget(opp)}
                      leftIcon={<XCircle className="h-4 w-4" aria-hidden="true" />}
                    >
                      Reject
                    </Button>
                  )}

                  {opp.status !== 'ARCHIVED' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleArchive(opp.id)}
                      leftIcon={<Archive className="h-4 w-4" aria-hidden="true" />}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-600 line-clamp-2">
                {opp.description}
              </p>

              {opp.rejectionReason && (
                <p className="rounded bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-800">
                  Rejection reason: {opp.rejectionReason}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => {
          setRejectTarget(null);
          setRejectError('');
        }}
        title="Reject Opportunity"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Provide a clear reason for rejecting{' '}
            <span className="font-semibold text-slate-900">
              {rejectTarget?.title}
            </span>
            . This helps the organization correct and resubmit.
          </p>

          <Textarea
            label="Rejection Reason"
            required
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            error={rejectError}
            placeholder="e.g. Missing official organization contact details or unclear eligibility criteria."
          />

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRejectSubmit}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}