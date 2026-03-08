/**
 * ClassicDashboardContent Component
 *
 * The original dashboard content extracted for use in the classic layout.
 * This maintains backward compatibility with the sidebar-based dashboard.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  BookOpen,
  Bot,
  CalendarDays,
  FileQuestion,
  Layers,
  FileText,
  Clock,
  Target,
  Zap,
  Coffee,
  Crown,
  ChevronRight,
  Sparkles,
  Mic,
  ClipboardList,
  Layout,
  HelpCircle,
} from 'lucide-react';
import SampleContentSection from '../../components/teacher/SampleContentSection';
import FeatureAnnouncementBanner from '../../components/teacher/FeatureAnnouncementBanner';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';

const ClassicDashboardContent = ({
  contentStats,
  recentContent,
  templates,
  starterTemplates,
  loadingStats,
  quota,
  teacher,
  needsEmailVerification,
  dismissedBanner,
  setDismissedBanner,
  resendingEmail,
  emailResent,
  handleResendVerification,
  statsCardsRef,
  creditsDisplayRef,
  toolkitSectionRef,
}) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const primaryToolkitPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryToolkitState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the most useful artifact.' }
    : undefined;
  const PrimaryToolkitIcon = TEACHER_AGENT_ENABLED ? Bot : CalendarDays;
  const primaryToolkitTitle = TEACHER_AGENT_ENABLED
    ? t('dashboard.startWithOllie', 'Start with Ollie')
    : t('nav.weeklyPrep', 'Weekly Prep');
  const primaryToolkitDesc = TEACHER_AGENT_ENABLED
    ? t('dashboard.startWithOllieDesc', 'Ask for a lesson, quiz, parent email, sub plan, or IEP draft')
    : t('dashboard.weeklyPrepDesc', 'Generate your week before Monday does');

  // Calculate usage percentage
  const isTrialActive = Boolean(quota?.trial?.isActive);
  const trialDaysRemaining = quota?.trial?.daysRemaining ?? null;
  const trialEndsAt = quota?.trial?.endsAt ? new Date(quota.trial.endsAt) : null;
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';
  const tierValue = teacher?.subscriptionTier?.toUpperCase?.() || 'FREE';
  const isUnlimitedPlan = isDownloadPricing && (tierValue === 'PROFESSIONAL' || tierValue === 'BASIC');

  const usagePercent = isTrialActive
    ? 0
    : (quota?.quota?.percentUsed
      ?? (quota?.credits
        ? Math.min(100, (quota.credits.used / quota.credits.total) * 100)
        : 0));

  // Get credit values for display
  const creditsUsed = quota?.credits?.used ?? 0;
  const creditsTotal = quota?.credits?.total ?? 30;
  const quotaResetDate = quota?.quota?.resetDate;

  // Calculate total content
  const totalContent = contentStats
    ? (contentStats.byType?.LESSON || 0) +
      (contentStats.byType?.QUIZ || 0) +
      (contentStats.byType?.FLASHCARD_DECK || 0) +
      (contentStats.byType?.STUDY_GUIDE || 0)
    : 0;

  // Content type configs
  const contentTypeConfig = {
    LESSON: { icon: BookOpen, colorClass: 'lesson' },
    QUIZ: { icon: FileQuestion, colorClass: 'quiz' },
    FLASHCARD_DECK: { icon: Layers, colorClass: 'flashcard' },
    STUDY_GUIDE: { icon: FileText, colorClass: 'guide' },
  };

  const getTierIcon = (tier) => {
    switch (tier?.toUpperCase()) {
      case 'PROFESSIONAL': return Crown;
      case 'BASIC': return Zap;
      default: return Coffee;
    }
  };

  const TierIcon = getTierIcon(teacher?.subscriptionTier);

  return (
    <>
      {/* Email Verification Banner */}
      <AnimatePresence>
        {needsEmailVerification && !dismissedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-amber-800 text-sm">{t('dashboard.emailVerification.title')}</h4>
                <p className="text-sm text-amber-700 mt-1">
                  {t('dashboard.emailVerification.description')}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <button
                    onClick={handleResendVerification}
                    disabled={resendingEmail || emailResent}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-900 disabled:opacity-50"
                  >
                    {resendingEmail ? (
                      <>
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        {t('dashboard.emailVerification.sending')}
                      </>
                    ) : emailResent ? (
                      <>
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-green-700">{t('dashboard.emailVerification.sent')}</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {t('dashboard.emailVerification.resend')}
                      </>
                    )}
                  </button>
                </div>
              </div>
              <button
                onClick={() => setDismissedBanner(true)}
                className="flex-shrink-0 p-1 text-amber-400 hover:text-amber-600 transition-colors"
                aria-label="Dismiss"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature Announcement Banner */}
      <FeatureAnnouncementBanner />

      {/* Simplified Stats - Just 2 Cards */}
      <div ref={statsCardsRef} className="grid grid-cols-2 gap-4 mb-8">
        {/* Plan / Credits Card */}
        {isDownloadPricing ? (
          <motion.div
            ref={creditsDisplayRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="teacher-stat-card gold"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-base font-medium text-teacher-inkLight">Plan</p>
                <p className="text-2xl sm:text-3xl font-display font-bold text-teacher-ink mt-1">
                  {isUnlimitedPlan ? 'Teacher Unlimited' : 'Free + 3 Exports'}
                </p>
                <p className="text-sm text-teacher-inkLight mt-1">
                  {isUnlimitedPlan ? 'Unlimited exports across all formats' : 'Unlimited generation and preview, plus 3 exports/month'}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-teacher-gold/10">
                <TierIcon className="w-5 h-5 text-teacher-gold" />
              </div>
            </div>
            <Link
              to={buildPath('/teacher/billing')}
              className="inline-flex items-center gap-2 text-sm font-medium text-teacher-chalk hover:text-teacher-ink transition-colors"
            >
              View Plans & Billing <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ) : (
          <motion.div
            ref={creditsDisplayRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="teacher-stat-card gold"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-base font-medium text-teacher-inkLight">{t('dashboard.aiCredits')}</p>
                <p className="text-3xl font-display font-bold text-teacher-ink mt-1">
                  {isTrialActive ? 'Unlimited' : (
                    <>
                      {creditsUsed}
                      <span className="text-lg text-teacher-inkLight font-normal"> / {creditsTotal}</span>
                    </>
                  )}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-teacher-gold/10">
                <TierIcon className="w-5 h-5 text-teacher-gold" />
              </div>
            </div>
            {isTrialActive ? (
              <p className="text-sm text-teacher-inkLight">
                Trial{trialDaysRemaining !== null ? ` - ${trialDaysRemaining} day${trialDaysRemaining !== 1 ? 's' : ''} left` : ''}
                {trialEndsAt ? ` (ends ${trialEndsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})` : ''}
              </p>
            ) : (
              <>
                <div className="teacher-progress mb-2">
                  <div
                    className={`teacher-progress-bar ${
                      usagePercent > 90 ? 'danger' : usagePercent > 70 ? 'warning' : ''
                    }`}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <p className="text-sm text-teacher-inkLight">
                  {quotaResetDate
                    ? t('dashboard.resetsOn', { date: new Date(quotaResetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) })
                    : t('dashboard.monthlyQuota')}
                </p>
              </>
            )}
          </motion.div>
        )}

        {/* Content Created Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Link to={buildPath('/teacher/content')} className="block h-full">
            <div className="teacher-stat-card chalk group cursor-pointer h-full">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-base font-medium text-teacher-inkLight">{t('dashboard.totalContent')}</p>
                  <p className="text-3xl font-display font-bold text-teacher-ink mt-1">
                    {loadingStats ? '...' : totalContent}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-teacher-chalk/10 group-hover:bg-teacher-chalk/20 transition-colors">
                  <FileText className="w-5 h-5 text-teacher-chalk" />
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-teacher-inkLight">
                <span>{contentStats?.byType?.LESSON || 0} {t('dashboard.lessons')}</span>
                <span>{contentStats?.byType?.QUIZ || 0} {t('dashboard.quizzes')}</span>
                <span>{contentStats?.byType?.FLASHCARD_DECK || 0} {t('dashboard.decks')}</span>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      {/* Context-aware section: Show samples for new users, templates for returning users */}
      {totalContent === 0 ? (
        <SampleContentSection
          onTrySample={(sample) => {
            navigate(buildPath(`/teacher/samples/${sample.id}`));
          }}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-teacher-ink flex items-center gap-2">
              <Layout className="w-5 h-5 text-teacher-chalk" />
              {t('dashboard.yourTemplates', 'Your Templates')}
            </h2>
            <Link to={buildPath('/teacher/templates')} className="teacher-link text-sm">
              {t('dashboard.viewAllTemplates', 'View All')}
            </Link>
          </div>

          {templates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {templates.slice(0, 4).map((template) => {
                const typeIcons = {
                  LESSON: BookOpen,
                  QUIZ: HelpCircle,
                  FLASHCARD_DECK: Layers,
                };
                const typeColors = {
                  LESSON: { bg: 'bg-teacher-sage/10', text: 'text-teacher-sage' },
                  QUIZ: { bg: 'bg-teacher-plum/10', text: 'text-teacher-plum' },
                  FLASHCARD_DECK: { bg: 'bg-teacher-gold/10', text: 'text-teacher-gold' },
                };
                const Icon = typeIcons[template.contentType] || BookOpen;
                const colors = typeColors[template.contentType] || typeColors.LESSON;
                const sections = template.structure?.sections || [];

                return (
                  <Link
                    key={template.id}
                    to={buildPath(`/teacher/content/create?templateId=${template.id}`)}
                    className="teacher-card p-4 hover:shadow-teacher-lg transition-all group"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`p-2 rounded-lg ${colors.bg} flex-shrink-0`}>
                        <Icon className={`w-4 h-4 ${colors.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-teacher-ink text-sm truncate group-hover:text-teacher-chalk transition-colors">
                          {template.name}
                        </h4>
                        <p className="text-xs text-teacher-inkLight mt-0.5">
                          {t(`content.types.${template.contentType}`, template.contentType)}
                        </p>
                      </div>
                    </div>
                    {sections.length > 0 && (
                      <p className="text-xs text-teacher-inkLight/70 line-clamp-2">
                        {sections.slice(0, 3).map(s => s.title).join(' \u2022 ')}
                        {sections.length > 3 && ` +${sections.length - 3}`}
                      </p>
                    )}
                    {template.usageCount > 0 && (
                      <p className="text-xs text-teacher-inkLight mt-2">
                        {t('templates.usedTimes', 'Used {{count}} times', { count: template.usageCount })}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : starterTemplates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {starterTemplates.slice(0, 4).map((template, index) => {
                const typeIcons = {
                  LESSON: BookOpen,
                  QUIZ: HelpCircle,
                  FLASHCARD_DECK: Layers,
                };
                const typeColors = {
                  LESSON: { bg: 'bg-teacher-sage/10', text: 'text-teacher-sage' },
                  QUIZ: { bg: 'bg-teacher-plum/10', text: 'text-teacher-plum' },
                  FLASHCARD_DECK: { bg: 'bg-teacher-gold/10', text: 'text-teacher-gold' },
                };
                const Icon = typeIcons[template.contentType] || BookOpen;
                const colors = typeColors[template.contentType] || typeColors.LESSON;
                const sections = template.structure?.sections || [];

                return (
                  <Link
                    key={`starter-${index}`}
                    to={buildPath(`/teacher/content/create?starterTemplate=${template.name}`)}
                    className="teacher-card p-4 hover:shadow-teacher-lg transition-all group border border-dashed border-teacher-gold/30"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`p-2 rounded-lg ${colors.bg} flex-shrink-0`}>
                        <Icon className={`w-4 h-4 ${colors.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-teacher-ink text-sm truncate group-hover:text-teacher-chalk transition-colors">
                            {template.name}
                          </h4>
                          <span className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-teacher-gold/10 text-teacher-gold flex-shrink-0">
                            {t('templates.starter', 'Starter')}
                          </span>
                        </div>
                        <p className="text-xs text-teacher-inkLight mt-0.5">
                          {t(`content.types.${template.contentType}`, template.contentType)}
                        </p>
                      </div>
                    </div>
                    {sections.length > 0 && (
                      <p className="text-xs text-teacher-inkLight/70 line-clamp-2">
                        {sections.slice(0, 3).map(s => s.title).join(' \u2022 ')}
                        {sections.length > 3 && ` +${sections.length - 3}`}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="teacher-card p-6 text-center">
              <Layout className="w-8 h-8 text-teacher-inkLight mx-auto mb-3" />
              <p className="text-sm text-teacher-inkLight mb-3">
                {t('dashboard.noTemplatesYet', 'Save your first content as a template to reuse structures')}
              </p>
              <Link to={buildPath('/teacher/templates')} className="teacher-link text-sm">
                {t('dashboard.browseStarterTemplates', 'Browse Starter Templates')}
              </Link>
            </div>
          )}
        </motion.div>
      )}

      {/* Teacher Toolkit Quick Access */}
      <motion.div
        ref={toolkitSectionRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-8"
      >
        <h2 className="font-display text-lg font-semibold text-teacher-ink mb-4">
          {t('dashboard.teacherToolkit', 'Start with Ollie')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Link
            to={buildPath(primaryToolkitPath)}
            state={primaryToolkitState}
            className="teacher-card p-4 hover:shadow-teacher-lg transition-all group border-l-4 border-teacher-chalk"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teacher-chalk/10 group-hover:bg-teacher-chalk/20 transition-colors">
                <PrimaryToolkitIcon className="w-5 h-5 text-teacher-chalk" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-teacher-ink group-hover:text-teacher-chalk transition-colors">
                  {primaryToolkitTitle}
                </h4>
                <p className="text-xs text-teacher-inkLight truncate">
                  {primaryToolkitDesc}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          <Link
            to={buildPath('/teacher/audio-updates')}
            className="teacher-card p-4 hover:shadow-teacher-lg transition-all group border-l-4 border-teacher-gold"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teacher-gold/10 group-hover:bg-teacher-gold/20 transition-colors">
                <Mic className="w-5 h-5 text-teacher-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-teacher-ink group-hover:text-teacher-chalk transition-colors">
                  {t('nav.audioUpdates', 'Audio Updates')}
                </h4>
                <p className="text-xs text-teacher-inkLight truncate">
                  {t('dashboard.audioUpdatesDesc', 'Podcast-style updates for parents')}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          <Link
            to={buildPath('/teacher/sub-plans')}
            className="teacher-card p-4 hover:shadow-teacher-lg transition-all group border-l-4 border-teacher-sage"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teacher-sage/10 group-hover:bg-teacher-sage/20 transition-colors">
                <ClipboardList className="w-5 h-5 text-teacher-sage" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-teacher-ink group-hover:text-teacher-chalk transition-colors">
                  {t('nav.subPlans', 'Sub Plans')}
                </h4>
                <p className="text-xs text-teacher-inkLight truncate">
                  {t('dashboard.subPlansDesc', 'Ready-to-use substitute plans')}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          <Link
            to={buildPath('/teacher/iep-goals')}
            className="teacher-card p-4 hover:shadow-teacher-lg transition-all group border-l-4 border-teacher-plum"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teacher-plum/10 group-hover:bg-teacher-plum/20 transition-colors">
                <Target className="w-5 h-5 text-teacher-plum" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-teacher-ink group-hover:text-teacher-chalk transition-colors">
                  {t('nav.iepGoals', 'IEP Goals')}
                </h4>
                <p className="text-xs text-teacher-inkLight truncate">
                  {t('dashboard.iepGoalsDesc', 'SMART goals & accommodations')}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
        </div>
      </motion.div>

      {/* Recent Content - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-teacher-ink">
            {t('dashboard.recentContent')}
          </h2>
          {recentContent.length > 0 && (
            <Link to={buildPath('/teacher/content')} className="teacher-link text-sm">
              {t('dashboard.viewAll')}
            </Link>
          )}
        </div>

        {recentContent.length > 0 ? (
          <div className="teacher-card overflow-hidden">
            <div className="divide-y divide-teacher-ink/5">
              {recentContent.map((item) => {
                const config = contentTypeConfig[item.contentType] || contentTypeConfig.LESSON;
                const Icon = config.icon;
                // Route flashcard decks and quizzes to dedicated view pages
                const viewPath = item.contentType === 'FLASHCARD_DECK'
                  ? buildPath(`/teacher/flashcards/${item.id}`)
                  : item.contentType === 'QUIZ'
                    ? buildPath(`/teacher/quiz/${item.id}`)
                    : buildPath(`/teacher/content/${item.id}`);

                return (
                  <Link
                    key={item.id}
                    to={viewPath}
                    className="flex items-center gap-4 p-4 hover:bg-teacher-paper/50 transition-colors group"
                  >
                    <div className={`teacher-content-icon ${config.colorClass} flex-shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-teacher-ink truncate group-hover:text-teacher-chalk transition-colors">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-3 text-sm text-teacher-inkLight mt-0.5">
                        {item.subject && (
                          <span className="inline-flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {t(`content.subjects.${item.subject}`, { defaultValue: item.subject })}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.updatedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <span className={`
                      px-2 py-1 text-xs font-medium rounded-lg flex-shrink-0
                      ${item.status === 'PUBLISHED'
                        ? 'bg-teacher-sage/10 text-teacher-sage'
                        : 'bg-teacher-ink/5 text-teacher-inkLight'
                      }
                    `}>
                      {t(`content.status.${item.status}`)}
                    </span>
                    <ChevronRight className="w-5 h-5 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="teacher-card p-8 text-center">
            <div className="w-24 h-24 mx-auto mb-4 relative">
              <img
                src="/assets/images/landing/hero-ollie-teaching.png"
                alt="Ollie - Your AI Teaching Agent"
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="font-display text-lg font-semibold text-teacher-ink mb-2">
              {t('dashboard.readyToCreate')}
            </h3>
            <p className="text-teacher-inkLight mb-6 max-w-md mx-auto">
              {t('dashboard.createFirstDesc')}
            </p>
            <Link
              to={buildPath('/teacher/content/create')}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <span className="text-lg">+</span>
              {t('dashboard.createFirstContent')}
            </Link>
          </div>
        )}
      </motion.div>

      {/* Ollie's Tip - Only show if user has content */}
      {recentContent.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <div className="teacher-card teacher-accent-border p-5 bg-gradient-to-br from-teacher-gold/5 to-transparent">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 border-2 border-teacher-gold/20 bg-teacher-paper">
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-semibold text-teacher-ink text-base mb-1 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teacher-gold" />
                  {t('dashboard.ollieTip')}
                </h4>
                <p className="text-sm text-teacher-inkLight leading-relaxed">
                  {t('dashboard.tryAudioUpdates').split('Audio Updates')[0]}
                  <Link to={buildPath('/teacher/audio-updates')} className="text-teacher-chalk hover:underline font-medium">Audio Updates</Link>
                  {t('dashboard.tryAudioUpdates').split('Audio Updates')[1]}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default ClassicDashboardContent;
