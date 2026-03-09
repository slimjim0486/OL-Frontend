/**
 * TeacherDashboardPage
 *
 * The main dashboard page for the teacher portal.
 * Uses the new bento grid layout by default with option to switch to classic view.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { agentAPI } from '../../services/api/agentAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { Bot, CalendarDays } from 'lucide-react';
import { SuggestionBox } from '../../components/SuggestionBox';

// Bento Dashboard Components
import TeacherLayoutBento from '../../components/teacher/TeacherLayoutBento';
import { BentoDashboard } from '../../components/teacher/bento';

// Agent Dashboard (behind feature flag)
import AgentDashboard from '../../components/teacher/agent/AgentDashboard';

// Classic Dashboard Components (for fallback/toggle)
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherTutorial from '../../components/teacher/TeacherTutorial';
import { useTeacherFirstTimeExperience } from '../../hooks/useTeacherFirstTimeExperience';
import ClassicDashboardContent from './ClassicDashboardContent';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';

// Feature flag for bento dashboard - default to true for new experience
const USE_BENTO_DASHBOARD = true;

const TeacherDashboardPage = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const primaryStartPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryStartState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the most useful artifact.' }
    : undefined;
  const PrimaryStartIcon = TEACHER_AGENT_ENABLED ? Bot : CalendarDays;

  // Local storage key for user preference
  const DASHBOARD_PREF_KEY = 'teacher_dashboard_style';

  // Check if user has a stored preference, otherwise use feature flag default
  const getInitialDashboardStyle = () => {
    try {
      const stored = localStorage.getItem(DASHBOARD_PREF_KEY);
      if (stored) {
        return stored === 'bento';
      }
    } catch (e) {
      // localStorage not available
    }
    return USE_BENTO_DASHBOARD;
  };

  const [useBentoDashboard, setUseBentoDashboard] = useState(getInitialDashboardStyle);
  // Check if teacher has completed agent onboarding
  const [showAgentDashboard, setShowAgentDashboard] = useState(false);
  const [agentBootstrapError, setAgentBootstrapError] = useState('');

  const checkAgentStatus = useCallback(async () => {
    if (!TEACHER_AGENT_ENABLED) {
      setShowAgentDashboard(false);
      setAgentBootstrapError('');
      return;
    }

    try {
      setAgentBootstrapError('');
      const res = await agentAPI.getAgent();
      setShowAgentDashboard(Boolean(res.agent?.onboardingComplete));
    } catch (err) {
      setShowAgentDashboard(false);
      if (err?.status === 404) {
        setAgentBootstrapError('');
        return;
      }
      setAgentBootstrapError('Could not load Ollie right now. You can keep working below or retry.');
    }
  }, []);

  useEffect(() => {
    checkAgentStatus();
  }, [checkAgentStatus]);

  // Toggle dashboard style (for future use with a toggle button)
  const toggleDashboardStyle = () => {
    const newStyle = !useBentoDashboard;
    setUseBentoDashboard(newStyle);
    try {
      localStorage.setItem(DASHBOARD_PREF_KEY, newStyle ? 'bento' : 'classic');
    } catch (e) {
      // localStorage not available
    }
  };

  // Render Agent Dashboard (feature flagged)
  if (TEACHER_AGENT_ENABLED && showAgentDashboard) {
    return (
      <TeacherLayoutBento>
        <AgentDashboard teacher={teacher} />
        <SuggestionBox variant="teacher" />
      </TeacherLayoutBento>
    );
  }

  // Render Bento Dashboard
  if (useBentoDashboard) {
    return (
      <TeacherLayoutBento>
        {agentBootstrapError && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-amber-900">{agentBootstrapError}</p>
              <button
                type="button"
                onClick={checkAgentStatus}
                className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
              >
                Retry Ollie
              </button>
            </div>
          </div>
        )}
        <BentoDashboard />

        {/* Floating Action Button for Mobile */}
        <Link
          to={buildPath(primaryStartPath)}
          state={primaryStartState}
          className="teacher-fab lg:hidden fixed bottom-6 right-6 z-20"
        >
          <PrimaryStartIcon className="w-6 h-6" />
        </Link>

        {/* Suggestion Box */}
        <SuggestionBox variant="teacher" />
      </TeacherLayoutBento>
    );
  }

  // Render Classic Dashboard (fallback)
  return (
    <ClassicDashboard
      agentBootstrapError={agentBootstrapError}
      onRetryAgentBootstrap={checkAgentStatus}
    />
  );
};

/**
 * ClassicDashboard Component
 *
 * The original sidebar-based dashboard layout.
 * Kept for users who prefer the classic view.
 */
