import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-extrabold text-slate-900">
                Pwani<span className="text-teal-700">Path</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-slate-600 max-w-xs">
              Connecting young people across Kilifi County with verified employment,
              internships, skills training, scholarships, and mentorship.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/opportunities" className="hover:text-teal-700">
                  Opportunity Directory
                </Link>
              </li>
              <li>
                <Link to="/mentors" className="hover:text-teal-700">
                  Find a Mentor
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-700">
                  About PwaniPath
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Kilifi County Coverage
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              Kilifi Town, Malindi, Watamu, Mtwapa, Mariakani, Ganze, Kaloleni,
              Rabai &amp; Magarini.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} PwaniPath Kilifi County. All rights reserved.</p>
          <p>Youth Opportunity &amp; Empowerment Platform</p>
        </div>
      </div>
    </footer>
  );
}
