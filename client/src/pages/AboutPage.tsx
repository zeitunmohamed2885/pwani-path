import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../components/Button';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <section className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 border border-teal-200">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Built for Kilifi County, Kenya
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Empowering Kilifi Youth Through Verified Opportunities
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          PwaniPath is a centralized youth opportunity and career development
          platform designed for young people across Kilifi County—from Kilifi
          Town, Malindi, Watamu, and Mtwapa to Mariakani, Ganze, Kaloleni, Rabai,
          and Magarini.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <ShieldCheck className="h-7 w-7 text-teal-700" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Verification First
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every organization and opportunity submitted to PwaniPath undergoes
            administrative review before receiving a Verified badge.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Users className="h-7 w-7 text-amber-600" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Structured Mentorship
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Youth can browse vetted local and diaspora mentors, request guidance on
            specific career goals, and track mentorship progress.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Transparent Tracking
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Applicants see real-time status updates—from Submitted and Under Review
            to Shortlisted and Accepted—with timely notifications.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Explore Verified Opportunities Today
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Find internships, jobs, scholarships, and trainings near you.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/opportunities">
            <Button variant="primary">Browse Opportunities</Button>
          </Link>
          <Link to="/register">
            <Button variant="outline">Create Account</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
