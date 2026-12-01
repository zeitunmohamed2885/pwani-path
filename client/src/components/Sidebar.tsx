import { NavLink } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { getNavItemsForRole } from '../utils/navigation';

export function Sidebar() {
  const { user, unreadNotifications } = useAuth();
  if (!user) return null;

  const items = getNavItemsForRole(user.role);

  return (
    <aside
      aria-label="Workspace sidebar"
      className="hidden lg:block w-64 shrink-0 border-r border-slate-200 bg-white"
    >
      <div className="sticky top-16 p-4 space-y-6">
        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Signed in as
          </p>
          <p className="mt-1 truncate text-sm font-bold text-slate-900">
            {user.fullName}
          </p>
          <span className="mt-1.5 inline-block rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-800">
            {user.role}
          </span>
        </div>

        <nav className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={`sidebar-${item.label}-${item.to}`}
              to={item.to}
              end={
                item.to === '/dashboard' ||
                item.to === '/organization' ||
                item.to === '/admin'
              }
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <span>{item.label}</span>
              {item.to === '/notifications' && unreadNotifications > 0 && (
                <span className="rounded-full bg-amber-600 px-2 py-0.5 text-xs font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
