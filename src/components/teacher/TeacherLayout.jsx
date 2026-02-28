/**
 * TeacherLayout Component
 *
 * Main layout wrapper for teacher portal pages.
 * Supports two variants:
 * - 'modern' (default): Full-width layout without sidebar, bento-style header
 * - 'classic': Traditional sidebar + header layout
 *
 * The default can be controlled via USE_MODERN_LAYOUT flag.
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home, ArrowLeft, LogOut } from 'lucide-react';
import TeacherSidebar from './TeacherSidebar';
import TeacherHeader from './TeacherHeader';
import TeacherHeaderBento from './TeacherHeaderBento';
import DashboardFooter from '../common/DashboardFooter';
import TrialBanner from './TrialBanner';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

// Feature flag - set to true for modern layout, false for classic sidebar
const USE_MODERN_LAYOUT = true;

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
  '/teacher/store': { label: 'Store' },
  '/teacher/my-packages': { label: 'My Packages' },
};

const TeacherLayout = ({
  children,
  title,
  subtitle,
  headerActions,
  // Modern layout props
  variant, // 'modern' | 'classic' - overrides global flag
  showBackButton = true,
  backTo,
  backLabel,
  breadcrumbs: customBreadcrumbs,
  maxWidth = '7xl',
  noPadding = false,
  hideBreadcrumbs = false,
  hideFooter = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation('teacher');
  const isRTL = i18n.language === 'ar';
  const { buildPath } = useLocalizedPath();
  const { sessionExpired, clearSessionExpired } = useTeacherAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);

  // Determine which layout to use
  const useModernLayout = variant ? variant === 'modern' : USE_MODERN_LAYOUT;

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

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // iOS Safari can mis-measure viewport height when browser chrome shows/hides.
  // Use VisualViewport when available to keep fixed-height experiences (like chat) stable.
  useEffect(() => {
    if (!hideFooter) return;
    const setVvh = () => {
      const vv = window.visualViewport;
      const height = Math.round((vv?.height || window.innerHeight || 0) * 100) / 100;
      if (height) document.documentElement.style.setProperty('--teacher-vvh', `${height}px`);
    };

    setVvh();
    window.addEventListener('resize', setVvh);
    window.visualViewport?.addEventListener('resize', setVvh);
    window.visualViewport?.addEventListener('scroll', setVvh);
    return () => {
      window.removeEventListener('resize', setVvh);
      window.visualViewport?.removeEventListener('resize', setVvh);
      window.visualViewport?.removeEventListener('scroll', setVvh);
    };
  }, [hideFooter]);

  // Generate breadcrumbs from current path
  const generateBreadcrumbs = () => {
    if (customBreadcrumbs) return customBreadcrumbs;

    const pathParts = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [];
    let configPath = ''; // Path for BREADCRUMB_CONFIG lookup (without language prefix)

    // Language prefixes to skip
    const langPrefixes = ['en', 'ar', 'es', 'fr', 'hi', 'ur'];

    // Always start with dashboard
    breadcrumbs.push({
      label: t('nav.dashboard', 'Dashboard'),
      path: buildPath('/teacher/dashboard'),
      icon: Home,
    });

    // Build breadcrumbs from path
    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i];

      // Skip language prefix (en, ar, etc.)
      if (langPrefixes.includes(part)) continue;

      // Build config path (without language prefix)
      configPath += '/' + part;

      // Skip 'teacher' prefix
      if (part === 'teacher') continue;

      // Skip dashboard as it's already added
      if (configPath === '/teacher/dashboard') continue;

      const config = BREADCRUMB_CONFIG[configPath];
      if (config) {
        breadcrumbs.push({
          label: t(`nav.${part}`, config.label),
          path: buildPath(configPath),
          icon: config.icon,
        });
      } else if (part && !part.match(/^[0-9a-f-]+$/i)) {
        // Add non-UUID path segments as breadcrumbs
        breadcrumbs.push({
          label: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' '),
          path: buildPath(configPath),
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

  // Session expired modal (shared between layouts)
  const SessionExpiredModal = () => (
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
  );

  // Background decorations (shared)
  const BackgroundDecorations = () => (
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
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="hidden md:block absolute top-1/2 right-1/4 w-48 h-48 rounded-full bg-teacher-terracotta/3 blur-3xl"
      />
    </div>
  );

  // ============================================================================
  // MODERN LAYOUT (With Sidebar)
  // ============================================================================
  if (useModernLayout) {
    return (
      <div
        className={`teacher-portal flex ${hideFooter ? 'min-h-0' : 'min-h-screen'}`}
        style={hideFooter ? { height: 'var(--teacher-vvh, 100dvh)' } : undefined}
      >
        {/* Desktop Sidebar - hidden on mobile */}
        <div className="hidden lg:block flex-shrink-0">
          <TeacherSidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              />
              <motion.div
                initial={{ x: isRTL ? 300 : -300 }}
                animate={{ x: 0 }}
                exit={{ x: isRTL ? 300 : -300 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className={`fixed top-0 bottom-0 z-50 lg:hidden ${isRTL ? 'right-0' : 'left-0'}`}
              >
                <TeacherSidebar
                  collapsed={false}
                  onToggle={() => setMobileMenuOpen(false)}
                  isMobile={true}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <div className={`flex-1 flex flex-col min-w-0 ${hideFooter ? 'h-full' : 'min-h-screen'}`}>
          {/* Header */}
          <TeacherHeaderBento onMenuToggle={() => setMobileMenuOpen(true)} />

          {/* Main Content Area */}
          <main className={`flex-1 min-h-0 overflow-x-hidden ${hideFooter ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'}`}>
            {!hideFooter && <BackgroundDecorations />}

            {/* Content */}
            <div className={`relative z-10 ${noPadding ? '' : 'px-4 sm:px-6 lg:px-8 py-4 sm:py-6'} ${maxWidthClasses[maxWidth]} mx-auto w-full ${hideFooter ? 'flex-1 min-h-0 flex flex-col' : ''}`}>
              <TrialBanner />
              {/* Navigation Bar: Back button + Breadcrumbs */}
              {!hideBreadcrumbs && (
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
              )}

              {/* Page Header */}
              {(title || headerActions) && (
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
                  {headerActions && (
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {headerActions}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Page Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className={hideFooter ? 'flex-1 min-h-0 flex flex-col' : ''}
              >
                {children}
              </motion.div>
            </div>
          </main>

          {/* Footer */}
          {!hideFooter && (
            <div className="relative z-10">
              <DashboardFooter variant="minimal" />
            </div>
          )}
        </div>

        <SessionExpiredModal />
      </div>
    );
  }

  // ============================================================================
  // CLASSIC LAYOUT (With Sidebar)
  // ============================================================================
  return (
    <div className="teacher-portal min-h-screen flex">
      {/* Desktop Sidebar - hidden on mobile */}
      <div className="hidden lg:block flex-shrink-0">
        <TeacherSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: isRTL ? 300 : -300 }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? 300 : -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={`fixed top-0 bottom-0 z-50 lg:hidden ${isRTL ? 'right-0' : 'left-0'}`}
            >
              <TeacherSidebar
                collapsed={false}
                onToggle={() => setMobileMenuOpen(false)}
                isMobile={true}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Header */}
        <TeacherHeader
          title={title}
          subtitle={subtitle}
          actions={headerActions}
          onMenuToggle={() => setMobileMenuOpen(true)}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <BackgroundDecorations />

          {/* Content */}
          <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 max-w-7xl mx-auto w-full">
            <TrialBanner />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        {!hideFooter && (
          <div className="relative z-10">
            <DashboardFooter variant="minimal" />
          </div>
        )}
      </div>

      <SessionExpiredModal />
    </div>
  );
};

export default TeacherLayout;
