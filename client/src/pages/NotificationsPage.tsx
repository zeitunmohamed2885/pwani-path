import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { useAuth } from '../features/auth/useAuth';
import { notificationService } from '../services/notificationService';
import type { Notification } from '../types';
import { formatRelativeTime } from '../utils/formatters';

export function NotificationsPage() {
  const { refreshUnreadCount } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(() => {
    return notificationService.getNotifications();
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const items = await fetchNotifications();
      setNotifications(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load notifications.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    let active = true;

    fetchNotifications()
      .then((items) => {
        if (active) {
          setNotifications(items);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof Error ? err.message : 'Unable to load notifications.'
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
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    await notificationService.markAsRead(id);

    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );

    await refreshUnreadCount();
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();

    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

    await refreshUnreadCount();
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Stay updated on applications, verifications, deadlines, and mentorship.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            leftIcon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
          >
            Mark all as read
          </Button>
        )}
      </div>

      {loading ? (
        <LoadingState message="Loading notifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Notifications about your applications, mentorships, and deadlines will appear here."
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
        />
      ) : (
        <ul className="space-y-3">
          {notifications.map((notif) => (
            <li
              key={notif.id}
              className={`rounded-xl border p-4 transition-colors ${
                notif.isRead
                  ? 'border-slate-200 bg-white'
                  : 'border-teal-200 bg-teal-50/40'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!notif.isRead && (
                      <span
                        className="h-2 w-2 rounded-full bg-amber-600"
                        aria-label="Unread"
                      />
                    )}

                    <h2 className="text-sm font-bold text-slate-900">
                      {notif.title}
                    </h2>

                    <span className="text-xs text-slate-500">
                      {formatRelativeTime(notif.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700">{notif.message}</p>

                  {notif.link && (
                    <Link
                      to={notif.link}
                      onClick={() =>
                        !notif.isRead && void handleMarkRead(notif.id)
                      }
                      className="inline-block pt-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                    >
                      View details &rarr;
                    </Link>
                  )}
                </div>

                {!notif.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMarkRead(notif.id)}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}