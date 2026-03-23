/**
 * BentoDashboard Component
 *
 * The main bento grid dashboard that assembles all cards:
 * - HeroCreateCard (hero, 2x2)
 * - QuickActionCard for Quizzes and Flashcards
 * - ToolkitSection (full width row)
 * - UtilityCards for My Content, Templates, Downloads, Games
 */

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileQuestion,
  Layers,
  BookOpen,
  Layout,
  Download,
  Gamepad2,
  Compass,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useTeacherAuth } from '../../../context/TeacherAuthContext';
import { teacherAPI } from '../../../services/api/teacherAPI';
import { useTeacherFirstTimeExperience } from '../../../hooks/useTeacherFirstTimeExperience';
import BentoGrid from './BentoGrid';
import HeroCreateCard from './HeroCreateCard';
import QuickActionCard from './QuickActionCard';
import ToolkitSection from './ToolkitSection';
import UtilityCard from './UtilityCard';
import FeatureAnnouncementBanner from '../FeatureAnnouncementBanner';
import TeacherTutorial from '../TeacherTutorial';
import { TEACHER_AGENT_ENABLED } from '../../../constants/featureFlags';
const BentoDashboard = () => {
  const { t } = useTranslation('teacher');
  const { teacher, needsEmailVerification, resendVerificationLink } = useTeacherAuth();

  const [contentStats, setContentStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  // Tutorial refs for spotlight targets
  const heroCreateRef = useRef(null);
  const toolkitSectionRef = useRef(null);
  const brainstormCardRef = useRef(null);
  const discoverCardRef = useRef(null);

  // Tutorial state
  const {
    showTutorial,
    currentStep,
    nextStep,
    skipTutorial,
    completeTutorial,
    isLoaded: tutorialLoaded,
  } = useTeacherFirstTimeExperience(teacher?.id);

  const [tutorialActive, setTutorialActive] = useState(false);

  // Trigger tutorial for new teachers after data loads
  useEffect(() => {
    if (showTutorial && tutorialLoaded && !loading) {
      const timer = setTimeout(() => {
        setTutorialActive(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [showTutorial, tutorialLoaded, loading]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, recentRes] = await Promise.all([
        teacherAPI.getContentStats().catch(() => ({ success: false })),
        teacherAPI.getRecentContent(3).catch(() => ({ success: false })),
      ]);

      if (statsRes.success) {
        setContentStats(statsRes.data);
      }
      if (recentRes.success) {
        setRecentContent(recentRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle resend verification email
  const handleResendVerification = async () => {
    if (resendingEmail) return;
    try {
      setResendingEmail(true);
      await resendVerificationLink();
      setEmailResent(true);
      setTimeout(() => setEmailResent(false), 5000);
    } catch (err) {
      console.error('Failed to resend verification:', err);
    } finally {
      setResendingEmail(false);
    }
  };

  // Extract recent subjects for quick start chips
  const recentSubjects = recentContent
    .map(c => c.subject)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 3);

  // Content counts
  const lessonCount = contentStats?.byType?.LESSON || 0;
  const quizCount = contentStats?.byType?.QUIZ || 0;
  const flashcardCount = contentStats?.byType?.FLASHCARD_DECK || 0;
  const totalContent = lessonCount + quizCount + flashcardCount + (contentStats?.byType?.STUDY_GUIDE || 0);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning', 'Good morning');
    if (hour < 17) return t('dashboard.goodAfternoon', 'Good afternoon');
    return t('dashboard.goodEvening', 'Good evening');
  };

  return (
    <div className="space-y-6">
      {/* Welcome message */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2"
      >
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-teacher-ink">
          {getGreeting()}, {teacher?.firstName || 'Teacher'}!
        </h1>
        <p className="text-teacher-inkLight text-sm mt-1">
          {TEACHER_AGENT_ENABLED
            ? t('dashboard.agentSubtitle', 'Ask Ollie for a lesson, quiz, parent email, sub plan, or IEP draft.')
            : t('dashboard.subtitle', "Start with Weekly Prep, then let Ollie help you turn plans into classroom-ready materials.")}
        </p>
      </motion.div>

      {/* Email Verification Banner */}
      <AnimatePresence>
        {needsEmailVerification && !dismissedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-amber-800 text-sm">{t('dashboard.emailVerification.title', 'Verify Your Email')}</h4>
                <p className="text-sm text-amber-700 mt-1">
                  {t('dashboard.emailVerification.description', 'Please verify your email address to access all features.')}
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
                        {t('dashboard.emailVerification.sending', 'Sending...')}
                      </>
                    ) : emailResent ? (
                      <>
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-green-700">{t('dashboard.emailVerification.sent', 'Sent!')}</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {t('dashboard.emailVerification.resend', 'Resend verification')}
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

      {/* Main Bento Grid */}
      <BentoGrid>
        {/* Row 1: Hero Create + Quizzes + Flashcards */}
        <div ref={heroCreateRef} className="sm:col-span-2 lg:col-span-2 lg:row-span-2">
          <HeroCreateCard
            recentSubjects={recentSubjects}
            hasDraft={false}
            delay={0}
          />
        </div>

        <QuickActionCard
          title={t('nav.quiz', 'Quizzes')}
          subtitle={t('bento.quizzes.subtitle', 'AI-powered assessments')}
          count={quizCount}
          countLabel={t('bento.created', 'created')}
          icon={FileQuestion}
          to="/teacher/quiz"
          variant="quiz"
          delay={0.05}
        />

        <QuickActionCard
          title={t('nav.flashcards', 'Flashcards')}
          subtitle={t('bento.flashcards.subtitle', 'Study & memorize')}
          count={flashcardCount}
          countLabel={t('bento.decks', 'decks')}
          icon={Layers}
          to="/teacher/flashcards"
          variant="flashcard"
          delay={0.1}
        />

        {/* Row 2: Teacher Toolkit (full width) */}
        <div ref={toolkitSectionRef} className="col-span-full">
          <ToolkitSection delay={0.15} />
        </div>

        {/* Row 3: Utility Cards */}
        <UtilityCard
          title={t('nav.content', 'My Content')}
          subtitle={`${totalContent} ${t('bento.items', 'items')}`}
          icon={BookOpen}
          to="/teacher/content"
          iconBg="bg-teacher-chalk/10"
          iconColor="text-teacher-chalk"
          delay={0.2}
        />

        <UtilityCard
          title={t('nav.templates', 'Templates')}
          subtitle={t('bento.templates.subtitle', 'Save & reuse')}
          icon={Layout}
          to="/teacher/templates"
          iconBg="bg-teacher-plum/10"
          iconColor="text-teacher-plum"
          delay={0.25}
        />

        <UtilityCard
          title={t('nav.downloads', 'Downloads')}
          subtitle={t('bento.downloads.subtitle', 'Download content')}
          icon={Download}
          to="/teacher/downloads"
          iconBg="bg-teacher-sage/10"
          iconColor="text-teacher-sage"
          delay={0.3}
        />

        <UtilityCard
          title={t('nav.games', 'Games')}
          badge={t('sidebar.badges.new', 'New')}
          badgeVariant="new"
          subtitle={t('bento.games.subtitle', 'Interactive learning')}
          icon={Gamepad2}
          to="/teacher/games"
          iconBg="bg-teacher-terracotta/10"
          iconColor="text-teacher-terracotta"
          delay={0.35}
        />

        {/* Row 4: Discovery Features */}
        <div ref={brainstormCardRef}>
          <UtilityCard
            title={t('nav.brainstorm', 'Brainstorm')}
            badge={t('sidebar.badges.new', 'New')}
            badgeVariant="new"
            subtitle={t('bento.brainstorm.subtitle', 'AI planning assistant')}
            icon={Sparkles}
            to="/teacher/brainstorm"
            iconBg="bg-teacher-gold/10"
            iconColor="text-teacher-gold"
            delay={0.4}
          />
        </div>

        <div ref={discoverCardRef}>
          <UtilityCard
            title={t('nav.discover', 'Discover')}
            badge={t('sidebar.badges.new', 'New')}
            badgeVariant="new"
            subtitle={t('bento.discover.subtitle', 'Community content')}
            icon={Compass}
            to="/teacher/discover"
            iconBg="bg-teacher-chalk/10"
            iconColor="text-teacher-chalk"
            delay={0.45}
          />
        </div>

        <UtilityCard
          title={t('nav.myShared', 'My Shared')}
          subtitle={t('bento.myShared.subtitle', 'Shared content')}
          icon={Share2}
          to="/teacher/my-shared"
          iconBg="bg-teacher-plum/10"
          iconColor="text-teacher-plum"
          delay={0.5}
        />
      </BentoGrid>

      {/* Teacher Tutorial Overlay */}
      <TeacherTutorial
        isActive={tutorialActive}
        currentStep={currentStep}
        onNext={nextStep}
        onSkip={() => {
          setTutorialActive(false);
          skipTutorial();
        }}
        onComplete={() => {
          setTutorialActive(false);
          completeTutorial();
        }}
        targets={{
          heroCreate: heroCreateRef,
          toolkitSection: toolkitSectionRef,
          brainstormCard: brainstormCardRef,
          discoverCard: discoverCardRef,
        }}
      />
    </div>
  );
};

export default BentoDashboard;
