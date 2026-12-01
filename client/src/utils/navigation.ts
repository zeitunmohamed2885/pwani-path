import type { UserRole } from '../types';

export interface NavItem {
  label: string;
  to: string;
}

export function getRoleHomeRoute(role: UserRole): string {
  switch (role) {
    case 'YOUTH':
      return '/dashboard';
    case 'ORGANIZATION':
      return '/organization';
    case 'MENTOR':
      return '/mentorship';
    case 'ADMIN':
      return '/admin';
  }
}

export function getNavItemsForRole(role?: UserRole): NavItem[] {
  if (!role) {
    return [
      { label: 'Home', to: '/' },
      { label: 'Opportunities', to: '/opportunities' },
      { label: 'About', to: '/about' },
    ];
  }

  switch (role) {
    case 'YOUTH':
      return [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Opportunities', to: '/opportunities' },
        { label: 'Saved', to: '/saved' },
        { label: 'Applications', to: '/applications' },
        { label: 'Mentors', to: '/mentors' },
        { label: 'Notifications', to: '/notifications' },
        { label: 'Profile', to: '/profile' },
      ];
    case 'ORGANIZATION':
      return [
        { label: 'Dashboard', to: '/organization' },
        { label: 'My Opportunities', to: '/organization/opportunities' },
        { label: 'Applications', to: '/organization/applications' },
        { label: 'Organization Profile', to: '/organization/profile' },
        { label: 'Notifications', to: '/notifications' },
      ];
    case 'MENTOR':
      return [
        { label: 'Dashboard', to: '/mentorship' },
        { label: 'Mentorship Requests', to: '/mentorship' },
        { label: 'Profile', to: '/profile' },
        { label: 'Notifications', to: '/notifications' },
      ];
    case 'ADMIN':
      return [
        { label: 'Dashboard', to: '/admin' },
        { label: 'Users', to: '/admin/users' },
        { label: 'Organizations', to: '/admin/organizations' },
        { label: 'Opportunities', to: '/admin/opportunities' },
        { label: 'Applications', to: '/admin/applications' },
        { label: 'Reports', to: '/admin/reports' },
      ];
  }
}
