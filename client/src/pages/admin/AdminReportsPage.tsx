import { useCallback, useEffect, useState } from 'react';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { adminService } from '../../services/adminService';
import type { AdminStatistics, Opportunity, OpportunityType } from '../../types';
import { OPPORTUNITY_TYPES, OPPORTUNITY_TYPE_LABELS } from '../../utils/constants';

export function AdminReportsPage() {
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, opps] = await Promise.all([
        adminService.getStatistics(),
        adminService.getAllOpportunities(),
      ]);
      setStats(s);
      setOpportunities(opps);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  if (loading) return <LoadingState message="Generating reports..." />;
  if (error || !stats) {
    return <ErrorState message={error || 'Reports unavailable.'} onRetry={loadReports} />;
  }

  const byCategory = OPPORTUNITY_TYPES.map((type: OpportunityType) => ({
    type,
    label: OPPORTUNITY_TYPE_LABELS[type],
    count: opportunities.filter((o) => o.type === type).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Platform Reports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Summary metrics across Kilifi County youth engagement and opportunity
          categories.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Youth Accounts
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats.totalYouth}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Active Mentors
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats.totalMentors}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Accepted Applications
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats.acceptedApplications}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Opportunities by Category
        </h2>
        <div className="space-y-3">
          {byCategory.map((row) => {
            const pct =
              opportunities.length > 0
                ? Math.round((row.count / opportunities.length) * 100)
                : 0;
            return (
              <div key={row.type} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-semibold text-slate-900">
                    {row.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
