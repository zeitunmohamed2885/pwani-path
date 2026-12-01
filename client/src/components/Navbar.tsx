import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Compass, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { getNavItemsForRole, getRoleHomeRoute } from '../utils/navigation';
import { Button } from './Button';

export function Navbar() {
  const { user, isAuthenticated, unreadNotifications, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = getNavItemsForRole(user?.role);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            to={user ? getRoleHomeRoute(user.role) : '/'}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-2xs">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                Pwani<span className="text-teal-700">Path</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Kilifi Youth Platform
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={`${item.label}-${item.to}`}
              to={item.to}
              end={item.to === '/' || item.to === '/dashboard' || item.to === '/organization' || item.to === '/admin'}
              className={({ isActive }) =>
                `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
              {item.to === '/notifications' && unreadNotifications > 0 && (
                <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1.5 text-[11px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/notifications"
                aria-label={`Notifications (${unreadNotifications} unread)`}
                className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unreadNotifications > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1.5">
                <span className="text-xs font-semibold text-slate-700 max-w-36 truncate">
                  {user.fullName}
                </span>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-800">
                  {user.role}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          {isAuthenticated && (
            <Link
              to="/notifications"
              aria-label={`Notifications (${unreadNotifications} unread)`}
              className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={`mobile-${item.label}-${item.to}`}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                end={item.to === '/' || item.to === '/dashboard' || item.to === '/organization' || item.to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-700 hover:bg-slate-100'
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

          <div className="mt-4 border-t border-slate-200 pt-4">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-3">
                  <span className="text-sm font-semibold text-slate-800">
                    {user.fullName}
                  </span>
                  <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold uppercase text-teal-800">
                    {user.role}
                  </span>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleLogout}
                  leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
