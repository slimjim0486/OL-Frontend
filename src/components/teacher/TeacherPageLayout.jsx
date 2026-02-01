/**
 * TeacherPageLayout Component
 *
 * A sidebar-free layout for inner pages in the teacher portal.
 * Features:
 * - Same header as bento dashboard (plan, notifications, avatar)
 * - Breadcrumb navigation for context
 * - Optional page title and actions
 * - Full-width content area
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home, ArrowLeft } from 'lucide-react';
import TeacherHeaderBento from './TeacherHeaderBento';
import DashboardFooter from '../common/DashboardFooter';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { LogOut } from 'lucide-react';
import TrialBanner from './TrialBanner';

/**
 * Breadcrumb configuration for common paths
 */
const BREADCRUMB_CONFIG = {
  '/teacher/dashboard': { label: 'Dashboard', icon: Home },
  '/teacher/content': { label: 'My Content' },
  '/teacher/content/create': { label: 'Create Content' },
  '/teacher/quiz': { label: 'Quizzes' },
  '/teacher/flashcards': { label: 'Flashcards' },
  '/teacher/templates': { label: 'Templates' },
  '/teacher/downloads': { label: 'Downloads' },
  '/teacher/games': { label: 'Games' },
  '/teacher/brainstorm': { label: 'Brainstorm' },
  '/teacher/discover': { label: 'Discover' },
  '/teacher/my-shared': { label: 'My Shared' },
  '/teacher/audio-updates': { label: 'Audio Updates' },
  '/teacher/sub-plans': { label: 'Sub Plans' },
  '/teacher/iep-goals': { label: 'IEP Goals' },
  '/teacher/settings': { label: 'Settings' },
  '/teacher/usage': { label: 'Pricing & Downloads' },
  '/teacher/billing': { label: 'Billing' },
  '/teacher/help': { label: 'Help & Support' },
  '/teacher/grading': { label: 'Grading' },
  '/teacher/rubrics': { label: 'Rubrics' },
};

const TeacherPageLayout = ({
  children,
  title,
  subtitle,
  actions,
  breadcrumbs: customBreadcrumbs,
  showBackButton = true,
  backTo,
  backLabel,
  maxWidth = '7xl', // 7xl, 6xl, 5xl, 4xl, full
  noPadding = false,
}) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const location = useLocation();
  const { buildPath } = useLocalizedPath();
  const { sessionExpired, clearSessionExpired } = useTeacherAuth();
  const [showSessionModal, setShowSessionModal] = useState(false);

  // Handle session expiration
  useEffect(() => {
    if (sessionExpired) {
      setShowSessionModal(true);
    }
  }, [sessionExpired]);

  const handleSessionExpiredRedirect = () => {
    clearSessionExpired();
    setShowSessionModal(false);
    navigate(buildPath('/teacher/login'));
  };

  // Generate breadcrumbs from current path
  const generateBreadcrumbs = () => {
    if (customBreadcrumbs) return customBreadcrumbs;

    const pathParts = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [];
    let currentPath = '';

    // Always start with dashboard
    breadcrumbs.push({
      label: t('nav.dashboard', 'Dashboard'),
      path: buildPath('/teacher/dashboard'),
      icon: Home,
    });

    // Build breadcrumbs from path
    for (let i = 0; i < pathParts.length; i++) {
      currentPath += '/' + pathParts[i];

      // Skip 'teacher' prefix
      if (pathParts[i] === 'teacher') continue;

      // Skip dashboard as it's already added
      if (currentPath === '/teacher/dashboard') continue;

      const config = BREADCRUMB_CONFIG[currentPath];
      if (config) {
        breadcrumbs.push({
          label: t(`nav.${pathParts[i]}`, config.label),
          path: buildPath(currentPath),
          icon: config.icon,
        });
      } else if (pathParts[i] && !pathParts[i].match(/^[0-9a-f-]+$/i)) {
        // Add non-UUID path segments as breadcrumbs
        breadcrumbs.push({
          label: pathParts[i].charAt(0).toUpperCase() + pathParts[i].slice(1).replace(/-/g, ' '),
          path: buildPath(currentPath),
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();
  const isCurrentPage = (index) => index === breadcrumbs.length - 1;

  // Max width classes
  const maxWidthClasses = {
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    'full': 'max-w-full',
  };

  return (
    <div className="teacher-portal min-h-screen flex flex-col">
      {/* Header */}
      <TeacherHeaderBento />

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto">
        {/* Background decorations */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute inset-0 bg-teacher-mesh opacity-60" />
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                linear-gradient(rgba(30,42,58,0.02) 1px, transparent 1px),
                linear-gradient(90deg, rgba(30,42,58,0.02) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />
          <motion.div
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute top-20 right-20 w-64 h-64 rounded-full bg-teacher-gold/5 blur-3xl"
          />
          <motion.div
            animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute bottom-40 left-20 w-80 h-80 rounded-full bg-teacher-chalk/5 blur-3xl"
          />
        </div>

        {/* Content */}
        <div className={`relative z-10 ${noPadding ? '' : 'px-4 sm:px-6 lg:px-8 py-4 sm:py-6'} ${maxWidthClasses[maxWidth]} mx-auto w-full`}>
          <TrialBanner />
          {/* Navigation Bar: Back button + Breadcrumbs */}
          <div className="flex items-center gap-4 mb-4">
            {/* Back Button */}
            {showBackButton && (
              <button
                onClick={() => backTo ? navigate(buildPath(backTo)) : navigate(-1)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-white transition-all group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span className="hidden sm:inline">{backLabel || t('common.back', 'Back')}</span>
              </button>
            )}

            {/* Breadcrumbs */}
            <nav className="flex items-center gap-1 text-sm overflow-x-auto no-scrollbar">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.path}>
                  {index > 0 && (
                    <ChevronRight className="w-4 h-4 text-teacher-inkLight/50 flex-shrink-0" />
                  )}
                  {isCurrentPage(index) ? (
                    <span className="text-teacher-ink font-medium truncate max-w-[200px]">
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="flex items-center gap-1 text-teacher-inkLight hover:text-teacher-chalk transition-colors truncate max-w-[150px]"
                    >
                      {crumb.icon && <crumb.icon className="w-3.5 h-3.5 flex-shrink-0" />}
                      <span className="truncate">{crumb.label}</span>
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          {/* Page Header */}
          {(title || actions) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
            >
              <div>
                {title && (
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-teacher-ink">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-teacher-inkLight text-sm mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              {actions && (
                <div className="flex items-center gap-3 flex-shrink-0">
                  {actions}
                </div>
              )}
            </motion.div>
          )}

          {/* Page Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <DashboardFooter variant="minimal" />
      </div>

      {/* Session Expired Modal */}
      <AnimatePresence>
        {showSessionModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
              onClick={handleSessionExpiredRedirect}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-[101] p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teacher-gold/10 flex items-center justify-center">
                  <LogOut className="w-8 h-8 text-teacher-gold" />
                </div>
                <h2 className="text-xl font-semibold text-teacher-ink mb-2">
                  Session Expired
                </h2>
                <p className="text-teacher-inkLight mb-6">
                  Your session has expired for security reasons. Please sign in again to continue.
                </p>
                <button
                  onClick={handleSessionExpiredRedirect}
                  className="w-full py-3 px-6 bg-teacher-gold text-white font-semibold rounded-xl hover:bg-teacher-goldLight transition-colors"
                >
                  Sign In Again
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherPageLayout;
