
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Users } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { mentorshipService } from '../../services/mentorshipService';
import type { Mentor } from '../../types';

export function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMentors = useCallback(() => {
    return mentorshipService.getMentors(search);
  }, [search]);

  useEffect(() => {
    let active = true;

    fetchMentors()
      .then((items) => {
        if (active) {
          setMentors(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load mentors.'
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
  }, [fetchMentors]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setLoading(true);
      setError(null);
      setSearch(value);
    },
    []
  );

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchMentors();
      setMentors(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load mentors.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchMentors]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Mentors Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Connect with experienced professionals guiding youth across Kilifi County.
          </p>
        </div>

        <Link to="/mentorship">
          <Button variant="outline" size="sm">
            My Mentorship Requests
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Search mentors"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search by name, sector, or expertise..."
          className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
        />
      </div>

      {loading ? (
        <LoadingState variant="cards" count={3} message="Loading mentors..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : mentors.length === 0 ? (
        <EmptyState
          title="No mentors match your search"
          description="Try searching with a broader keyword or clearing the search box."
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          action={
            <Button
              variant="outline"
              onClick={() => handleSearchChange('')}
            >
              Show All Mentors
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {mentors.map((mentor) => (
            <article
              key={mentor.id}
              className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {mentor.fullName}
                    </h2>
                    <p className="text-xs font-medium text-teal-800">
                      {mentor.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {mentor.organization}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      mentor.availability === 'AVAILABLE'
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        : mentor.availability === 'LIMITED'
                          ? 'border border-amber-200 bg-amber-50 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {mentor.availability}
                  </span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm text-slate-600">
                  {mentor.bio}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {mentor.expertise.map((item) => (
                    <span
                      key={item}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {mentor.location}
                </span>

                <Link
                  to={`/mentors/${mentor.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  View Profile
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
