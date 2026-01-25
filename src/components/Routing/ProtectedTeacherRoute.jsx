import React from 'react';
import { Navigate, useLocation, useParams, Outlet, useNavigate } from 'react-router-dom';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { DownloadNotificationProvider, TeacherDownloadNotifier } from '../teacher/downloads';

// Helper to build language-prefixed paths
const buildTeacherPath = (lang, path) => {
  const effectiveLang = lang || 'en';
  return `/${effectiveLang}/teacher${path}`;
};

/**
 * ProtectedTeacherRoute - Route wrapper that enforces teacher authentication
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The protected content to render
 * @param {boolean} props.requireEmailVerification - Whether to require verified email (default: true)
 * @param {string} props.redirectTo - Custom redirect path for unauthenticated users (relative to /teacher)
 */
const ProtectedTeacherRoute = ({
  children,
  requireEmailVerification = true,
  redirectTo = '/login',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useParams();
  const {
    teacher,
    isAuthenticated,
    isLoading,
    isReady,
    needsEmailVerification,
  } = useTeacherAuth();

  // Show loading state while auth is initializing
  if (isLoading || !isReady) {
    return (
      <div className="protected-route-loading">
        <div className="loading-spinner" />
        <p>Loading...</p>

        <style>{`
          .protected-route-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            gap: 16px;
            background: linear-gradient(to bottom right, #eef2ff, #ffffff, #faf5ff);
          }

          .loading-spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #e0e0e0;
            border-top-color: #6366f1;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          .protected-route-loading p {
            color: #666;
            font-size: 0.9375rem;
          }
        `}</style>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to={buildTeacherPath(lang, redirectTo)}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // Needs email verification
  if (requireEmailVerification && needsEmailVerification) {
    return (
      <Navigate
        to={buildTeacherPath(lang, '/verify-email')}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // All checks passed - render the protected content
  return (
    <DownloadNotificationProvider
      teacherEmail={teacher?.email || ''}
      onNavigateToDownloads={() => navigate(buildTeacherPath(lang, '/downloads'))}
    >
      <TeacherDownloadNotifier />
      {children || <Outlet />}
    </DownloadNotificationProvider>
  );
};

/**
 * PublicTeacherRoute - Route wrapper for pages that should only be accessible when NOT logged in as a teacher
 * (e.g., login page, signup page)
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The content to render
 * @param {string} props.redirectTo - Where to redirect authenticated teachers (relative to /teacher, default: '/dashboard')
 */
export const PublicTeacherRoute = ({ children, redirectTo = '/dashboard' }) => {
  const { lang } = useParams();
  const { isAuthenticated, isLoading, isReady, needsEmailVerification } = useTeacherAuth();

  // Show loading state
  if (isLoading || !isReady) {
    return (
      <div className="protected-route-loading">
        <div className="loading-spinner" />
        <p>Loading...</p>

        <style>{`
          .protected-route-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            gap: 16px;
            background: linear-gradient(to bottom right, #eef2ff, #ffffff, #faf5ff);
          }

          .loading-spinner {
            width: 40px;
            height: 40px;
            border: 3px solid #e0e0e0;
            border-top-color: #6366f1;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          .protected-route-loading p {
            color: #666;
            font-size: 0.9375rem;
          }
        `}</style>
      </div>
    );
  }

  // If authenticated and verified, redirect to dashboard
  if (isAuthenticated && !needsEmailVerification) {
    return <Navigate to={buildTeacherPath(lang, redirectTo)} replace />;
  }

  // If authenticated but needs verification, redirect to verify
  if (isAuthenticated && needsEmailVerification) {
    return <Navigate to={buildTeacherPath(lang, '/verify-email')} replace />;
  }

  return children;
};

export default ProtectedTeacherRoute;
