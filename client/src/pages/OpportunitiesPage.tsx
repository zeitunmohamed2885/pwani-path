
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { OpportunityCard } from '../components/OpportunityCard';
import {
  OpportunityFilters,
  type OpportunityFilterState,
} from '../components/OpportunityFilters';
import { Pagination } from '../components/Pagination';
import { ToastBanner } from '../components/ToastBanner';
import { useAuth } from '../features/auth/useAuth';
import { opportunityService } from '../services/opportunityService';
import type { Opportunity, OpportunityType } from '../types';

export function OpportunitiesPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialType = (searchParams.get('type') as OpportunityType) || '';

  const [filters, setFilters] = useState<OpportunityFilterState>({
    search: '',
    type: initialType,
    location: '',
    verifiedOnly: true,
  });

  const [page, setPage] = useState(1);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const handleToggleSave = async (opportunityId: string) => {
  if (!isAuthenticated) {
    navigate('/login', { state: { from: '/opportunities' } });
    return;
  }

  if (savingIds.has(opportunityId)) return;

  setSavingIds((prev) => new Set(prev).add(opportunityId));

  try {
    if (savedIds.has(opportunityId)) {
      await opportunityService.removeSavedOpportunity(opportunityId);

      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(opportunityId);
        return next;
      });

      setToast({
        type: 'success',
        message: 'Removed from saved opportunities.',
      });
    } else {
      await opportunityService.saveOpportunity(opportunityId);

      setSavedIds((prev) => new Set(prev).add(opportunityId));

      setToast({
        type: 'success',
        message: 'Opportunity saved to your list.',
      });
    }
  } catch (err) {
    setToast({
      type: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Unable to update saved list.',
    });
  } finally {
    setSavingIds((prev) => {
      const next = new Set(prev);
      next.delete(opportunityId);
      return next;
    });
  }
};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchOpportunities = useCallback(async () => {
    return opportunityService.getOpportunities({
      search: filters.search,
      type: filters.type,
      location: filters.location,
      verifiedOnly: filters.verifiedOnly,
      page,
      limit: 6,
    });
  }, [filters, page]);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetchOpportunities();
      setOpportunities(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load opportunities.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOpportunities]);

  useEffect(() => {
    let active = true;

    fetchOpportunities()
      .then((res) => {
        if (!active) return;

        setOpportunities(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Failed to load opportunities.'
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

  useEffect(() => {
  let active = true;

  setSavedIds(new Set());

  if (!isAuthenticated || user?.role !== 'YOUTH') {
    return () => {
      active = false;
    };
  }

  opportunityService
    .getSavedOpportunities()
    .then((saved) => {
      if (active) {
        setSavedIds(new Set(saved.map((item) => item.opportunityId)));
      }
    })
    .catch((err: unknown) => {
  if (!active) return;

  setSavedIds(new Set());
  setToast({
    type: 'error',
    message:
      err instanceof Error
        ? `Could not load saved opportunities: ${err.message}`
        : 'Could not load saved opportunities. Your bookmark status may be incomplete.',
  });
});

  return () => {
    active = false;
  };
}, [isAuthenticated, user?.id, user?.role]);

  const handleFilterChange = (next: OpportunityFilterState) => {
    setLoading(true);
    setError(null);
    setFilters(next);
    setPage(1);
  };

  const handleReset = () => {
    setLoading(true);
    setError(null);
    setFilters({
      search: '',
      type: '',
      location: '',
      verifiedOnly: true,
    });
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setLoading(true);
    setError(null);
    setPage(nextPage);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Opportunity Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore jobs, internships, apprenticeships, scholarships, and
            trainings across Kilifi County.
          </p>
        </div>

        {!loading && !error && (
          <p className="text-sm font-medium text-slate-600">
            Showing{' '}
            <span className="font-bold text-slate-900">
              {opportunities.length}
            </span>{' '}
            of{' '}
            <span className="font-bold text-slate-900">{total}</span> listings
          </p>
        )}
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <OpportunityFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading ? (
        <LoadingState
          variant="cards"
          count={6}
          message="Loading opportunities..."
        />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : opportunities.length === 0 ? (
        <EmptyState
          title="No matching opportunities found"
          description="Try broadening your search keywords, changing the Kilifi location, or resetting your filters."
          action={
            <Button variant="outline" onClick={handleReset}>
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {opportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                isSaved={savedIds.has(opp.id)}
                isSaving={savingIds.has(opp.id)}
                onToggleSave={
                  !isAuthenticated || user?.role === 'YOUTH'
                    ? handleToggleSave
                    : undefined
                }
                showSaveButton={!isAuthenticated || user?.role === 'YOUTH'}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
