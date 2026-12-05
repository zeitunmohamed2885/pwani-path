
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, Plus, Briefcase } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { OpportunityTypeBadge, StatusBadge } from '../../components/StatusBadge';
import { organizationService } from '../../services/organizationService';
import type { Opportunity } from '../../types';
import { formatDate } from '../../utils/formatters';

export function OrganizationOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOpportunities = useCallback(
    () => organizationService.getOrganizationOpportunities(),
    []
  );

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchOpportunities();
      setOpportunities(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your opportunities.'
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
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your opportunities.'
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
  }, [fetchOpportunities]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, and track the verification status of your listings.
          </p>
        </div>
        <Link to="/organization/opportunities/new">
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Create Opportunity
          </Button>
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading organization opportunities..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : opportunities.length === 0 ? (
        <EmptyState
          title="No opportunities posted yet"
          description="Create your first job, internship, training, or scholarship listing for Kilifi youth."
          icon={<Briefcase className="h-6 w-6" aria-hidden="true" />}
          action={
            <Link to="/organization/opportunities/new">
              <Button variant="primary">Create Opportunity</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {opportunities.map((opp) => (
            <article
              key={opp.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <OpportunityTypeBadge type={opp.type} />
                  <StatusBadge status={opp.status} />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {opp.title}
                </h2>
                <p className="text-xs text-slate-600">
                  {opp.location} &bull; Deadline: {formatDate(opp.deadline)} &bull;{' '}
                  {opp.applicantsCount} applicants
                </p>
                {opp.rejectionReason && (
                  <p className="text-xs font-medium text-rose-700 bg-rose-50 px-2.5 py-1 rounded">
                    Admin note: {opp.rejectionReason}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link to={`/opportunities/${opp.id}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                  >
                    Preview
                  </Button>
                </Link>
                <Link to={`/organization/opportunities/${opp.id}/edit`}>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Edit className="h-4 w-4" aria-hidden="true" />}
                  >
                    Edit
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
