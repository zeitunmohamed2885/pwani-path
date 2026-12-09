import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import {
  OpportunityTypeBadge,
  VerificationBadge,
} from '../../components/StatusBadge';
import { ToastBanner } from '../../components/ToastBanner';
import { opportunityService } from '../../services/opportunityService';
import type { SavedOpportunity } from '../../types';
import { formatDate } from '../../utils/formatters';

export function SavedOpportunitiesPage() {
  const [saved, setSaved] = useState<SavedOpportunity[]>([]);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchSaved = useCallback(() => {
    return opportunityService.getSavedOpportunities();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchSaved();
      setSaved(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load saved opportunities.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchSaved]);

  useEffect(() => {
    let active = true;

    fetchSaved()
      .then((items) => {
        if (active) {
          setSaved(items);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load saved opportunities.'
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
  }, [fetchSaved]);

  const handleRemove = async (opportunityId: string) => {
    if (removingIds.has(opportunityId)) return;

    setRemovingIds((prev) => new Set(prev).add(opportunityId));

    try {
      await opportunityService.removeSavedOpportunity(opportunityId);

      setSaved((prev) =>
        prev.filter((s) => s.opportunityId !== opportunityId)
      );

      setToast({
        type: 'success',
        message: 'Removed from saved opportunities.',
      });
       } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to remove item.',
      });
    } finally {
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(opportunityId);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Saved Opportunities
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review bookmarked opportunities and apply before their deadlines.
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
        <LoadingState message="Loading saved opportunities..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : saved.length === 0 ? (
        <EmptyState
          title="No saved opportunities yet"
          description="Bookmark opportunities from the directory to compare them and track their deadlines."
          icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link to="/opportunities">
              <Button variant="primary">Explore Opportunities</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {saved.map(({ id, opportunity }) => (
            <article
              key={id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <OpportunityTypeBadge type={opportunity.type} />
                  <VerificationBadge
                    verified={
                      opportunity.organizationVerified &&
                      opportunity.status === 'VERIFIED'
                    }
                    status={opportunity.status}
                  />
                </div>

                <h2 className="text-base font-bold text-slate-900">
                  <Link
                    to={`/opportunities/${opportunity.id}`}
                    className="hover:text-teal-700"
                  >
                    {opportunity.title}
                  </Link>
                </h2>

                <p className="text-sm text-slate-600">
                  {opportunity.organizationName} &bull; {opportunity.location}{' '}
                  &bull; Deadline: {formatDate(opportunity.deadline)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link to={`/opportunities/${opportunity.id}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    rightIcon={
                      <ArrowRight
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    }
                  >
                    Open
                  </Button>
                </Link>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={removingIds.has(opportunity.id)}
                  onClick={() => handleRemove(opportunity.id)}
                  aria-label={`Remove ${opportunity.title} from saved`}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  leftIcon={
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  }
                >
                  {removingIds.has(opportunity.id) ? 'Removing...' : 'Remove'}
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}