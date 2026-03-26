/**
 * BentoDashboard Component
 *
 * Tool-first dashboard. Teachers see concrete tools (Quiz, Flashcards,
 * Sub Plans, IEP Goals) with one-click access. Ollie chat is a secondary
 * utility card — discovered, not forced.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileQuestion,
  Layers,
  BookOpen,
  Gamepad2,
  Compass,
  Bot,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTeacherAuth } from '../../../context/TeacherAuthContext';
import { teacherAPI } from '../../../services/api/teacherAPI';
import { agentAPI } from '../../../services/api/agentAPI';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import { useTeacherFirstTimeExperience } from '../../../hooks/useTeacherFirstTimeExperience';
import BentoGrid from './BentoGrid';
import HeroCreateCard from './HeroCreateCard';
import QuickActionCard from './QuickActionCard';
import ToolkitSection from './ToolkitSection';
import UtilityCard from './UtilityCard';
import FeatureAnnouncementBanner from '../FeatureAnnouncementBanner';
import TeacherTutorial from '../TeacherTutorial';
import { getGenerationCount } from '../FirstGenerationCelebration';

const BentoDashboard = () => {
  const { t } = useTranslation('teacher');
  const { teacher, needsEmailVerification, resendVerificationLink } = useTeacherAuth();

  const [contentStats, setContentStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const { buildPath } = useLocalizedPath();
  const heroCreateRef = useRef(null);
  const toolkitSectionRef = useRef(null);
  const ollieCardRef = useRef(null);

  // Ollie nudge: show after 3+ generations if agent not set up
  const [showOllieNudge, setShowOllieNudge] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(() => {
    try { return localStorage.getItem('orbit_ollie_nudge_dismissed') === '1'; } catch { return false; }
  });

  useEffect(() => {
    if (nudgeDismissed) return;
    const count = getGenerationCount();
    if (count < 3) return;

    // Check if agent is already set up
    agentAPI.getAgent()
      .then(res => {
        const agent = res?.data?.agent || res?.agent;
        if (!agent?.onboardingComplete) {
          setShowOllieNudge(true);
        }
      })
      .catch(() => setShowOllieNudge(true));
  }, [nudgeDismissed]);

  const {
    showTutorial,
    currentStep,
    nextStep,
    skipTutorial,
    completeTutorial,
    isLoaded: tutorialLoaded,
  } = useTeacherFirstTimeExperience(teacher?.id);

  const [tutorialActive, setTutorialActive] = useState(false);

  useEffect(() => {
    if (showTutorial && tutorialLoaded && !loading) {
      const timer = setTimeout(() => setTutorialActive(true), 800);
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
      if (statsRes.success) setContentStats(statsRes.data);
      if (recentRes.success) setRecentContent(recentRes.data || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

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

  const recentSubjects = recentContent
    .map(c => c.subject)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 3);

  const lessonCount = contentStats?.byType?.LESSON || 0;
  const quizCount = contentStats?.byType?.QUIZ || 0;
  const flashcardCount = contentStats?.byType?.FLASHCARD_DECK || 0;
  const totalContent = lessonCount + quizCount + flashcardCount + (contentStats?.byType?.STUDY_GUIDE || 0);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning', 'Good morning');
    if (hour < 17) return t('dashboard.goodAfternoon', 'Good afternoon');
    return t('dashboard.goodEvening', 'Good evening');
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-2"
      >
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-teacher-ink">
          {getGreeting()}, {teacher?.firstName || 'Teacher'}!
        </h1>
        <p className="text-teacher-inkLight text-sm mt-1">
          Pick a tool below and create something for your classroom in under 60 seconds.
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
                <h4 className="font-semibold text-amber-800 text-sm">Verify Your Email</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Please verify your email address to access all features.
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <button
                    onClick={handleResendVerification}
                    disabled={resendingEmail || emailResent}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-900 disabled:opacity-50"
                  >
                    {resendingEmail ? 'Sending...' : emailResent ? 'Sent!' : 'Resend verification'}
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

      <FeatureAnnouncementBanner />

      {/* Ollie nudge — appears after 3+ generations if agent not set up */}
      <AnimatePresence>
        {showOllieNudge && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-xl bg-gradient-to-r from-teacher-chalk/8 to-teacher-gold/8 border border-teacher-chalk/15 p-4 flex items-center gap-4"
          >
            <div className="p-2.5 rounded-xl bg-teacher-chalk/10 flex-shrink-0">
              <Sparkles className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-teacher-ink">
                Ollie can remember your grade, subject, and preferences
              </p>
              <p className="text-xs text-teacher-inkLight mt-0.5">
                Set up your profile once and never re-enter them.
              </p>
            </div>
            <Link
              to={buildPath('/teacher/agent/setup')}
              className="flex-shrink-0 px-4 py-2 rounded-xl bg-teacher-chalk text-white text-sm font-semibold hover:bg-teacher-chalkLight transition-colors"
            >
              Set up Ollie
            </Link>
            <button
              onClick={() => {
                setShowOllieNudge(false);
                setNudgeDismissed(true);
                try { localStorage.setItem('orbit_ollie_nudge_dismissed', '1'); } catch {}
              }}
              className="flex-shrink-0 p-1 text-teacher-inkLight hover:text-teacher-ink transition-colors"
              aria-label="Dismiss"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Bento Grid */}
      <BentoGrid>
        {/* Row 1: Hero Create Lesson + Quiz + Flashcards */}
        <div ref={heroCreateRef} className="sm:col-span-2 lg:col-span-2 lg:row-span-2">
          <HeroCreateCard
            recentSubjects={recentSubjects}
            delay={0}
          />
        </div>

        <QuickActionCard
          title="Quizzes"
          subtitle="AI-powered assessments"
          count={quizCount}
          countLabel="created"
          icon={FileQuestion}
          to="/teacher/quiz"
          variant="quiz"
          delay={0.05}
        />

        <QuickActionCard
          title="Flashcards"
          subtitle="Study & review decks"
          count={flashcardCount}
          countLabel="decks"
          icon={Layers}
          to="/teacher/flashcards"
          variant="flashcard"
          delay={0.1}
        />

        {/* Row 2: Toolkit (Audio Updates, Sub Plans, IEP Goals) */}
        <div ref={toolkitSectionRef} className="col-span-full">
          <ToolkitSection delay={0.15} />
        </div>

        {/* Row 3: Ollie + Utility Cards */}
        <div ref={ollieCardRef}>
          <UtilityCard
            title="Chat with Ollie"
            subtitle="Your AI teaching partner"
            icon={Bot}
            to="/teacher/agent/chat"
            iconBg="bg-teacher-chalk/10"
            iconColor="text-teacher-chalk"
            delay={0.2}
          />
        </div>

        <UtilityCard
          title="My Content"
          subtitle={`${totalContent} items`}
          icon={BookOpen}
          to="/teacher/content"
          iconBg="bg-teacher-chalk/10"
          iconColor="text-teacher-chalk"
          delay={0.25}
        />

        <UtilityCard
          title="Games"
          badge="New"
          badgeVariant="new"
          subtitle="Interactive learning"
          icon={Gamepad2}
          to="/teacher/games"
          iconBg="bg-teacher-terracotta/10"
          iconColor="text-teacher-terracotta"
          delay={0.3}
        />

        <UtilityCard
          title="Discover"
          subtitle="Community content"
          icon={Compass}
          to="/teacher/discover"
          iconBg="bg-teacher-plum/10"
          iconColor="text-teacher-plum"
          delay={0.35}
        />
      </BentoGrid>

      {/* Tutorial */}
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
          brainstormCard: ollieCardRef,
        }}
      />
    </div>
  );
};

export default BentoDashboard;
