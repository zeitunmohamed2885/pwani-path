import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Compass,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { OpportunityCard } from '../components/OpportunityCard';
import { opportunityService } from '../services/opportunityService';
import type { Opportunity } from '../types';
import { OPPORTUNITY_TYPES, OPPORTUNITY_TYPE_LABELS } from '../utils/constants';

export function LandingPage() {
  const [featured, setFeatured] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    opportunityService
      .getOpportunities({ verifiedOnly: true, page: 1, limit: 3 })
      .then((res) => {
        if (active) setFeatured(res.items);
      })
      .catch(() => {
        // Non-critical on landing page
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-700/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-100 ring-1 ring-teal-500/40">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Kilifi County Youth Empowerment
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-tight">
              Discover opportunities. Build skills. Shape your future.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-teal-50/90 max-w-2xl leading-relaxed">
              PwaniPath connects young people across Kilifi County with verified
              employment, internships, apprenticeships, scholarships, and
              experienced local mentors.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/opportunities">
                <Button
                  variant="secondary"
                  size="lg"
                  className="font-semibold"
                  rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Explore Opportunities
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Create Your Profile
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-white/15 pt-8 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-extrabold text-white">8+</p>
              <p className="text-xs text-teal-100/80">Opportunity Categories</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">9</p>
              <p className="text-xs text-teal-100/80">Kilifi Sub-Counties Covered</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">100%</p>
              <p className="text-xs text-teal-100/80">Admin-Verified Listings</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">1-on-1</p>
              <p className="text-xs text-teal-100/80">Local Industry Mentorship</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Pathways built for coastal youth
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Browse verified programs tailored to your skills, location, and career goals.
            </p>
          </div>
          <Link
            to="/opportunities"
            className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
          >
            View all categories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {OPPORTUNITY_TYPES.map((type) => (
            <Link
              key={type}
              to={`/opportunities?type=${type}`}
              className="group rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-teal-300 hover:shadow-sm"
            >
              <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-700">
                {OPPORTUNITY_TYPE_LABELS[type]}
              </p>
              <p className="mt-1 text-xs text-slate-500">Explore verified listings</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Verified Opportunities */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Featured Verified Opportunities
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Recently reviewed and approved by the PwaniPath verification team.
              </p>
            </div>
            <Link to="/opportunities">
              <Button variant="outline" size="sm">
                Browse Directory
              </Button>
            </Link>
          </div>

          <div className="mt-6">
            {loading ? (
              <LoadingState variant="cards" count={3} />
            ) : (
              <div className="grid gap-5 md:grid-cols-3">
                {featured.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    showSaveButton={false}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust & Roles Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900">
            One platform. Four connected communities.
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every opportunity on PwaniPath goes through a structured review workflow
            to protect young applicants from unverified or fraudulent listings.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">For Youth</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Build a skills profile, apply directly, track application statuses,
              and connect with mentors.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">For Organizations</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Publish verified jobs, internships, and trainings and manage youth
              applications in one place.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">For Mentors</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Guide emerging talent across Kilifi with structured mentorship
              requests and career advice.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">Verified Trust</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Administrators vet organizations and listings before they are marked
              Verified on the directory.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-teal-900 px-6 py-8 text-white sm:px-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold">Ready to take your next step in Kilifi?</h3>
            <p className="mt-1 text-sm text-teal-100">
              Create your free account as a youth applicant, partner organization, or mentor.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register">
              <Button variant="secondary" size="md">
                Get Started Free
              </Button>
            </Link>
            <Link to="/about">
              <Button
                variant="outline"
                size="md"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                Learn How It Works
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
