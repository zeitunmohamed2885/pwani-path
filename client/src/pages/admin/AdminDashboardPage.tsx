
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Users,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { StatusBadge } from '../../components/StatusBadge';
import { adminService } from '../../services/adminService';
import type { AdminStatistics, Opportunity } from '../../types';
import { formatDate } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [pendingOpps, setPendingOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    const [statsData, opps] = await Promise.all([
      adminService.getStatistics(),
      adminService.getAllOpportunities(),
    ]);

    return {
      statsData,
      pendingOpportunities: opps.filter(
        (opp) =>
          opp.status === 'SUBMITTED' || opp.status === 'UNDER_REVIEW'
      ),
    };
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchDashboardData();
      setStats(data.statsData);
      setPendingOpps(data.pendingOpportunities);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load admin dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;

    fetchDashboardData()
      .then((data) => {
        if (!active) return;

        setStats(data.statsData);
        setPendingOpps(data.pendingOpportunities);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load admin dashboard.'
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
    return <LoadingState message="Loading admin overview..." />;
  }

  if (error || !stats) {
    return (
      <ErrorState
        message={error || 'Unable to load statistics.'}
        onRetry={handleRetry}
      />
    );
  }

  const statCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: <Users className="h-4 w-4 text-teal-700" aria-hidden="true" />,
      to: '/admin/users',
    },
    {
      label: 'Organizations',
      value: stats.totalOrganizations,
      icon: <Building2 className="h-4 w-4 text-sky-700" aria-hidden="true" />,
      to: '/admin/organizations',
    },
    {
      label: 'Verified Opportunities',
      value: stats.verifiedOpportunities,
      icon: (
        <CheckCircle2
          className="h-4 w-4 text-emerald-600"
          aria-hidden="true"
        />
      ),
      to: '/admin/opportunities',
    },
    {
      label: 'Pending Verification',
      value: stats.pendingOpportunities,
      icon: <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />,
      to: '/admin/opportunities',
    },
    {
      label: 'Active Opportunities',
      value: stats.activeOpportunities,
      icon: <Briefcase className="h-4 w-4 text-teal-700" aria-hidden="true" />,
      to: '/admin/opportunities',
    },
    {
      label: 'Applications',
      value: stats.totalApplications,
      icon: <FileText className="h-4 w-4 text-indigo-600" aria-hidden="true" />,
      to: '/admin/applications',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Administrator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor platform health, verify organizations, and approve submitted
            opportunities.
          </p>
        </div>
        <Link to="/admin/opportunities">
          <Button variant="primary">Review Verification Queue</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300"
          >
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {card.label}
              </span>
              {card.icon}
            </div>
            <p className="mt-3 text-3xl font-extrabold text-slate-900">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Pending Opportunity Verifications
            </h2>
            <p className="text-xs text-slate-500">
              Submissions waiting for admin review before going live.
            </p>
          </div>
          <Link
            to="/admin/opportunities"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            Open Queue &rarr;
          </Link>
        </div>

        {pendingOpps.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            All submitted opportunities have been reviewed.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pendingOpps.map((opp) => (
              <li
                key={opp.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {opp.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {opp.organizationName} &bull; {opp.location} &bull; Submitted{' '}
                    {formatDate(opp.createdAt)}
                  </p>
                </div>
                <StatusBadge status={opp.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
