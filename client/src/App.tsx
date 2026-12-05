import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthProvider';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AboutPage } from './pages/AboutPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOpportunitiesPage } from './pages/admin/AdminOpportunitiesPage';
import { AdminOrganizationsPage } from './pages/admin/AdminOrganizationsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { MentorDetailPage } from './pages/mentorship/MentorDetailPage';
import { MentorsPage } from './pages/mentorship/MentorsPage';
import { MentorshipPage } from './pages/mentorship/MentorshipPage';
import { OpportunityFormPage } from './pages/organization/OpportunityFormPage';
import { OrganizationApplicationsPage } from './pages/organization/OrganizationApplicationsPage';
import { OrganizationDashboardPage } from './pages/organization/OrganizationDashboardPage';
import { OrganizationOpportunitiesPage } from './pages/organization/OrganizationOpportunitiesPage';
import { OrganizationProfilePage } from './pages/organization/OrganizationProfilePage';
import { ApplicationsPage } from './pages/youth/ApplicationsPage';
import { ProfilePage } from './pages/youth/ProfilePage';
import { SavedOpportunitiesPage } from './pages/youth/SavedOpportunitiesPage';
import { YouthDashboardPage } from './pages/youth/YouthDashboardPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/mentors" element={<MentorsPage />} />
            <Route path="/mentors/:id" element={<MentorDetailPage />} />
          </Route>

          {/* Youth Routes */}
          <Route element={<ProtectedRoute allowedRoles={['YOUTH']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<YouthDashboardPage />} />
              <Route path="/saved" element={<SavedOpportunitiesPage />} />
              <Route path="/applications" element={<ApplicationsPage />} />
            </Route>
          </Route>

          {/* Youth & Mentor Shared Routes */}
          <Route element={<ProtectedRoute allowedRoles={['YOUTH', 'MENTOR']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/mentorship" element={<MentorshipPage />} />
            </Route>
          </Route>

          {/* Organization Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ORGANIZATION']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/organization" element={<OrganizationDashboardPage />} />
              <Route
                path="/organization/opportunities"
                element={<OrganizationOpportunitiesPage />}
              />
              <Route
                path="/organization/opportunities/new"
                element={<OpportunityFormPage />}
              />
              <Route
                path="/organization/opportunities/:id/edit"
                element={<OpportunityFormPage />}
              />
              <Route
                path="/organization/applications"
                element={<OrganizationApplicationsPage />}
              />
              <Route
                path="/organization/profile"
                element={<OrganizationProfilePage />}
              />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route
                path="/admin/organizations"
                element={<AdminOrganizationsPage />}
              />
              <Route
                path="/admin/opportunities"
                element={<AdminOpportunitiesPage />}
              />
              <Route
                path="/admin/applications"
                element={<AdminApplicationsPage />}
              />
              <Route path="/admin/reports" element={<AdminReportsPage />} />
            </Route>
          </Route>

          {/* Shared Authenticated Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* 404 Fallback */}
          <Route element={<PublicLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