const ClassicDashboard = ({ agentBootstrapError = '', onRetryAgentBootstrap }) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, quota, needsEmailVerification, resendVerificationLink } = useTeacherAuth();
  const primaryStartPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryStartState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the most useful artifact.' }
    : undefined;
  const PrimaryStartIcon = TEACHER_AGENT_ENABLED ? Bot : CalendarDays;
  const primaryStartLabel = TEACHER_AGENT_ENABLED
    ? t('dashboard.askOllie', 'Ask Ollie')
    : t('dashboard.planMyWeek', 'Plan My Week');
  const [contentStats, setContentStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [starterTemplates, setStarterTemplates] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [dashboardLoadError, setDashboardLoadError] = useState('');
  const [resendingEmail, setResendingEmail] = useState(false);
  const [emailResent, setEmailResent] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  // Tutorial refs for spotlight targets
  const statsCardsRef = useRef(null);
  const createButtonRef = useRef(null);
  const creditsDisplayRef = useRef(null);
  const toolkitSectionRef = useRef(null);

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
    if (showTutorial && tutorialLoaded && !loadingStats) {
      const timer = setTimeout(() => {
        setTutorialActive(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [showTutorial, tutorialLoaded, loadingStats]);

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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoadingStats(true);
      setDashboardLoadError('');
      const [statsRes, recentRes, templatesRes, startersRes] = await Promise.all([
        teacherAPI.getContentStats().catch(() => ({ success: false })),
        teacherAPI.getRecentContent(5).catch(() => ({ success: false })),
        teacherAPI.listTemplates({ limit: 4 }).catch(() => ({ success: false })),
        teacherAPI.getStarterTemplates().catch(() => ({ success: false })),
      ]);

      if (statsRes.success) {
        setContentStats(statsRes.data);
      }
      if (recentRes.success) {
        setRecentContent(recentRes.data);
      }
      if (templatesRes.success) {
        setTemplates(templatesRes.data || []);
      }
      if (startersRes.success) {
        setStarterTemplates(startersRes.data || []);
      }

      const results = [statsRes, recentRes, templatesRes, startersRes];
      const successCount = results.filter((result) => result.success).length;
      if (successCount === 0) {
        setDashboardLoadError('Could not load your dashboard right now. You can keep working or retry.');
      } else if (successCount < results.length) {
        setDashboardLoadError('Some dashboard sections did not load. You can keep working or retry.');
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setDashboardLoadError('Could not load your dashboard right now. You can keep working or retry.');
    } finally {
      setLoadingStats(false);
    }
  };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning');
    if (hour < 17) return t('dashboard.goodAfternoon');
    return t('dashboard.goodEvening');
  };

  return (
    <TeacherLayout
      title={`${getGreeting()}, ${teacher?.firstName || 'Teacher'}!`}
      subtitle={TEACHER_AGENT_ENABLED
        ? t('dashboard.agentSubtitle', 'Ask Ollie for a lesson, quiz, parent email, sub plan, or IEP draft.')
        : t('dashboard.subtitle')}
      headerActions={
        <Link
          ref={createButtonRef}
          to={buildPath(primaryStartPath)}
          state={primaryStartState}
          className="teacher-btn-primary inline-flex items-center gap-2 text-sm"
        >
          <PrimaryStartIcon className="w-4 h-4" />
          {primaryStartLabel}
        </Link>
      }
    >
      {agentBootstrapError && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-amber-900">{agentBootstrapError}</p>
            <button
              type="button"
              onClick={onRetryAgentBootstrap}
              className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Retry Ollie
            </button>
          </div>
        </div>
      )}
      {dashboardLoadError && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-amber-900">{dashboardLoadError}</p>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Retry dashboard
            </button>
          </div>
        </div>
      )}
      <ClassicDashboardContent
        contentStats={contentStats}
        recentContent={recentContent}
        templates={templates}
        starterTemplates={starterTemplates}
        loadingStats={loadingStats}
        quota={quota}
        teacher={teacher}
        needsEmailVerification={needsEmailVerification}
        dismissedBanner={dismissedBanner}
        setDismissedBanner={setDismissedBanner}
        resendingEmail={resendingEmail}
        emailResent={emailResent}
        handleResendVerification={handleResendVerification}
        statsCardsRef={statsCardsRef}
        creditsDisplayRef={creditsDisplayRef}
        toolkitSectionRef={toolkitSectionRef}
      />

      {/* Floating Action Button for Mobile */}
      <Link
        to={buildPath(primaryStartPath)}
        state={primaryStartState}
        className="teacher-fab lg:hidden fixed bottom-6 right-6"
      >
        <PrimaryStartIcon className="w-6 h-6" />
      </Link>

      {/* Suggestion Box */}
      <SuggestionBox variant="teacher" />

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
          statsCards: statsCardsRef,
          createButton: createButtonRef,
          creditsDisplay: creditsDisplayRef,
          toolkitSection: toolkitSectionRef,
        }}
      />
    </TeacherLayout>
  );
};

export default TeacherDashboardPage;
