import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { VerificationBadge } from '../../components/StatusBadge';
import { ToastBanner } from '../../components/ToastBanner';
import { adminService } from '../../services/adminService';
import type { Organization } from '../../types';

export function AdminOrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchOrganizations = useCallback(() => {
    return adminService.getOrganizations();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchOrganizations();
      setOrganizations(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load organizations.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOrganizations]);

  useEffect(() => {
    let active = true;

    fetchOrganizations()
      .then((items) => {
        if (active) {
          setOrganizations(items);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Unable to load organizations.'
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
  }, [fetchOrganizations]);

  const handleToggleVerify = async (id: string) => {
    try {
      const updated = await adminService.toggleOrganizationVerification(id);

      setOrganizations((prev) =>
        prev.map((o) => (o.id === id ? updated : o))
      );

      setToast({
        type: 'success',
        message: `${updated.name} is now ${
          updated.isVerified ? 'verified' : 'unverified'
        }.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'Action failed.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Organizations
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Verify partner organizations operating across Kilifi County.
        </p>
      </div>

      {toast && (
        <ToastBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {loading ? (
        <LoadingState message="Loading organizations..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : (
        <div className="space-y-4">
          {organizations.map((org) => (
            <article
              key={org.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    {org.name}
                  </h2>
                  <VerificationBadge verified={org.isVerified} />
                </div>

                <p className="text-xs text-slate-600">
                  {org.sector} &bull; {org.location} &bull; {org.contactEmail}
                </p>

                <p className="text-sm text-slate-600">{org.description}</p>
              </div>

              <Button
                variant={org.isVerified ? 'outline' : 'primary'}
                size="sm"
                onClick={() => handleToggleVerify(org.id)}
              >
                {org.isVerified ? 'Revoke Verification' : 'Verify Organization'}
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}