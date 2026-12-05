import React, { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { LoadingState } from '../../components/LoadingState';
import { Select } from '../../components/Select';
import { VerificationBadge } from '../../components/StatusBadge';
import { Textarea } from '../../components/Textarea';
import { ToastBanner } from '../../components/ToastBanner';
import { organizationService } from '../../services/organizationService';
import type { Organization } from '../../types';
import { KILIFI_LOCATIONS } from '../../utils/constants';

export function OrganizationProfilePage() {
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchOrg = useCallback(() => {
    return organizationService.getMyOrganization();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchOrg();
      setOrg(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load organization profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOrg]);

  useEffect(() => {
    let active = true;

    fetchOrg()
      .then((data) => {
        if (active) {
          setOrg(data);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load organization profile.'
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
  }, [fetchOrg]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;

    setSaving(true);
    setToast(null);

    try {
      const updated = await organizationService.updateMyOrganization(org);
      setOrg(updated);
      setToast({
        type: 'success',
        message: 'Organization profile updated.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading organization profile..." />;
  }

  if (error || !org) {
    return (
      <ErrorState
        message={error || 'Profile unavailable.'}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Organization Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your organization details accurate for PwaniPath verification.
          </p>
        </div>

        <VerificationBadge verified={org.isVerified} />
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Organization Name"
            required
            value={org.name}
            onChange={(e) => setOrg({ ...org, name: e.target.value })}
          />

          <Input
            label="Sector"
            required
            value={org.sector}
            onChange={(e) => setOrg({ ...org, sector: e.target.value })}
          />

          <Select
            label="Location"
            required
            value={org.location}
            onChange={(e) => setOrg({ ...org, location: e.target.value })}
            options={KILIFI_LOCATIONS.map((l) => ({
              value: l,
              label: l,
            }))}
          />

          <Input
            label="Registration Number"
            value={org.registrationNumber || ''}
            onChange={(e) =>
              setOrg({ ...org, registrationNumber: e.target.value })
            }
          />

          <Input
            label="Contact Email"
            type="email"
            required
            value={org.contactEmail}
            onChange={(e) =>
              setOrg({ ...org, contactEmail: e.target.value })
            }
          />

          <Input
            label="Website"
            type="url"
            value={org.website || ''}
            onChange={(e) => setOrg({ ...org, website: e.target.value })}
          />
        </div>

        <Textarea
          label="About the Organization"
          rows={4}
          value={org.description}
          onChange={(e) => setOrg({ ...org, description: e.target.value })}
        />

        <div className="flex justify-end pt-2">
          <Button type="submit" variant="primary" isLoading={saving}>
            Save Organization Profile
          </Button>
        </div>
      </form>
    </div>
  );
}