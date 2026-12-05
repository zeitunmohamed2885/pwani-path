import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CalendarClock,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { OpportunityCard } from '../../components/OpportunityCard';
import { ProfileCompletion } from '../../components/ProfileCompletion';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../features/auth/useAuth';
import { applicationService } from '../../services/applicationService';
import { opportunityService } from '../../services/opportunityService';
import { profileService } from '../../services/profileService';
import type {
  Application,
  Opportunity,
  Profile,
  SavedOpportunity,
} from '../../types';
import { formatDate, getDaysUntilDeadline } from '../../utils/formatters';

export function YouthDashboardPage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [recommended, setRecommended] = useState<Opportunity[]>([]);
  const [saved, setSaved] = useState<SavedOpportunity[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    const [prof, oppsRes, savedList, myApps] = await Promise.all([
      profileService.getMyProfile(),
      opportunityService.getOpportunities({
        verifiedOnly: true,
        page: 1,
        limit: 6,
      }),
      opportunityService.getSavedOpportunities(),
      applicationService.getMyApplications(),
    ]);

    const ranked = [...oppsRes.items].sort((a, b) => {
      const aScore =
        (prof.preferredOpportunityTypes.includes(a.type) ? 2 : 0) +
        a.requiredSkills.filter((s) => prof.skills.includes(s)).length;

      const bScore =
        (prof.preferredOpportunityTypes.includes(b.type) ? 2 : 0) +
        b.requiredSkills.filter((s) => prof.skills.includes(s)).length;

      return bScore - aScore;
    });

    return {
      profile: prof,
      saved: savedList,
      applications: myApps,
      recommended: ranked.slice(0, 3),
    };
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchDashboard();

      setProfile(result.profile);
      setSaved(result.saved);
      setApplications(result.applications);
      setRecommended(result.recommended);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard]);

  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then((result) => {
        if (!active) return;

        setProfile(result.profile);
        setSaved(result.saved);
        setApplications(result.applications);
        setRecommended(result.recommended);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Unable to load your dashboard.'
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
  }, [fetchDashboard]);

  if (loading) {
    return <LoadingState message="Loading your dashboard..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={handleRetry} />;
  }

  const upcomingDeadlines = saved
    .map((s) => s.opportunity)
    .filter((o) => getDaysUntilDeadline(o.deadline) > 0)
    .sort(
      (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    )
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome back, {user?.fullName?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your applications, saved opportunities, and personalized matches in
            Kilifi County.
          </p>
        </div>

        <Link to="/opportunities">
          <Button
            variant="primary"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Explore Opportunities
          </Button>
        </Link>
      </div>

      {/* Top Grid: Profile Completion & Quick Stats */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProfileCompletion percentage={profile?.completionPercentage ?? 0} />
        </div>

        <div className="lg:col-span-2 grid gap-4 sm:grid-cols-3">
          <Link
            to="/applications"
            className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-300 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Applications
              </span>
              <FileCheck2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {applications.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {applications.filter((a) => a.status === 'SHORTLISTED').length}{' '}
              shortlisted
            </p>
          </Link>

          <Link
            to="/saved"
            className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-300 transition-colors"
          >
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Saved
              </span>
              <Bookmark className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {saved.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Bookmarked listings</p>
          </Link>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Upcoming Deadlines
              </span>
              <CalendarClock className="h-4 w-4 text-sky-700" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-slate-900">
              {upcomingDeadlines.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">From your saved list</p>
          </div>
        </div>
      </div>

      {/* Recommended Opportunities */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">
              Recommended for You
            </h2>
          </div>
          <Link
            to="/opportunities"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            See all
          </Link>
        </div>

        {recommended.length === 0 ? (
          <EmptyState
            title="No recommendations yet"
            description="Browse the directory and update your profile skills to see tailored matches."
            action={
              <Link to="/opportunities">
                <Button variant="outline">Browse Directory</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {recommended.map((opp) => (
              <OpportunityCard
                key={opp.id}
                opportunity={opp}
                showSaveButton={false}
              />
            ))}
          </div>
        )}
      </section>

      {/* Bottom Split: Recent Applications & Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recent Applications
            </h2>
            <Link
              to="/applications"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View all
            </Link>
          </div>

          {applications.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              You have not submitted any applications yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {applications.slice(0, 4).map((app) => (
                <li
                  key={app.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/opportunities/${app.opportunityId}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-teal-700"
                    >
                      {app.opportunityTitle}
                    </Link>
                    <p className="truncate text-xs text-slate-500">
                      {app.organizationName} &bull; Applied{' '}
                      {formatDate(app.submittedAt)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Saved &amp; Upcoming Deadlines
            </h2>
            <Link
              to="/saved"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Manage saved
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Save opportunities to track their application deadlines here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingDeadlines.map((opp) => {
                const days = getDaysUntilDeadline(opp.deadline);

                return (
                  <li
                    key={opp.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/opportunities/${opp.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-teal-700"
                      >
                        {opp.title}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {opp.organizationName} &bull; Due{' '}
                        {formatDate(opp.deadline)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        days <= 7
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {days}d left
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}