import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu, Loader2, Calendar, ChevronDown, Shield, Clock, Plus } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentChatInterface from '../../components/teacher/agent/AgentChatInterface';
import SessionSidebar from '../../components/teacher/agent/SessionSidebar';
import ContentPanel from '../../components/teacher/agent/ContentPanel';
import ApprovalSuccessModal from '../../components/teacher/agent/ApprovalSuccessModal';
import LessonReviewModal from '../../components/teacher/agent/LessonReviewModal';
import { agentAPI } from '../../services/api/agentAPI';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { detectPlannerNavigationIntent } from '../../utils/plannerNavigationIntent';

const AUTONOMY_OPTIONS = [
  {
    value: 'COACH',
    label: 'Coach',
    description: 'Suggestions only. You decide what to apply.',
  },
  {
    value: 'PLANNER',
    label: 'Planner',
    description: 'I draft daily/weekly plans for you to approve.',
  },
  {
    value: 'AUTOPILOT',
    label: 'Autopilot',
    description: 'Auto-generate Weekly Prep on your schedule. You still review and approve.',
  },
];

const DAY_OPTIONS = [
  { value: 'SUNDAY', label: 'Sunday' },
  { value: 'MONDAY', label: 'Monday' },
  { value: 'TUESDAY', label: 'Tuesday' },
  { value: 'WEDNESDAY', label: 'Wednesday' },
  { value: 'THURSDAY', label: 'Thursday' },
  { value: 'FRIDAY', label: 'Friday' },
  { value: 'SATURDAY', label: 'Saturday' },
];

const FALLBACK_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
];

function getTimeZoneOptions() {
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.supportedValuesOf === 'function') {
      const values = Intl.supportedValuesOf('timeZone');
      if (Array.isArray(values) && values.length) return values;
    }
  } catch {
    // ignore
  }
  return FALLBACK_TIMEZONES;
}

function formatInTimeZone(iso, tz) {
  if (!iso) return '';
  try {
    const dt = new Date(iso);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz || 'America/New_York',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(dt);
  } catch {
    return '';
  }
}

const NAV_ACTION_RE =
  /\b(?:take me to|go to|open(?: up)?(?:\s+(?:it|that|this|the|my|to|me|page|tab|screen|view|quiz|flashcards?|cards?))?|show(?: me)?|bring me to|bring me over to|navigate to|navigate me to|head to|jump to|pull up|send me to|get me to|launch|route me to|drop me in|move me to|pop open|redirect me to)\b/;
const DEFERRED_NAV_RE =
  /\b(?:when|once|after|as soon as)\b[\s\S]{0,60}\b(?:done|ready|finish(?:ed)?|complete(?:d)?)\b/;
const PAGE_CONTEXT_RE = /\b(?:page|tab|screen|view|hub|section|there)\b/;
const NON_NAV_CONTENT_RE = /\b(?:example|examples|idea|ideas|template|templates|tips?|guide|guides)\b/;
const QUIZ_TARGET_RE =
  /\b(?:quiz(?:zes)?|test|assessment|exit ticket|question set|practice quiz|quiz page|quiz tab)\b/;
const LESSON_TARGET_RE =
  /\b(?:lesson(?:s)?|lesson plan|lesson page|lesson tab|content editor)\b/;
const FLASHCARD_TARGET_RE =
  /\b(?:flashcards?|flash cards?|study cards?|review cards?|flashcard deck|study deck|vocab(?:ulary)? cards?|card set|flashcards? page|flashcards? tab)\b/;
const IEP_TARGET_RE =
  /\b(?:iep(?:\s+goal(?:s)?)?|individualized?\s+education\s+plan(?:\s+goal(?:s)?)?|special\s+ed(?:ucation)?\s+goal(?:s)?)\b/;
const SUBPLAN_TARGET_RE =
  /\b(?:sub(?:stitute)?\s+plan(?:s)?|sub\s+plan(?:s)?|coverage\s+plan(?:s)?|absence\s+plan(?:s)?)\b/;
const OPEN_WEEKLY_PREP_NEW_SESSION_PREFILL =
  'Help me plan my week with Ollie first, then open Weekly Prep.';
const WEEKLY_PREP_DISCUSSION_PROMPT_TYPES = new Set([
  'coach_weekly_prep_prompt',
  'planner_weekly_prep_prompt',
]);

