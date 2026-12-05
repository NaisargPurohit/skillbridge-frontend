import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { AppProviders } from '../app/AppProviders.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ProtectedRoute } from '../features/auth/ProtectedRoute.jsx';

// Lazy-loaded Layouts
const PublicLayout = lazy(() => import('../layouts/PublicLayout.jsx'));
const AppLayout = lazy(() => import('../layouts/AppLayout.jsx'));

// Lazy-loaded global ChatWidget (separate chunk, out of initial landing bundle)
const ChatWidget = lazy(() =>
  import('../features/chat/index.js').then((module) => ({ default: module.ChatWidget }))
);

// Lazy-loaded Pages
const LandingPage = lazy(() => import('../pages/LandingPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('../pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage.jsx'));
const TasksPage = lazy(() => import('../pages/TasksPage.jsx'));
const TaskDetailPage = lazy(() => import('../pages/TaskDetailPage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const StreakPage = lazy(() => import('../pages/StreakPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const WorkPage = lazy(() => import('../pages/WorkPage.jsx'));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx'));
const PublicProfilePage = lazy(() => import('../pages/PublicProfilePage.jsx'));
const ProfileViewsPage = lazy(() => import('../pages/ProfileViewsPage.jsx'));
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage.jsx'));
const RoadmapPage = lazy(() => import('../pages/RoadmapPage.jsx'));
const ResumeGeneratorPage = lazy(() => import('../pages/ResumeGeneratorPage.jsx'));
const SavedSearchesPage = lazy(() => import('../pages/SavedSearchesPage.jsx'));
const PremiumPage = lazy(() => import('../pages/PremiumPage.jsx'));
const WalletPage = lazy(() => import('../pages/WalletPage.jsx'));
const PassportPage = lazy(() => import('../pages/PassportPage.jsx'));
const RequesterPage = lazy(() => import('../pages/RequesterPage.jsx'));
const RequesterOrganisationPage = lazy(() => import('../pages/RequesterOrganisationPage.jsx'));
const RequesterTaskWizardPage = lazy(() => import('../pages/RequesterTaskWizardPage.jsx'));
const RequesterApplicantsPage = lazy(() => import('../pages/RequesterApplicantsPage.jsx'));
const RequesterReviewPage = lazy(() => import('../pages/RequesterReviewPage.jsx'));
const AdminPage = lazy(() => import('../pages/AdminPage.jsx'));
const AboutPage = lazy(() => import('../pages/AboutPage.jsx'));
const FaqPage = lazy(() => import('../pages/FaqPage.jsx'));
const TermsPage = lazy(() => import('../pages/TermsPage.jsx'));
const PrivacyPage = lazy(() => import('../pages/PrivacyPage.jsx'));
const AccessibilityPage = lazy(() => import('../pages/AccessibilityPage.jsx'));
const ContactPage = lazy(() => import('../pages/ContactPage.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

export function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page..."
      className="flex min-h-[50vh] flex-col items-center justify-center p-8"
    >
      <div className="w-full max-w-md space-y-4 text-center">
        <Skeleton className="mx-auto h-12 w-12 rounded-full" />
        <Skeleton className="mx-auto h-6 w-48" />
        <Skeleton className="mx-auto h-4 w-64" />
      </div>
    </div>
  );
}

function withSuspense(Component) {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Component />
    </Suspense>
  );
}

/**
 * Root app wrapper ensuring AppProviders wrap the entire application tree.
 * Renders the global ChatWidget across all pages (except landing hero).
 */
function Root() {
  return (
    <AppProviders>
      <Outlet />
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
    </AppProviders>
  );
}

export const routes = [
  {
    element: <Root />,
    children: [
      // Public Layout Routes (landing, static pages, auth, public passport)
      {
        element: withSuspense(PublicLayout),
        children: [
          {
            path: '/',
            element: withSuspense(LandingPage),
          },
          {
            path: '/login',
            element: withSuspense(LoginPage),
          },
          {
            path: '/register',
            element: withSuspense(RegisterPage),
          },
          {
            path: '/forgot-password',
            element: withSuspense(ForgotPasswordPage),
          },
          {
            path: '/reset-password',
            element: withSuspense(ResetPasswordPage),
          },
          {
            path: '/about',
            element: withSuspense(AboutPage),
          },
          {
            path: '/faq',
            element: withSuspense(FaqPage),
          },
          {
            path: '/terms',
            element: withSuspense(TermsPage),
          },
          {
            path: '/privacy',
            element: withSuspense(PrivacyPage),
          },
          {
            path: '/accessibility',
            element: withSuspense(AccessibilityPage),
          },
          {
            path: '/contact',
            element: withSuspense(ContactPage),
          },
          {
            path: '/passport/me',
            element: withSuspense(PassportPage),
          },
          {
            path: '/passport/:id',
            element: withSuspense(PassportPage),
          },
          {
            path: '/students/:id',
            element: withSuspense(PublicProfilePage),
          },
          // 404 Catch-All Route inside PublicLayout so navbar, ThemeSwitch, and footer appear
          {
            path: '*',
            element: withSuspense(NotFound),
          },
        ],
      },
      // Authenticated App Shell Routes (AppLayout with sidebar, CoinChip, bell placeholder)
      {
        element: (
          <ProtectedRoute>
            {withSuspense(AppLayout)}
          </ProtectedRoute>
        ),
        children: [
          {
            path: '/dashboard',
            element: withSuspense(DashboardPage),
          },
          {
            path: '/streak',
            element: withSuspense(StreakPage),
          },
          {
            path: '/notifications',
            element: withSuspense(NotificationsPage),
          },
          {
            path: '/tasks',
            element: withSuspense(TasksPage),
          },
          {
            path: '/tasks/:id',
            element: withSuspense(TaskDetailPage),
          },
          {
            path: '/work/:projectId',
            element: withSuspense(WorkPage),
          },
          {
            path: '/profile',
            element: withSuspense(ProfilePage),
          },
          {
            path: '/profile/views',
            element: (
              <ProtectedRoute roles={['student']}>
                {withSuspense(ProfileViewsPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/analytics',
            element: (
              <ProtectedRoute roles={['student']}>
                {withSuspense(AnalyticsPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/roadmap',
            element: (
              <ProtectedRoute roles={['student']}>
                {withSuspense(RoadmapPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/tools/resume',
            element: (
              <ProtectedRoute roles={['student']}>
                {withSuspense(ResumeGeneratorPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/tasks/saved-searches',
            element: (
              <ProtectedRoute roles={['student']}>
                {withSuspense(SavedSearchesPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/premium',
            element: withSuspense(PremiumPage),
          },
          {
            path: '/wallet',
            element: withSuspense(WalletPage),
          },
          {
            path: '/requester',
            element: (
              <ProtectedRoute roles={['requester']}>
                {withSuspense(RequesterPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/requester/organisation',
            element: (
              <ProtectedRoute roles={['requester']}>
                {withSuspense(RequesterOrganisationPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/requester/tasks/new',
            element: (
              <ProtectedRoute roles={['requester']}>
                {withSuspense(RequesterTaskWizardPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/requester/tasks/:id/applicants',
            element: (
              <ProtectedRoute roles={['requester']}>
                {withSuspense(RequesterApplicantsPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/requester/tasks/:id/review',
            element: (
              <ProtectedRoute roles={['requester']}>
                {withSuspense(RequesterReviewPage)}
              </ProtectedRoute>
            ),
          },
          {
            path: '/admin',
            element: (
              <ProtectedRoute roles={['admin']}>
                {withSuspense(AdminPage)}
              </ProtectedRoute>
            ),
          },
        ],
      },
      // Development-only routes (tree-shaken from normal production builds)
      ...(import.meta.env.DEV
        ? [
            {
              path: '/dev/ui',
              element: withSuspense(lazy(() => import('../pages/UiDevShowcase.jsx'))),
            },
            {
              path: '/dev/scroll',
              element: withSuspense(lazy(() => import('../pages/ScrollDevPage.jsx'))),
            },
            {
              path: '/dev/media',
              element: withSuspense(lazy(() => import('../pages/MediaDevPage.jsx'))),
            },
          ]
        : []),
    ],
  },
];

export const router = createBrowserRouter(routes);

export default router;
