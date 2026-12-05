import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Plus,
  Users,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { StatusBadge, VerificationBadge } from '../../components/StatusBadge';
import { organizationService } from '../../services/organizationService';
import type { Application, Opportunity, Organization } from '../../types';
import { formatDate } from '../../utils/formatters';

export function OrganizationDashboardPage() {
  const [org, setOrg] = useState<Organization | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(() => {
    return Promise.all([
      organizationService.getMyOrganization(),
      organizationService.getOrganizationOpportunities(),
      organizationService.getOrganizationApplications(),
    ]);
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [orgData, oppList, appList] = await fetchDashboardData();
      setOrg(orgData);
      setOpportunities(oppList);
      setApplications(appList);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load organization dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;

    fetchDashboardData()
      .then(([orgData, oppList, appList]) => {
        if (!active) return;

        setOrg(orgData);
        setOpportunities(oppList);
        setApplications(appList);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load organization dashboard.'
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
  }, [fetchDashboardData]);

  if (loading) {
    return <LoadingState message="Loading organization workspace..." />;
  }

  if (error || !org) {
    return (
      <ErrorState
        message={error || 'Unable to load organization details.'}
        onRetry={handleRetry}
      />
    );
  }

  const verifiedCount = opportunities.filter(
    (o) => o.status === 'VERIFIED'
  ).length;

  const pendingCount = opportunities.filter(
    (o) => o.status === 'SUBMITTED' || o.status === 'UNDER_REVIEW'
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {org.name}
            </h1>
            <VerificationBadge verified={org.isVerified} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {org.sector} &bull; {org.location}
          </p>
        </div>

        <Link to="/organization/opportunities/new">
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Post New Opportunity
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">
              Total Listings
            </span>
            <Briefcase className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {opportunities.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">
              Verified Live
            </span>
            <CheckCircle2
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {verifiedCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">
              Pending Review
            </span>
            <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">
              Applications
            </span>
            <Users className="h-4 w-4 text-sky-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {applications.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recent Opportunities
            </h2>
            <Link
              to="/organization/opportunities"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Manage all
            </Link>
          </div>

          <ul className="divide-y divide-slate-100">
            {opportunities.slice(0, 4).map((opp) => (
              <li
                key={opp.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <Link
                    to={`/organization/opportunities/${opp.id}/edit`}
                    className="block truncate text-sm font-semibold text-slate-900 hover:text-teal-700"
                  >
                    {opp.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {opp.applicantsCount} applicants &bull; Due{' '}
                    {formatDate(opp.deadline)}
                  </p>
                </div>
                <StatusBadge status={opp.status} />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Latest Applications
            </h2>
            <Link
              to="/organization/applications"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Review all
            </Link>
          </div>

          {applications.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No applications received yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {applications.slice(0, 4).map((app) => (
                <li
                  key={app.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {app.applicantName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {app.opportunityTitle}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}