import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ToastBanner } from '../components/ToastBanner';
import { useAuth } from '../features/auth/useAuth';
import { USE_MOCK_API } from '../services/api';
import { isValidEmail } from '../utils/formatters';
import { getRoleHomeRoute } from '../utils/navigation';

const DEV_DEMO_ACCOUNTS = [
  { label: 'Youth (Amina)', email: 'amina.charo@pwanipath.ke' },
  { label: 'Organization', email: 'hr@kilifiblue.org' },
  { label: 'Mentor', email: 'dr.mwangi@pwanipath.ke' },
  { label: 'Admin', email: 'admin@pwanipath.ke' },
];

type LoginLocationState = {
  from?: string;
  registrationSuccess?: boolean;
  email?: string;
};

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as LoginLocationState | null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    try {
      const user = await login({
        email: email.trim(),
        password,
      });

      const redirectTo =
        locationState?.from || getRoleHomeRoute(user.role);

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Sign in to PwaniPath
          </h1>

          <p className="mt-1.5 text-sm text-slate-600">
            Access your dashboard, applications, and mentorships.
          </p>
        </div>

        {locationState?.registrationSuccess && (
          <div className="mt-5">
            <ToastBanner
              type="success"
              message={
                locationState.email
                  ? `Account created successfully. You can now sign in with ${locationState.email}.`
                  : 'Account created successfully. You can now sign in.'
              }
            />
          </div>
        )}

        {serverError && (
          <div className="mt-5">
            <ToastBanner
              type="error"
              message={serverError}
              onDismiss={() => setServerError(null)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            showPasswordToggle
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            placeholder="Enter your password"
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full"
          >
            Sign In
          </Button>
        </form>

        {USE_MOCK_API && (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Development Mock Mode — Quick Fill
            </p>

            <p className="mt-1 text-xs text-slate-600">
              Select a sample account (enter any 6+ character password) to test
              role views:
            </p>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {DEV_DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword('DemoPass123');
                    setFieldErrors({});
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 hover:border-teal-400 hover:text-teal-800"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Create your account
          </Link>
        </p>
      </div>
    </div>
  );
}