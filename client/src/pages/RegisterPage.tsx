import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { ToastBanner } from '../components/ToastBanner';
import { useAuth } from '../features/auth/AuthContext';
import type { UserRole } from '../types';
import { KILIFI_LOCATIONS } from '../utils/constants';
import { isValidEmail } from '../utils/formatters';
import { getRoleHomeRoute } from '../utils/navigation';

type RegistrableRole = Exclude<UserRole, 'ADMIN'>;

export function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<RegistrableRole>('YOUTH');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Kilifi Town');
  const [organizationName, setOrganizationName] = useState('');
  const [sector, setSector] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!fullName.trim()) {
      next.fullName = 'Full name is required.';
    }
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!location) {
      next.location = 'Please select your location in Kilifi County.';
    }
    if (role === 'ORGANIZATION' && !organizationName.trim()) {
      next.organizationName = 'Organization name is required.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }
    if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    try {
      const user = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        location,
        organizationName: organizationName.trim() || undefined,
        sector: sector.trim() || undefined,
      });
      navigate(getRoleHomeRoute(user.role), { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please check your details.'
      );
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Create your PwaniPath account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Join Kilifi County&apos;s verified youth opportunity network.
          </p>
        </div>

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
          <Select
            label="I am registering as"
            required
            value={role}
            onChange={(e) => setRole(e.target.value as RegistrableRole)}
            options={[
              { value: 'YOUTH', label: 'Youth (Seeking Opportunities & Mentorship)' },
              { value: 'ORGANIZATION', label: 'Organization (Posting Opportunities)' },
              { value: 'MENTOR', label: 'Mentor (Guiding Kilifi Youth)' },
            ]}
          />

          <Input
            label={role === 'ORGANIZATION' ? 'Contact Person Full Name' : 'Full Name'}
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
            placeholder="e.g. Amina Charo"
          />

          {role === 'ORGANIZATION' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Organization Name"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                error={errors.organizationName}
                placeholder="e.g. Kilifi Blue Economy Hub"
              />
              <Input
                label="Sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="e.g. Marine, Tech, Tourism"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="you@example.com"
            />
            <Select
              label="Kilifi Location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              error={errors.location}
              options={KILIFI_LOCATIONS.map((loc) => ({ value: loc, label: loc }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              helperText="Minimum 8 characters"
            />
            <Input
              label="Confirm Password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full"
          >
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
