import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { ToastBanner } from '../components/ToastBanner';
import { useAuth } from '../features/auth/useAuth';
import type { UserRole } from '../types';
import { KILIFI_LOCATIONS } from '../utils/constants';
import { isValidEmail } from '../utils/formatters';

type RegistrableRole = Exclude<UserRole, 'ADMIN' | 'MENTOR'>;

export function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<RegistrableRole>('YOUTH');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Kilifi Town');
  const [organizationName, setOrganizationName] = useState('');
  const [sector, setSector] = useState('');
  const [organizationDescription, setOrganizationDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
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

    if (role === 'ORGANIZATION') {
      if (!organizationName.trim()) {
        next.organizationName = 'Organization name is required.';
      }

      if (!sector.trim()) {
        next.sector = 'Sector is required.';
      }

      if (!organizationDescription.trim()) {
        next.organizationDescription =
          'Organization description is required.';
      } else if (organizationDescription.trim().length < 20) {
        next.organizationDescription =
          'Organization description must be at least 20 characters.';
      }

      if (!contactEmail.trim()) {
        next.contactEmail = 'Contact email is required.';
      } else if (!isValidEmail(contactEmail)) {
        next.contactEmail = 'Please enter a valid contact email.';
      }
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
        organizationName:
          role === 'ORGANIZATION'
            ? organizationName.trim()
            : undefined,
        sector:
          role === 'ORGANIZATION'
            ? sector.trim()
            : undefined,
        organizationDescription:
          role === 'ORGANIZATION'
            ? organizationDescription.trim()
            : undefined,
        contactEmail:
          role === 'ORGANIZATION'
            ? contactEmail.trim()
            : undefined,
      });

      navigate('/login', {
        replace: true,
        state: {
          registrationSuccess: true,
          email: user.email,
        },
      });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please check your details.',
      );
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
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
            onChange={(e) =>
              setRole(e.target.value as RegistrableRole)
            }
            options={[
              {
                value: 'YOUTH',
                label: 'Youth (Seeking Opportunities & Mentorship)',
              },
              {
                value: 'ORGANIZATION',
                label: 'Organization (Posting Opportunities)',
              },
            ]}
          />

          <Input
            label={
              role === 'ORGANIZATION'
                ? 'Contact Person Full Name'
                : 'Full Name'
            }
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={errors.fullName}
            placeholder="e.g. Amina Charo"
          />

          {role === 'ORGANIZATION' && (
            <div className="space-y-4">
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
                  required
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  error={errors.sector}
                  placeholder="e.g. Marine, Tech, Tourism"
                />
              </div>

              <Input
                label="Contact Email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                error={errors.contactEmail}
                placeholder="e.g. info@organization.org"
              />

              <div>
                <label
                  htmlFor="organization-description"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Organization Description{' '}
                  <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="organization-description"
                  value={organizationDescription}
                  onChange={(e) =>
                    setOrganizationDescription(e.target.value)
                  }
                  rows={4}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  placeholder="Describe your organization, its work, and the opportunities it provides to youth."
                />

                {errors.organizationDescription && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.organizationDescription}
                  </p>
                )}
              </div>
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
              options={KILIFI_LOCATIONS.map((loc) => ({
                value: loc,
                label: loc,
              }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Password"
              type="password"
              showPasswordToggle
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
              showPasswordToggle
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
          <Link
            to="/login"
            className="font-semibold text-teal-700 hover:text-teal-800"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}