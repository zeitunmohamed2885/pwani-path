import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
      <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
        404 — Page Not Found
      </p>
      <h1 className="text-3xl font-extrabold text-slate-900">
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm text-slate-600">
        The link may be outdated or the page may have moved.
      </p>
      <div className="pt-2">
        <Link to="/">
          <Button variant="primary">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