function detectDirectNavigationTarget(content, plannerIntent) {
  if (plannerIntent?.isNavigation) return 'weekly_prep';

  const normalized = String(content || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const hasActionCue = NAV_ACTION_RE.test(normalized) || DEFERRED_NAV_RE.test(normalized);
  const hasPageCue = PAGE_CONTEXT_RE.test(normalized);
  if (NON_NAV_CONTENT_RE.test(normalized) && !hasPageCue) return null;
  if (!normalized || (!hasActionCue && !hasPageCue)) return null;

  if (LESSON_TARGET_RE.test(normalized)) return 'lesson';
  if (QUIZ_TARGET_RE.test(normalized)) return 'quiz';
  if (FLASHCARD_TARGET_RE.test(normalized)) return 'flashcards';
  if (IEP_TARGET_RE.test(normalized)) return 'iep';
  if (SUBPLAN_TARGET_RE.test(normalized)) return 'sub_plan';
  return null;
}

const AgentChatPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  const [agent, setAgent] = useState(null);
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [autonomyMenuOpen, setAutonomyMenuOpen] = useState(false);
  const [autopilotModalOpen, setAutopilotModalOpen] = useState(false);
  const [savingAutonomy, setSavingAutonomy] = useState(false);
  const [autopilotStatus, setAutopilotStatus] = useState(null);
  const [autopilotStatusLoading, setAutopilotStatusLoading] = useState(false);
  const [inputPrefillDraft, setInputPrefillDraft] = useState(null);
  const [lessonReviewModalOpen, setLessonReviewModalOpen] = useState(false);
  const [lessonReviewRefreshing, setLessonReviewRefreshing] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelActionResult, setPanelActionResult] = useState(null);
  const [approvalModal, setApprovalModal] = useState({ open: false, type: null, title: null, contentId: null });
  const ensureSessionPromiseRef = useRef(null);
  const calendarNavigationInFlightRef = useRef(false);
  const inputBarRef = useRef(null);
  const [autopilotForm, setAutopilotForm] = useState(() => {
    let tz = 'America/New_York';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
    } catch {
      // ignore
    }
    return { preferredPlanningDay: 'SUNDAY', preferredDeliveryTime: '07:00', timezone: tz };
  });
  const timeZoneOptions = useMemo(() => getTimeZoneOptions(), []);

  // Redirect to setup if onboarding not complete
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const res = await agentAPI.getAgent();
        const data = res?.data ?? res;
        setAgent(data?.agent || null);
        if (data.setupRequired || data.agent?.setupStatus !== 'FULLY_SETUP') {
          navigate(buildPath('/teacher/agent/setup'), { replace: true });
          return;
        }
      } catch {
        // No agent profile yet — send to setup
        navigate(buildPath('/teacher/agent/setup'), { replace: true });
        return;
      }
      setCheckingOnboarding(false);
    };
    checkOnboarding();
  }, [navigate, buildPath]);

  const refreshAgent = useCallback(async () => {
    try {
      const res = await agentAPI.getAgent();
      const data = res?.data ?? res;
      setAgent(data?.agent || null);
    } catch {
      // ignore
    }
  }, []);

  const refreshAutopilotStatus = useCallback(async () => {
    setAutopilotStatusLoading(true);
    try {
      const res = await agentAPI.getAutopilotStatus();
      const data = res?.data ?? res;
      setAutopilotStatus(data || null);
    } catch {
      setAutopilotStatus(null);
    } finally {
      setAutopilotStatusLoading(false);
    }
  }, []);

  // Load sessions list
  const loadSessions = useCallback(async () => {
    try {
      setSessionsLoading(true);
      const res = await agentAPI.getSessions({ limit: 50 });
      const data = res?.data ?? res;
      const nextSessions = data?.sessions || [];
      setSessions(nextSessions);
      return nextSessions;
    } catch {
      // fail silently
      return [];
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const ensureSession = useCallback(async () => {
    if (session?.id) return session;
    if (ensureSessionPromiseRef.current) {
      return ensureSessionPromiseRef.current;
    }
    ensureSessionPromiseRef.current = (async () => {
      try {
        const res = await agentAPI.createSession();
        const data = res?.data ?? res;
        const createdSession = data?.session || null;
        if (!createdSession?.id) return null;
        setSession(createdSession);
        setSessions((prev) => {
          const current = Array.isArray(prev) ? prev : [];
          return [createdSession, ...current.filter((item) => item.id !== createdSession.id)];
        });
        navigate(buildPath(`/teacher/agent/chat/${createdSession.id}`), { replace: true });
        return createdSession;
      } catch {
        return null;
      } finally {
        ensureSessionPromiseRef.current = null;
      }
    })();

    return ensureSessionPromiseRef.current;
  }, [session, navigate, buildPath]);

  const currentAutonomy = (agent?.planningAutonomy || 'COACH');
  const currentAutonomyLabel = useMemo(() => {
    const match = AUTONOMY_OPTIONS.find((o) => o.value === currentAutonomy);
    return match?.label || 'Coach';
  }, [currentAutonomy]);

  const setAutonomyMode = useCallback(async (mode) => {
    if (!agent || savingAutonomy) return;
    if (mode === 'AUTOPILOT') {
      // Require explicit consent + schedule details before enabling
      setAutopilotForm((prev) => {
        const rawDay = agent.preferredPlanningDay || prev.preferredPlanningDay || 'SUNDAY';
        const rawTime = agent.preferredDeliveryTime || prev.preferredDeliveryTime || '07:00';
        const rawTz = agent.timezone || prev.timezone || 'America/New_York';
        return {
          preferredPlanningDay: String(rawDay).toUpperCase(),
          preferredDeliveryTime: String(rawTime),
          timezone: String(rawTz),
        };
      });
      setAutopilotModalOpen(true);
      void refreshAutopilotStatus();
      setAutonomyMenuOpen(false);
      return;
    }

    setSavingAutonomy(true);
    try {
      const res = await agentAPI.updateIdentity({
        planningAutonomy: mode,
        planningAutonomyAcknowledged: true,
      });
      const data = res?.data ?? res;
      setAgent(data?.agent || agent);
    } catch {
      // ignore
    } finally {
      setSavingAutonomy(false);
      setAutonomyMenuOpen(false);
    }
  }, [agent, savingAutonomy]);

  const confirmEnableAutopilot = useCallback(async () => {
    if (!agent || savingAutonomy) return;
    const day = String(autopilotForm.preferredPlanningDay || '').trim().toUpperCase();
    const time = String(autopilotForm.preferredDeliveryTime || '').trim();
    const tz = String(autopilotForm.timezone || '').trim();
    if (!day || !time || !tz) return;

    setSavingAutonomy(true);
    try {
      const res = await agentAPI.updateIdentity({
        planningAutonomy: 'AUTOPILOT',
        planningAutonomyAcknowledged: true,
        preferredPlanningDay: day,
        preferredDeliveryTime: time,
        timezone: tz,
      });
      const data = res?.data ?? res;
      setAgent(data?.agent || agent);
      void refreshAutopilotStatus();
      setAutopilotModalOpen(false);
      setAutonomyMenuOpen(false);
    } catch {
      // ignore
    } finally {
      setSavingAutonomy(false);
    }
  }, [agent, autopilotForm, savingAutonomy]);

  useEffect(() => {
    if (!autopilotModalOpen) return;
    void refreshAutopilotStatus();
  }, [autopilotModalOpen, refreshAutopilotStatus]);

  // Load an existing session (only after onboarding check passes)
  useEffect(() => {
    if (checkingOnboarding) return;
    let cancelled = false;

    const init = async () => {
      setIsLoading(true);
      try {
        const availableSessions = await loadSessions();
        if (cancelled) return;

        if (!sessionId) {
          const mostRecentSession = availableSessions?.[0];
          if (mostRecentSession?.id) {
            setSession(null);
            navigate(buildPath(`/teacher/agent/chat/${mostRecentSession.id}`), { replace: true });
          } else {
            setSession(null);
          }
          return;
        }

        try {
          const res = await agentAPI.getSession(sessionId);
          const data = res?.data ?? res;
          if (!cancelled) {
            setSession(data?.session || null);
          }
        } catch {
          const fallbackSession = (availableSessions || []).find((s) => s.id !== sessionId) || null;
          if (fallbackSession?.id) {
            setSession(null);
            navigate(buildPath(`/teacher/agent/chat/${fallbackSession.id}`), { replace: true });
          } else {
            setSession(null);
            navigate(buildPath('/teacher/agent/chat'), { replace: true });
          }
        }
      } catch {
        if (!cancelled) {
          setSession(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [sessionId, navigate, buildPath, loadSessions, checkingOnboarding]);

  // Send initial message from dashboard navigation
  useEffect(() => {
    const msg = location.state?.initialMessage;
    if (msg && !isSending) {
      handleSendMessage(msg);
      // Clear the state so it doesn't resend
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [session?.id, location.state?.initialMessage]);

  const handleSendMessage = async (content) => {
    const normalizedContent = String(content || '').trim();
    if (isSending || !normalizedContent) return;
    const navigationIntent = detectPlannerNavigationIntent(normalizedContent);
    const directNavigationTarget = detectDirectNavigationTarget(normalizedContent, navigationIntent);
    const activeSession = await ensureSession();
    if (!activeSession?.id) return;

    // Optimistic user message
    const userMsg = { id: `tmp-${Date.now()}`, role: 'user', content: normalizedContent, createdAt: new Date().toISOString() };
    setSession((prev) => {
      const base = prev?.id === activeSession.id ? prev : activeSession;
      return {
        ...base,
        messages: [...(base?.messages || []), userMsg],
      };
    });
    setIsSending(true);

    try {
      const res = await agentAPI.sendMessage(activeSession.id, normalizedContent);
      const data = res?.data ?? res;
      const rawAssistantMessage = data.message || 'Got it!';
      const assistantActionType = data?.actionResult?.type || '';
      const isWeeklyPrepDiscussionPrompt = WEEKLY_PREP_DISCUSSION_PROMPT_TYPES.has(assistantActionType);
      const isFollowUpPrompt =
        assistantActionType === 'lesson_followup_prompt' ||
        assistantActionType === 'quiz_followup_prompt' ||
        assistantActionType === 'flashcards_followup_prompt' ||
        assistantActionType === 'sub_plan_followup_prompt' ||
        assistantActionType === 'iep_followup_prompt';
      const ACTION_NAV_MAP = {
        weekly_prep: 'weekly_prep',
        audio: 'audio',
        communications: 'communications',
        // lesson, quiz, flashcards, iep, sub_plan: content now stays inline in chat
      };
      const actionNavigationTarget = ACTION_NAV_MAP[assistantActionType] || null;
      const resolvedNavigationTarget =
        directNavigationTarget === 'weekly_prep'
          ? (isWeeklyPrepDiscussionPrompt ? actionNavigationTarget : 'weekly_prep')
          : isFollowUpPrompt
            ? null
            : (directNavigationTarget || actionNavigationTarget);
      const REDIRECT_MESSAGES = {
        weekly_prep: t('agent.chat.calendarRedirecting', 'Opening your calendar now.'),
        audio: t('agent.chat.audioRedirecting', 'Opening Audio Updates now.'),
        communications: t('agent.chat.communicationsRedirecting', 'Opening Communications now.'),
      };
      const forcedAssistantMessage = REDIRECT_MESSAGES[resolvedNavigationTarget] || null;
      // When multiple content items are generated, store them in _multi format
      // so AgentMessageBubble can render multiple cards
      const multiResults = data.actionResults && data.actionResults.length > 1;
      const storedActionResult = multiResults
        ? { _multi: true, primary: data.actionResult, items: data.actionResults }
        : data.actionResult;
      const assistantMsg = {
        id: data.messageId || `assistant-${Date.now()}`,
        role: 'assistant',
        content: forcedAssistantMessage || rawAssistantMessage,
        actionResult: storedActionResult,
        actionResults: data.actionResults,
        suggestedReplies: data.suggestedReplies || [],
        createdAt: new Date().toISOString(),
      };
      setSession((prev) => {
        const base = prev?.id === activeSession.id ? prev : activeSession;
        return {
          ...base,
          messages: [...(base?.messages || []).filter((m) => m.id !== userMsg.id), userMsg, assistantMsg],
          title: data.sessionTitle || base?.title,
        };
      });

      if (resolvedNavigationTarget === 'weekly_prep') {
        void handleTakeToCalendar(assistantMsg.actionResult || null, {
          preferFreshPrep: navigationIntent.forceFresh,
        });
      } else if (resolvedNavigationTarget === 'audio') {
        navigate(buildPath('/teacher/audio-updates'));
      } else if (resolvedNavigationTarget === 'communications') {
        const tab = assistantMsg.actionResult?.content?.tab;
        navigate(buildPath('/teacher/communications'), tab ? { state: { tab } } : undefined);
      }

      // Auto-open content panel for generated content (not navigation/redirects)
      if (data.actionResult && !resolvedNavigationTarget) {
        const firstAr = data.actionResult;
        const c = firstAr.content;
        const isGenerated = c && !c.missingFields && !c.prefillingSource && !c.options &&
          (c.title || c.questions || c.cards || c.goals || c.comments || c.sections || c.body);
        if (isGenerated) {
          setPanelActionResult(firstAr);
          setPanelOpen(true);
        }
      }

      // Update sidebar list immediately (loadSessions will also refresh from server)
      if (data.sessionTitle) {
        setSessions((prev) =>
          (prev || []).map((s) => (s.id === activeSession.id ? { ...s, title: data.sessionTitle } : s))
        );
      }
      loadSessions();
      if (normalizedContent.toLowerCase().startsWith('/mode')) {
        refreshAgent();
      }
    } catch {
      const errMsg = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: t('agent.chat.error', 'Something went wrong. Please try again.'),
        createdAt: new Date().toISOString(),
      };
      setSession((prev) => {
        const base = prev?.id === activeSession.id ? prev : activeSession;
        return {
          ...base,
          messages: [...(base?.messages || []), errMsg],
        };
      });
    } finally {
      setIsSending(false);
    }
  };

  const handlePrefillMessage = useCallback((template) => {
    const text = String(template || '');
    if (!text) return;
    setInputPrefillDraft((prev) => ({
      text,
      token: (prev?.token || 0) + 1,
    }));
    void ensureSession();
  }, [ensureSession]);

  const handleOpenLessonReview = useCallback(async () => {
    if (isSending) return;
    const activeSession = await ensureSession();
    if (!activeSession?.id) return;
    setLessonReviewModalOpen(true);
  }, [ensureSession, isSending]);

  const refreshCurrentSession = useCallback(async (id) => {
    if (!id) return;
    setLessonReviewRefreshing(true);
    try {
      const res = await agentAPI.getSession(id);
      const data = res?.data ?? res;
      setSession(data?.session || null);
      loadSessions();
    } catch {
      // ignore
    } finally {
      setLessonReviewRefreshing(false);
    }
  }, [loadSessions]);

  const handleTakeToCalendar = useCallback(async (actionResult, opts = {}) => {
    const preferFreshPrep = Boolean(opts?.preferFreshPrep);
    if (calendarNavigationInFlightRef.current) return;
    calendarNavigationInFlightRef.current = true;

    try {
      localStorage.setItem('weeklyPrepViewMode', 'calendar');
    } catch {
      // ignore
    }

    try {
      const prepId = actionResult?.type === 'weekly_prep'
        ? (actionResult?.contentId || actionResult?.content?.prepId)
        : null;
      if (prepId) {
        navigate(buildPath(`/teacher/agent/weekly-prep/${prepId}`));
        return;
      }

      if (!preferFreshPrep) {
        try {
          const res = await agentAPI.getWeeklyPreps({ limit: 1 });
          const data = res?.data ?? res;
          const latestPrep =
            data?.weeklyPreps?.[0] ||
            data?.preps?.[0] ||
            data?.items?.[0] ||
            null;
          if (latestPrep?.id) {
            navigate(buildPath(`/teacher/agent/weekly-prep/${latestPrep.id}`));
            return;
          }
        } catch {
          // ignore
        }
      }

      // Don't auto-create a new weekly prep from chat navigation.
      // On free tiers this can accidentally consume the single free week. Let the user
      // opt-in explicitly from the Weekly Prep hub.
      navigate(buildPath('/teacher/agent/weekly-prep'));
    } finally {
      calendarNavigationInFlightRef.current = false;
    }
  }, [navigate, buildPath]);

  const handleOpenWeeklyPrep = useCallback(async () => {
    try {
      localStorage.setItem('weeklyPrepViewMode', 'calendar');
    } catch {
      // ignore
    }

    try {
      const res = await agentAPI.getWeeklyPreps({ limit: 1 });
      const data = res?.data ?? res;
      const latestPrep =
        data?.weeklyPreps?.[0] ||
        data?.preps?.[0] ||
        data?.items?.[0] ||
        null;
      if (latestPrep?.id) {
        navigate(buildPath(`/teacher/agent/weekly-prep/${latestPrep.id}`));
        return;
      }
    } catch {
      // ignore and fallback
    }

    navigate(buildPath('/teacher/agent/weekly-prep'));
  }, [navigate, buildPath]);

  const hasReviewedWithAgentInSession = useMemo(
    () => Array.isArray(session?.messages) && session.messages.some((msg) => msg?.role === 'assistant'),
    [session?.messages]
  );

  const handleOpenWeeklyPrepClick = useCallback(() => {
    if (!hasReviewedWithAgentInSession) {
      handlePrefillMessage(OPEN_WEEKLY_PREP_NEW_SESSION_PREFILL);
      return;
    }
    void handleOpenWeeklyPrep();
  }, [hasReviewedWithAgentInSession, handlePrefillMessage, handleOpenWeeklyPrep]);

  const handleApproveAction = async (actionResult) => {
    if (!actionResult) return;

    // Weekly prep: primary action is "open"
    if (actionResult.type === 'weekly_prep') {
      await handleTakeToCalendar(actionResult);
      return;
    }

    const interactionId = actionResult.interactionId;
    let createdContentId = null;
    if (interactionId) {
      try {
        const feedbackResponse = await agentAPI.sendFeedback({
          interactionId,
          contentId: actionResult.contentId,
          type: 'approval',
          contentType: actionResult.type,
          generatedContent: actionResult.content,
        });
        createdContentId = feedbackResponse?.createdContentId || null;
      } catch {
        // ignore feedback failures (should not block chat)
      }
    }

    const matchesActionResult = (candidate) => {
      if (!candidate || !actionResult) return false;
      if (actionResult.interactionId && candidate.interactionId) {
        return candidate.interactionId === actionResult.interactionId;
      }
      if (actionResult.contentId && candidate.contentId) {
        return candidate.contentId === actionResult.contentId && candidate.type === actionResult.type;
      }
      return false;
    };

    const markApproved = (candidate) => {
      if (!matchesActionResult(candidate)) return candidate;
      return {
        ...candidate,
        isApproved: true,
        approvedContentId: createdContentId || candidate.approvedContentId || null,
      };
    };

    setSession((prev) => {
      if (!prev?.messages?.length) return prev;

      let hasChanges = false;
      const nextMessages = prev.messages.map((message) => {
        let messageChanged = false;
        let nextMessage = message;

        if (Array.isArray(message.actionResults) && message.actionResults.length > 0) {
          const nextActionResults = message.actionResults.map((item) => {
            const nextItem = markApproved(item);
            if (nextItem !== item) {
              hasChanges = true;
              messageChanged = true;
            }
            return nextItem;
          });

          if (messageChanged) {
            nextMessage = {
              ...nextMessage,
              actionResults: nextActionResults,
            };
          }
        }

        if (message.actionResult?._multi && Array.isArray(message.actionResult.items)) {
          const nextItems = message.actionResult.items.map((item) => {
            const nextItem = markApproved(item);
            if (nextItem !== item) {
              hasChanges = true;
              messageChanged = true;
            }
            return nextItem;
          });
          const nextPrimary = markApproved(message.actionResult.primary);
          if (nextPrimary !== message.actionResult.primary) {
            hasChanges = true;
            messageChanged = true;
          }

          if (messageChanged) {
            nextMessage = {
              ...nextMessage,
              actionResult: {
                ...message.actionResult,
                primary: nextPrimary,
                items: nextItems,
              },
            };
          }
        } else if (message.actionResult) {
          const nextActionResult = markApproved(message.actionResult);
          if (nextActionResult !== message.actionResult) {
            hasChanges = true;
            nextMessage = {
              ...nextMessage,
              actionResult: nextActionResult,
            };
          }
        }

        return nextMessage;
      });

      return hasChanges
        ? {
            ...prev,
            messages: nextMessages,
          }
        : prev;
    });

    setPanelActionResult((prev) => {
      if (!matchesActionResult(prev)) return prev;
      return {
        ...prev,
        isApproved: true,
        approvedContentId: createdContentId || prev?.approvedContentId || null,
      };
    });

    // Close content panel and show success modal
    setPanelOpen(false);
    const title = actionResult.content?.title || actionResult.content?.subject || actionResult.preview || 'Untitled';
    setApprovalModal({ open: true, type: actionResult.type, title, contentId: createdContentId });
  };

  const handleViewApprovedAction = useCallback((actionResult) => {
    const approvedContentId = actionResult?.approvedContentId || null;
    navigate(
      approvedContentId
        ? buildPath(`/teacher/content/${approvedContentId}`)
        : buildPath('/teacher/content')
    );
  }, [navigate, buildPath]);

  const handleEditAction = async (actionResult) => {
    if (!actionResult) return;
    const note = window.prompt(
      t('agent.actions.editPrompt', 'What would you like to change?'),
      ''
    );
    if (!note) return;
    await handleSendMessage(`Please revise the ${actionResult.type} with: ${note}`);
  };

  const handleRegenerateAction = async (actionResult) => {
    if (!actionResult) return;
    const note = window.prompt(
      t('agent.actions.regenPrompt', 'Optional: what should I change when regenerating?'),
      ''
    );

    const interactionId = actionResult.interactionId;
    if (interactionId) {
      try {
        await agentAPI.sendFeedback({
          interactionId,
          contentId: actionResult.contentId,
          type: 'regeneration',
          feedbackNote: note || undefined,
          contentType: actionResult.type,
        });
      } catch {
        // ignore
      }
    }

    const suffix = note ? ` (change: ${note})` : '';
    await handleSendMessage(`Regenerate the ${actionResult.type}${suffix}.`);
  };

  const handleOpenContentPanel = useCallback((actionResult) => {
    if (!actionResult) return;
    setPanelActionResult(actionResult);
    setPanelOpen(true);
  }, []);

  const handleCloseContentPanel = useCallback(() => {
    setPanelOpen(false);
  }, []);

  const handlePanelFollowUp = useCallback((text) => {
    setPanelOpen(false);
    handleSendMessage(text);
  }, []);

  const handleNewSession = async () => {
    try {
      const res = await agentAPI.createSession();
      const data = res?.data ?? res;
      setSession(data?.session);
      setSidebarOpen(false);
      if (data?.session?.id) {
        navigate(buildPath(`/teacher/agent/chat/${data.session.id}`));
      } else {
        navigate(buildPath('/teacher/agent/chat'));
      }
      loadSessions();
    } catch {
      // fail silently
    }
  };

  const handleSelectSession = (id) => {
    setSidebarOpen(false);
    navigate(buildPath(`/teacher/agent/chat/${id}`));
  };

  const handleDeleteSession = async (id) => {
    try {
      await agentAPI.deleteSession(id);
      const remainingSessions = (sessions || []).filter((s) => s.id !== id);
      setSessions(remainingSessions);
      if (session?.id === id) {
        setSession(null);
        const nextSession = remainingSessions[0];
        if (nextSession?.id) {
          navigate(buildPath(`/teacher/agent/chat/${nextSession.id}`), { replace: true });
        } else {
          navigate(buildPath('/teacher/agent/chat'), { replace: true });
        }
      }
    } catch {
      // fail silently
    }
  };

  if (checkingOnboarding) {
    return (
      <TeacherLayout hideBreadcrumbs noPadding hideFooter>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout hideBreadcrumbs noPadding maxWidth="full" hideFooter>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden lg:block flex-shrink-0 h-full min-h-0">
          <SessionSidebar
            sessions={sessions}
            currentSessionId={session?.id}
            onSelectSession={handleSelectSession}
            onNewSession={handleNewSession}
            onDeleteSession={handleDeleteSession}
            isLoading={sessionsLoading}
          />
        </div>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              />
              <motion.div
                initial={{ x: -288 }}
                animate={{ x: 0 }}
                exit={{ x: -288 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed top-0 left-0 bottom-0 z-50 lg:hidden"
              >
                <SessionSidebar
                  sessions={sessions}
                  currentSessionId={session?.id}
                  onSelectSession={handleSelectSession}
                  onNewSession={handleNewSession}
                  onDeleteSession={handleDeleteSession}
                  isLoading={sessionsLoading}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main chat area + content panel */}
        <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">
          <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Header bar (mobile + desktop) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-2 border-b border-teacher-ink/8 bg-white/90 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg text-teacher-inkLight hover:bg-teacher-paper transition-colors lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={handleNewSession}
                className="p-1.5 rounded-lg text-teacher-chalk hover:bg-teacher-chalk/8 transition-colors lg:hidden"
                aria-label={t('agent.sessions.newChat', 'New Chat')}
              >
                <Plus className="w-5 h-5" />
              </button>
              <span className="text-base font-medium text-teacher-ink truncate">
                {session?.title || t('agent.sessions.untitled', 'Untitled chat')}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-end">
              {/* Autonomy pill */}
              <div className="relative">
                <button
                  onClick={() => setAutonomyMenuOpen((v) => !v)}
                  className="inline-flex items-center justify-center gap-2 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-lg border border-teacher-ink/10 bg-white text-sm font-semibold text-teacher-ink hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
                  aria-label={t('agent.chat.autonomy', 'Planning autonomy')}
                >
                  <Shield className="w-4 h-4 text-teacher-chalk" />
                  <span className="hidden sm:inline">{currentAutonomyLabel}</span>
                  {!agent?.planningAutonomyAcknowledged && (
                    <span className="inline-block w-2 h-2 rounded-full bg-teacher-gold" />
                  )}
                  <ChevronDown className="hidden sm:block w-4 h-4 text-teacher-inkLight/50" />
                </button>

                <AnimatePresence>
                  {autonomyMenuOpen && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-10"
                        onClick={() => setAutonomyMenuOpen(false)}
                      />

                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-teacher-ink/10 bg-white shadow-teacher-lg overflow-hidden z-20"
                      >
                        <div className="px-4 py-3 border-b border-teacher-ink/5 bg-teacher-paper/50">
                          <div className="text-sm font-semibold text-teacher-ink">
                            {t('agent.chat.autonomyTitle', 'Planning autonomy')}
                          </div>
                          <div className="text-xs text-teacher-inkLight mt-0.5">
                            {t('agent.chat.autonomySubtitle', 'Change how hands-off Ollie should be for planning.')}
                          </div>
                        </div>

                        <div className="p-2">
                          {AUTONOMY_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              onClick={() => setAutonomyMode(opt.value)}
                              disabled={savingAutonomy}
                              className={`w-full text-left px-3 py-2.5 rounded-lg hover:bg-teacher-chalk/5 transition-colors disabled:opacity-60 ${
                                currentAutonomy === opt.value ? 'bg-teacher-chalk/8' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-base font-semibold text-teacher-ink">{opt.label}</div>
                                {currentAutonomy === opt.value && (
                                  <span className="text-xs font-semibold text-teacher-chalk bg-teacher-chalk/10 px-2 py-0.5 rounded-full">
                                    {t('agent.chat.current', 'Current')}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-teacher-inkLight mt-0.5">{opt.description}</div>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile: Weekly Prep icon */}
              <button
                onClick={handleOpenWeeklyPrepClick}
                className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-teacher-ink/10 bg-white text-teacher-ink hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
                aria-label={t('nav.weeklyPrep', 'Weekly Prep')}
              >
                <Calendar className="w-4 h-4 text-teacher-chalk" />
              </button>
              {/* Desktop: Weekly Prep button */}
              <button
                onClick={handleOpenWeeklyPrepClick}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-teacher-ink/10 bg-white text-sm font-semibold text-teacher-ink hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
              >
                <Calendar className="w-4 h-4 text-teacher-chalk" />
                {t('nav.weeklyPrep', 'Weekly Prep')}
              </button>
            </div>
          </div>

          {/* Chat interface */}
          {isLoading ? (
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
            </div>
          ) : (
            <div className="flex-1 min-h-0">
              <AgentChatInterface
                agent={agent}
                session={session}
                onSendMessage={handleSendMessage}
                prefillDraft={inputPrefillDraft}
                isLoading={isSending}
                onOpenAutonomyMenu={() => setAutonomyMenuOpen(true)}
                inputBarRef={inputBarRef}
                onApprove={handleApproveAction}
                onEdit={handleEditAction}
                onRegenerate={handleRegenerateAction}
                onTakeToCalendar={handleTakeToCalendar}
                onOpenContentPanel={handleOpenContentPanel}
              />
            </div>
          )}
        </div>

        {/* Content Panel — slides in from right */}
        <ContentPanel
          isOpen={panelOpen}
          onClose={handleCloseContentPanel}
          actionResult={panelActionResult}
          onApprove={handleApproveAction}
          onViewApproved={handleViewApprovedAction}
          onEdit={handleEditAction}
          onRegenerate={handleRegenerateAction}
          onSendFollowUp={handlePanelFollowUp}
        />
        </div>
      </div>

      <LessonReviewModal
        isOpen={lessonReviewModalOpen}
        onClose={() => setLessonReviewModalOpen(false)}
        sessionId={session?.id || sessionId}
        onComplete={({ sessionId: completedSessionId }) => {
          void refreshCurrentSession(completedSessionId || session?.id || sessionId);
        }}
      />

      {/* Approval success modal */}
      <ApprovalSuccessModal
        isOpen={approvalModal.open}
        onClose={() => setApprovalModal({ open: false, type: null, title: null, contentId: null })}
        onNavigateToContent={() => navigate(
          approvalModal.contentId
            ? buildPath(`/teacher/content/${approvalModal.contentId}`)
            : buildPath('/teacher/content')
        )}
        contentType={approvalModal.type}
        contentTitle={approvalModal.title}
      />

      {/* Autopilot consent + schedule modal */}
      <AnimatePresence>
        {autopilotModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={() => !savingAutonomy && setAutopilotModalOpen(false)}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

            <motion.div
              initial={{ scale: 0.96, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.98, y: 10, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full max-w-lg rounded-2xl bg-white border border-teacher-ink/10 shadow-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-teacher-ink/5 bg-gradient-to-br from-teacher-chalk/5 to-teacher-sage/5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-base font-bold text-teacher-ink">
                      {t('agent.autopilot.title', 'Enable Autopilot')}
                    </div>
                    <p className="text-sm text-teacher-inkLight mt-1">
                      {t(
                        'agent.autopilot.subtitle',
                        'Autopilot can generate Weekly Prep automatically on your schedule. You still review and approve materials before using them.'
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => !savingAutonomy && setAutopilotModalOpen(false)}
                    className="p-2 rounded-lg hover:bg-white/60 transition-colors"
                    aria-label={t('common.close', 'Close')}
                  >
                    <span className="text-teacher-inkLight text-xl leading-none">×</span>
                  </button>
                </div>
              </div>

              <div className="px-5 py-4 space-y-4">
                <div className="rounded-xl border border-teacher-chalk/15 bg-teacher-chalk/5 p-3">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-teacher-chalk mt-0.5" />
                    <div className="text-sm text-teacher-ink">
                      <div className="font-semibold">
                        {t('agent.autopilot.safetyTitle', 'Bounded scope')}
                      </div>
                      <div className="mt-0.5 text-teacher-inkLight">
                        {t(
                          'agent.autopilot.safetyBody',
                          "Autopilot won't email parents/students or create external commitments without your confirmation. It may notify you when Weekly Prep is ready."
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-teacher-ink/10 bg-white p-3">
                  <div className="text-sm font-semibold text-teacher-ink">
                    {t('agent.autopilot.statusTitle', 'Autopilot status')}
                  </div>
                  <div className="mt-1 text-xs text-teacher-inkLight">
                    {autopilotStatusLoading
                      ? t('agent.autopilot.statusLoading', 'Loading...')
                      : (
                        <>
                          <div>
                            <span className="font-semibold text-teacher-inkLight">
                              {t('agent.autopilot.nextRun', 'Next run')}
                              {': '}
                            </span>
                            {autopilotStatus?.nextRunAt
                              ? `${formatInTimeZone(autopilotStatus.nextRunAt, autopilotForm.timezone)} (${autopilotForm.timezone})`
                              : t('agent.autopilot.nextRunUnset', 'Not scheduled yet')}
                          </div>
                          <div className="mt-0.5">
                            <span className="font-semibold text-teacher-inkLight">
                              {t('agent.autopilot.lastGenerated', 'Last generated')}
                              {': '}
                            </span>
                            {autopilotStatus?.lastScheduledPrep?.createdAt
                              ? `${formatInTimeZone(autopilotStatus.lastScheduledPrep.createdAt, autopilotForm.timezone)}`
                              : t('agent.autopilot.lastGeneratedNone', 'No scheduled preps yet')}
                          </div>
                        </>
                      )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <div className="text-sm font-semibold text-teacher-ink mb-1">
                      {t('agent.autopilot.day', 'Planning day')}
                    </div>
                    <select
                      value={autopilotForm.preferredPlanningDay}
                      onChange={(e) => setAutopilotForm((p) => ({ ...p, preferredPlanningDay: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-teacher-ink/10 bg-white text-base focus:outline-none focus:ring-2 focus:ring-teacher-chalk/20"
                    >
                      {DAY_OPTIONS.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <div className="text-sm font-semibold text-teacher-ink mb-1">
                      {t('agent.autopilot.time', 'Time')}
                    </div>
                    <div className="relative">
                      <input
                        type="time"
                        value={autopilotForm.preferredDeliveryTime}
                        onChange={(e) => setAutopilotForm((p) => ({ ...p, preferredDeliveryTime: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-teacher-ink/10 bg-white text-base focus:outline-none focus:ring-2 focus:ring-teacher-chalk/20"
                      />
                      <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight/40 pointer-events-none" />
                    </div>
                  </label>
                </div>

                <label className="block">
                  <div className="text-sm font-semibold text-teacher-ink mb-1">
                    {t('agent.autopilot.timezone', 'Timezone')}
                  </div>
                  <input
                    type="text"
                    value={autopilotForm.timezone}
                    onChange={(e) => setAutopilotForm((p) => ({ ...p, timezone: e.target.value }))}
                    placeholder="America/New_York"
                    list="timezones"
                    className="w-full px-3 py-2 rounded-lg border border-teacher-ink/10 bg-white text-base focus:outline-none focus:ring-2 focus:ring-teacher-chalk/20"
                  />
                  <datalist id="timezones">
                    {(timeZoneOptions || []).slice(0, 400).map((tz) => (
                      <option key={tz} value={tz} />
                    ))}
                  </datalist>
                  <div className="text-xs text-teacher-inkLight mt-1">
                    {t('agent.autopilot.timezoneHint', 'Tip: your browser timezone is pre-filled.')}
                  </div>
                </label>
              </div>

              <div className="px-5 py-4 border-t border-teacher-ink/5 bg-teacher-paper/30 flex items-center justify-end gap-2">
                <button
                  onClick={() => setAutopilotModalOpen(false)}
                  disabled={savingAutonomy}
                  className="px-4 py-2 rounded-lg border border-teacher-ink/10 bg-white text-base font-semibold text-teacher-ink hover:border-teacher-ink/20 transition-colors disabled:opacity-60"
                >
                  {t('common.cancel', 'Cancel')}
                </button>
                <button
                  onClick={confirmEnableAutopilot}
                  disabled={savingAutonomy || !autopilotForm.preferredPlanningDay || !autopilotForm.preferredDeliveryTime || !autopilotForm.timezone}
                  className="px-4 py-2 rounded-lg bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white text-base font-semibold shadow-sm hover:shadow-md hover:shadow-teacher-chalk/20 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                >
                  {t('agent.autopilot.enable', 'Enable Autopilot')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </TeacherLayout>
  );
};

export default AgentChatPage;
