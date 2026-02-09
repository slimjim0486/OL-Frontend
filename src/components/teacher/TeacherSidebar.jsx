import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import LanguageSwitcher from '../LanguageSwitcher';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  GraduationCap,
  ClipboardCheck,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  Crown,
  PenTool,
  Layers,
  Coffee,
  HelpCircle,
  X,
  Mic,
  ClipboardList,
  Target,
  Download,
  Layout,
  Sparkles,
  Gamepad2,
  Compass,
  Share2,
  Bot,
  Calendar,
  Mail,
  BarChart3,
  FileBarChart,
} from 'lucide-react';

const getCurriculumBadge = (curriculum) => {
  switch (curriculum) {
    case 'BRITISH':
      return 'British';
    case 'AMERICAN':
      return 'American';
    case 'IB':
      return 'IB';
    case 'INDIAN_CBSE':
      return 'CBSE';
    case 'INDIAN_ICSE':
      return 'ICSE';
    case 'ARABIC':
      return 'Arabic';
    default:
      return null;
  }
};

const TeacherSidebar = ({ collapsed, onToggle, isMobile = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { teacher, quota, signOut } = useTeacherAuth();
  const { t } = useTranslation(['teacher', 'common']);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { buildPath } = useLocalizedPath();

  const handleSignOut = async () => {
    await signOut();
    navigate(buildPath('/teacher/login'));
  };

  // Calculate quota percentage - quota data comes from getQuotaInfo API
  // Structure: { quota: { used, monthlyLimit, percentUsed }, credits: { used, total } }
  const quotaPercent = quota?.quota?.percentUsed
    ?? (quota?.credits
      ? Math.min(100, (quota.credits.used / quota.credits.total) * 100)
      : 0);
  const isTrialActive = Boolean(quota?.trial?.isActive);
  const trialDaysRemaining = quota?.trial?.daysRemaining ?? null;
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';
  const tierValue = teacher?.subscriptionTier?.toUpperCase?.() || 'FREE';
  const isUnlimitedPlan = isDownloadPricing && (tierValue === 'PROFESSIONAL' || tierValue === 'BASIC');

  const getTierIcon = (tier) => {
    switch (tier?.toUpperCase()) {
      case 'PROFESSIONAL':
        return <Crown className="w-4 h-4 text-teacher-gold" />;
      case 'BASIC':
        return <Zap className="w-4 h-4 text-teacher-sage" />;
      default:
        return <Coffee className="w-4 h-4 text-teacher-inkLight" />;
    }
  };

  const getTierBadgeClass = (tier) => {
    switch (tier?.toUpperCase()) {
      case 'PROFESSIONAL':
        return 'teacher-badge professional';
      case 'BASIC':
        return 'teacher-badge basic';
      default:
        return 'teacher-badge free';
    }
  };

  const navItems = [
    {
      section: t('sidebar.sections.main'),
      items: [
        { icon: LayoutDashboard, label: t('nav.dashboard'), path: buildPath('/teacher/dashboard') },
        { icon: BookOpen, label: t('nav.content'), path: buildPath('/teacher/content') },
        { icon: Layout, label: t('nav.templates', 'Templates'), path: buildPath('/teacher/templates') },
        {
          icon: Compass,
          label: t('nav.discover', 'Discover'),
          path: buildPath('/teacher/discover'),
          badge: t('sidebar.badges.new'),
        },
      ],
    },
    {
      section: t('sidebar.sections.create'),
      items: [
        { icon: PenTool, label: t('nav.createContent'), path: buildPath('/teacher/content/create') },
        { icon: ClipboardCheck, label: t('create.options.quiz.title'), path: buildPath('/teacher/quiz') },
        { icon: Layers, label: t('create.options.flashcards.title'), path: buildPath('/teacher/flashcards') },
      ],
    },
    {
      section: t('sidebar.sections.grading', 'Grading'),
      items: [
        { icon: Sparkles, label: t('nav.aiGrader', 'AI Grader'), path: buildPath('/teacher/grading'), badge: t('sidebar.badges.new') },
        { icon: GraduationCap, label: t('nav.rubrics', 'Rubrics'), path: buildPath('/teacher/rubrics') },
      ],
    },
    {
      section: t('sidebar.sections.teacherTools'),
      items: [
        {
          icon: Bot,
          label: t('nav.aiAssistant', 'AI Assistant'),
          path: buildPath('/teacher/agent/chat'),
          badge: t('sidebar.badges.new'),
        },
        {
          icon: Calendar,
          label: t('nav.weeklyPrep', 'Weekly Prep'),
          path: buildPath('/teacher/agent/weekly-prep'),
          badge: t('sidebar.badges.new'),
        },
        {
          icon: Sparkles,
          label: t('nav.brainstorm', 'Brainstorm'),
          path: buildPath('/teacher/brainstorm'),
          badge: getCurriculumBadge(teacher?.preferredCurriculum) || t('sidebar.badges.new'),
        },
        { icon: Gamepad2, label: t('nav.games', 'Games'), path: buildPath('/teacher/games'), badge: t('sidebar.badges.new') },
        { icon: Mail, label: t('nav.communications', 'Communications'), path: buildPath('/teacher/communications') },
        {
          icon: BarChart3,
          label: t('nav.standards', 'Standards'),
          path: buildPath('/teacher/agent/standards'),
        },
        {
          icon: FileBarChart,
          label: t('nav.reviews', 'Reviews'),
          path: buildPath('/teacher/agent/reviews'),
        },
        { icon: Mic, label: t('nav.audioUpdates'), path: buildPath('/teacher/audio-updates') },
        { icon: ClipboardList, label: t('nav.subPlans'), path: buildPath('/teacher/sub-plans') },
        { icon: Target, label: t('nav.iepGoals'), path: buildPath('/teacher/iep-goals') },
      ],
    },
    {
      section: t('sidebar.sections.account'),
      items: [
        { icon: CreditCard, label: t('nav.billing', 'Billing'), path: buildPath('/teacher/billing') },
        { icon: Download, label: t('nav.downloads', 'Downloads'), path: buildPath('/teacher/downloads') },
        { icon: Share2, label: t('nav.myShared', 'My Shared'), path: buildPath('/teacher/my-shared') },
        { icon: Settings, label: t('nav.settings'), path: buildPath('/teacher/settings') },
        // Sign Out - only shown on mobile for easy access
        ...(isMobile ? [{ icon: LogOut, label: t('common:nav.logout'), path: '#signout', isSignOut: true }] : []),
      ],
    },
  ];

  // Determine if sidebar should show expanded content
  const showExpanded = isMobile || !collapsed;

  return (
    <motion.aside
      initial={false}
      animate={{ width: isMobile ? 280 : (collapsed ? 80 : 280) }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="teacher-sidebar h-screen sticky top-0 flex flex-col z-40"
    >
      {/* Logo Section */}
      <div className="p-4 border-b border-teacher-ink/5">
        <div className="flex items-center justify-between">
          <Link to={buildPath('/teacher/dashboard')} onClick={isMobile ? onToggle : undefined} className="flex items-center gap-3">
            <img
              src="/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png"
              alt="Orbit Learn"
              className="w-10 h-10 flex-shrink-0"
            />
            <AnimatePresence>
              {showExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="overflow-hidden"
                >
                  <h1 className="font-display font-semibold text-lg text-teacher-ink leading-tight">
                    Orbit Learn
                  </h1>
                  <span className="text-xs font-medium text-teacher-chalk">
                    {t('sidebar.teacherPortal')}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
          {/* Mobile close button */}
          {isMobile && (
            <button
              onClick={onToggle}
              className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Language Switcher - visible at top of sidebar */}
        <AnimatePresence>
          {showExpanded && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-3 pt-3 border-t border-teacher-ink/5"
            >
              <LanguageSwitcher variant="icon" className="w-full justify-center hover:bg-teacher-paper rounded-lg" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {navItems.map((section, sectionIdx) => (
          <div key={section.section} className={sectionIdx > 0 ? 'mt-6' : ''}>
            <AnimatePresence>
              {showExpanded && (
                <motion.h3
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 mb-2 text-xs font-semibold text-teacher-inkLight/60 uppercase tracking-wider"
                >
                  {section.section}
                </motion.h3>
              )}
            </AnimatePresence>

            <ul className="space-y-1">
              {section.items.map((item) => {
                // Handle paths with query params for active state detection
                const [itemPath, itemQuery] = item.path.split('?');
                const currentParams = new URLSearchParams(location.search);
                const itemParams = new URLSearchParams(itemQuery || '');
                const currentType = currentParams.get('type');
                const itemType = itemParams.get('type');

                // Determine active state
                let isActive = false;
                if (location.pathname === itemPath) {
                  if (itemQuery) {
                    // Item has query params (e.g., Lessons, Quizzes, Flashcards)
                    // Active only if the type matches
                    isActive = itemType === currentType;
                  } else {
                    // Item has no query params (e.g., My Content)
                    // Active only if there's no type filter applied
                    isActive = !currentType;
                  }
                } else if (!itemQuery) {
                  // For items without query params, exact pathname match
                  isActive = location.pathname === item.path;
                }
                const Icon = item.icon;

                return (
                  <li key={item.path}>
                    <Link
                      to={item.disabled || item.isSignOut ? '#' : item.path}
                      onClick={async (e) => {
                        if (item.disabled) {
                          e.preventDefault();
                        } else if (item.isSignOut) {
                          e.preventDefault();
                          await handleSignOut();
                        } else if (isMobile) {
                          onToggle(); // Close mobile menu on navigation
                        }
                      }}
                      className={`
                        teacher-nav-item group relative
                        ${isActive ? 'active' : ''}
                        ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}
                        ${!showExpanded ? 'justify-center px-0' : ''}
                        ${item.isSignOut ? 'text-red-600 hover:bg-red-50 hover:text-red-700' : ''}
                      `}
                      title={!showExpanded ? item.label : undefined}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${item.isSignOut ? '' : (isActive ? '' : 'text-teacher-inkLight')}`} />

                      <AnimatePresence>
                        {showExpanded && (
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="flex-1"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      {item.badge && showExpanded && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-teacher-gold/20 text-teacher-gold">
                          {item.badge}
                        </span>
                      )}

                      {/* Tooltip for collapsed state - not needed on mobile */}
                      {!showExpanded && !isMobile && (
                        <div className="absolute left-full rtl:left-auto rtl:right-full ml-2 rtl:ml-0 rtl:mr-2 px-3 py-2 bg-teacher-ink text-white text-sm font-medium rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-teacher-lg">
                          {item.label}
                          {item.badge && (
                            <span className="ml-2 rtl:ml-0 rtl:mr-2 text-teacher-gold text-xs">
                              ({item.badge})
                            </span>
                          )}
                          <div className="absolute left-0 rtl:left-auto rtl:right-0 top-1/2 -translate-x-1 rtl:translate-x-1 -translate-y-1/2 w-2 h-2 bg-teacher-ink rotate-45" />
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Plan Section */}
      <AnimatePresence>
        {showExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="px-4 py-4 border-t border-teacher-ink/5"
          >
            {isDownloadPricing ? (
              <div className="p-4 rounded-xl bg-gradient-to-br from-teacher-chalk/5 to-teacher-gold/5 border border-teacher-ink/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-teacher-ink">
                    {t('sidebar.plan', 'Plan')}
                  </span>
                  <span className={getTierBadgeClass(isUnlimitedPlan ? 'PROFESSIONAL' : 'FREE')}>
                    {getTierIcon(isUnlimitedPlan ? 'PROFESSIONAL' : 'FREE')}
                    {isUnlimitedPlan ? t('billing.unlimited', 'Unlimited') : t('billing.free', 'Free')}
                  </span>
                </div>
                <p className="text-xs text-teacher-inkLight">
                  {isUnlimitedPlan
                    ? t('sidebar.unlimitedDownloads', 'Unlimited downloads in all formats.')
                    : t('sidebar.payPerDownload', 'Create and preview free. Downloads from $1.99.')}
                </p>
                <div className="flex items-center justify-between text-xs mt-3">
                  <span className="text-teacher-inkLight">
                    {isUnlimitedPlan ? t('sidebar.active', 'Active') : t('sidebar.payPer', 'Pay per download')}
                  </span>
                  <Link
                    to={buildPath('/teacher/billing')}
                    className="teacher-link text-xs"
                    onClick={isMobile ? onToggle : undefined}
                  >
                    {t('sidebar.manage', 'Manage')}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-gradient-to-br from-teacher-chalk/5 to-teacher-gold/5 border border-teacher-ink/5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-teacher-ink">
                    {t('sidebar.aiCredits')}
                  </span>
                  <span className={getTierBadgeClass(teacher?.subscriptionTier)}>
                    {getTierIcon(teacher?.subscriptionTier)}
                    {teacher?.subscriptionTier || 'FREE'}
                  </span>
                </div>

                {isTrialActive ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-teacher-inkLight">
                      Trial{trialDaysRemaining !== null ? ` - ${trialDaysRemaining} day${trialDaysRemaining !== 1 ? 's' : ''} left` : ''}
                    </span>
                    <Link
                      to={buildPath('/teacher/billing')}
                      className="teacher-link text-xs"
                      onClick={isMobile ? onToggle : undefined}
                    >
                      View Plans
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="teacher-progress mb-2">
                      <div
                        className={`teacher-progress-bar ${
                          quotaPercent > 90 ? 'danger' : quotaPercent > 70 ? 'warning' : ''
                        }`}
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-teacher-inkLight">
                        {t('sidebar.used', { percent: Math.round(quotaPercent) })}
                      </span>
                      <Link
                        to={buildPath('/teacher/usage')}
                        className="teacher-link text-xs"
                        onClick={isMobile ? onToggle : undefined}
                      >
                        {t('sidebar.viewDetails')}
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Section */}
      <div className="p-4 border-t border-teacher-ink/5">
        <div className="relative">
          <button
            onClick={() => showExpanded && setShowUserMenu(!showUserMenu)}
            className={`
              w-full flex items-center gap-3 p-2 rounded-xl
              hover:bg-teacher-paper transition-colors
              ${!showExpanded ? 'justify-center' : ''}
            `}
          >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teacher-terracotta to-teacher-terracottaLight flex items-center justify-center text-white font-bold text-sm flex-shrink-0 border-2 border-teacher-ink/10">
              {teacher?.firstName?.[0]}{teacher?.lastName?.[0]}
            </div>

            <AnimatePresence>
              {showExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex-1 text-left rtl:text-right overflow-hidden"
                >
                  <p className="font-medium text-teacher-ink text-sm truncate">
                    {teacher?.firstName} {teacher?.lastName}
                  </p>
                  <p className="text-xs text-teacher-inkLight truncate">
                    {teacher?.email}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {/* User dropdown menu */}
          <AnimatePresence>
            {showUserMenu && showExpanded && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-teacher-lg border border-teacher-ink/5 overflow-hidden"
              >
                <Link
                  to={buildPath('/teacher/settings')}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                  onClick={() => {
                    setShowUserMenu(false);
                    if (isMobile) onToggle();
                  }}
                >
                  <Settings className="w-4 h-4" />
                  {t('common:nav.settings', 'Account Settings')}
                </Link>
                <Link
                  to={buildPath('/teacher/help')}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                  onClick={() => {
                    setShowUserMenu(false);
                    if (isMobile) onToggle();
                  }}
                >
                  <HelpCircle className="w-4 h-4" />
                  {t('common:nav.help', 'Help & Support')}
                </Link>
                <hr className="border-teacher-ink/5" />
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-teacher-coral hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {t('common:nav.logout', 'Sign Out')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse Toggle - only show on desktop */}
      {!isMobile && (
        <button
          onClick={onToggle}
          className="absolute -right-3 rtl:right-auto rtl:-left-3 top-20 w-6 h-6 bg-white rounded-full border border-teacher-ink/10 shadow-teacher-sm flex items-center justify-center text-teacher-inkLight hover:text-teacher-ink hover:shadow-teacher transition-all z-50"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          ) : (
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          )}
        </button>
      )}
    </motion.aside>
  );
};

export default TeacherSidebar;
