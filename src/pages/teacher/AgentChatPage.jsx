import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu, Loader2, Calendar, ChevronDown, Shield, Clock } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentChatInterface from '../../components/teacher/agent/AgentChatInterface';
import SessionSidebar from '../../components/teacher/agent/SessionSidebar';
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

const CALENDAR_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*calendar\s+navigation\b/i,
  /\btool\s+used:\s*lesson\s+planner\b/i,
  /\bcalendar\s+is\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bi[''`’]?(?:m| am)\s+taking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:calendar|schedule)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:calendar|schedule)\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:calendar|schedule)\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:calendar|schedule)\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:calendar|schedule)\b/i,
  /\bi[''`’]?(?:m| am)\s+heading\s+there\s+now\b/i,
  /\bi[''`’]?(?:m| am)\s+using\s+the\s+calendar\s+tool\b/i,
  /\busing\s+the\s+calendar\s+tool\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?calendar\b/i,
  /\bopening\s+(?:the\s+)?(?:calendar|schedule|planner)\s+(?:page|view|tab)\b/i,
  /\[\s*opening\s+(?:your\s+)?calendar[^\]]*\]/i,
  /\bpull(?:ing)?\s+up\s+your\s+(?:calendar|schedule|view)\b/i,
  /\bget\s+you\s+over\s+to\s+your\s+(?:calendar|schedule)\b/i,
];
const LESSON_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*lesson\b/i,
  /\btool\s+used:\s*lesson\s+generator\b/i,
  /\blesson\s+is\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?(?:new\s+)?lesson\b/i,
  /\bopening\s+(?:the\s+)?lesson\s+(?:page|view|tab|editor)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?lesson\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:new\s+)?lesson\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:new\s+)?lesson\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:new\s+)?lesson\b/i,
  /\btake\s+me\s+to\s+(?:the\s+)?lesson\b/i,
  /\bgo\s+to\s+(?:the\s+)?lesson\b/i,
  /\blesson\s+page\b/i,
  /\blesson\s+tab\b/i,
];
const QUIZ_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*quiz\b/i,
  /\btool\s+used:\s*quiz\s+generator\b/i,
  /\bquiz\s+is\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?(?:new\s+)?quiz\b/i,
  /\bopening\s+(?:the\s+)?quiz\s+(?:page|view|tab)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?quiz\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:new\s+)?quiz\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:new\s+)?quiz\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:new\s+)?quiz\b/i,
  /\btake\s+me\s+to\s+(?:the\s+)?quiz\b/i,
  /\bgo\s+to\s+(?:the\s+)?quiz\b/i,
  /\bquiz\s+page\b/i,
  /\bquiz\s+tab\b/i,
];
const FLASHCARDS_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*flashcards?\b/i,
  /\btool\s+used:\s*flashcard\s+generator\b/i,
  /\bflashcards?\s+are\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?(?:new\s+)?flashcards?\b/i,
  /\bopening\s+(?:the\s+)?flashcards?\s+(?:page|view|tab)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?flashcards?\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:new\s+)?flashcards?\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:new\s+)?flashcards?\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:new\s+)?flashcards?\b/i,
  /\btake\s+me\s+to\s+(?:the\s+)?flashcards?\b/i,
  /\bgo\s+to\s+(?:the\s+)?flashcards?\b/i,
  /\bflashcards?\s+page\b/i,
  /\bflashcards?\s+tab\b/i,
];
const IEP_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*iep\b/i,
  /\btool\s+used:\s*iep\s+goal(?:s)?\b/i,
  /\biep(?:\s+goal(?:s)?)?\s+is\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?(?:new\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\bopening\s+(?:the\s+)?iep(?:\s+goal(?:s)?)?\s+(?:page|view|tab)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:new\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:new\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:new\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\btake\s+me\s+to\s+(?:the\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\bgo\s+to\s+(?:the\s+)?iep(?:\s+goal(?:s)?)?\b/i,
  /\biep(?:\s+goal(?:s)?)?\s+page\b/i,
  /\biep(?:\s+goal(?:s)?)?\s+tab\b/i,
];
const SUBPLAN_NAVIGATION_MESSAGE_PATTERNS = [
  /\btool\s+used:\s*sub\s*plan\b/i,
  /\btool\s+used:\s*substitute\s+plan\b/i,
  /\bsub(?:stitute)?\s+plan(?:s)?\s+is\s+ready[\s\S]{0,30}\bopening\b/i,
  /\bopening\s+(?:up\s+)?(?:your\s+)?(?:new\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bopening\s+(?:the\s+)?sub(?:stitute)?\s+plan(?:s)?\s+(?:page|view|tab)\b/i,
  /\btaking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bbringing\s+you\s+to\s+(?:your\s+)?(?:new\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bsending\s+you\s+to\s+(?:your\s+)?(?:new\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bjumping\s+you\s+to\s+(?:your\s+)?(?:new\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\btake\s+me\s+to\s+(?:the\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bgo\s+to\s+(?:the\s+)?sub(?:stitute)?\s+plan(?:s)?\b/i,
  /\bsub(?:stitute)?\s+plan(?:s)?\s+page\b/i,
  /\bsub(?:stitute)?\s+plan(?:s)?\s+tab\b/i,
];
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

function shouldAutoNavigateToCalendar(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return CALENDAR_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

function shouldAutoNavigateToQuiz(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return QUIZ_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

function shouldAutoNavigateToLesson(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return LESSON_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

function shouldAutoNavigateToFlashcards(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return FLASHCARDS_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

function shouldAutoNavigateToIep(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return IEP_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

function shouldAutoNavigateToSubPlan(content) {
  const text = String(content || '').trim();
  if (!text) return false;
  return SUBPLAN_NAVIGATION_MESSAGE_PATTERNS.some((pattern) => pattern.test(text));
}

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

function truncateForPrefill(text, maxLength = 1600) {
  const value = String(text || '').trim();
  if (!value) return '';
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trim()}…`;
}

function buildConversationPrefillPrompt(sessionMessages, maxLength = 2600) {
  const prompt = (Array.isArray(sessionMessages) ? sessionMessages : [])
    .slice(-10)
    .map((msg) => {
      const role = msg?.role === 'user' ? 'Teacher' : 'Ollie';
      const text = String(msg?.content || '').trim();
      if (!text) return '';
      return `${role}: ${text}`;
    })
    .filter(Boolean)
    .join('\n');
  return truncateForPrefill(prompt, maxLength);
}

function buildIepPrefillState(actionResult, sessionMessages) {
  const content =
    actionResult?.content && typeof actionResult.content === 'object' && !Array.isArray(actionResult.content)
      ? actionResult.content
      : {};

  const prefillData = {};
  if (content.gradeLevel) prefillData.gradeLevel = String(content.gradeLevel);
  if (content.disabilityCategory) prefillData.disabilityCategory = String(content.disabilityCategory);
  if (content.subjectArea) prefillData.subjectArea = String(content.subjectArea);
  if (content.presentLevels) prefillData.presentLevels = truncateForPrefill(content.presentLevels);
  if (content.studentIdentifier || content.studentName) {
    prefillData.studentName = String(content.studentIdentifier || content.studentName);
  }
  if (content.additionalContext) {
    prefillData.additionalContext = truncateForPrefill(content.additionalContext);
  }

  const prefillPrompt = buildConversationPrefillPrompt(sessionMessages);

  return {
    fromAgentChat: true,
    openCreateModal: true,
    iepPrefill: {
      prefillData,
      prefillPrompt,
    },
  };
}

function buildLessonPrefillState(actionResult, sessionMessages) {
  const content =
    actionResult?.content && typeof actionResult.content === 'object' && !Array.isArray(actionResult.content)
      ? actionResult.content
      : {};

  const prefillData = {};
  if (content.title) prefillData.topic = String(content.title);
  if (content.subject) prefillData.subject = String(content.subject);
  if (content.gradeLevel) prefillData.gradeLevel = String(content.gradeLevel);
  if (content.curriculum) prefillData.curriculum = String(content.curriculum);
  if (content.lessonType) prefillData.lessonType = String(content.lessonType);
  if (content.summary) prefillData.additionalNotes = truncateForPrefill(content.summary, 1200);
  if (Array.isArray(content.objectives) && content.objectives.length > 0) {
    prefillData.objectives = content.objectives.map((objective) => String(objective || '')).filter(Boolean);
  }

  const prefillPrompt = buildConversationPrefillPrompt(sessionMessages);
  if (!prefillData.additionalNotes && prefillPrompt) {
    prefillData.additionalNotes = truncateForPrefill(prefillPrompt, 1500);
  }

  return {
    fromAgentChat: true,
    lessonPrefill: {
      prefillData,
      prefillPrompt,
    },
  };
}

function buildSubPlanPrefillState(actionResult, sessionMessages) {
  const content =
    actionResult?.content && typeof actionResult.content === 'object' && !Array.isArray(actionResult.content)
      ? actionResult.content
      : {};

  const prefillData = {};
  if (content.title) prefillData.title = String(content.title);
  if (content.date) prefillData.date = String(content.date).slice(0, 10);
  if (content.gradeLevel) prefillData.gradeLevel = String(content.gradeLevel);
  if (content.subject) prefillData.subject = String(content.subject);
  if (content.timePeriod) prefillData.timePeriod = String(content.timePeriod);
  if (content.classroomNotes) prefillData.classroomNotes = truncateForPrefill(content.classroomNotes, 1200);
  if (content.emergencyProcedures) prefillData.emergencyProcedures = truncateForPrefill(content.emergencyProcedures, 1200);
  if (content.helpfulStudents) prefillData.helpfulStudents = truncateForPrefill(content.helpfulStudents, 600);
  if (content.additionalNotes) prefillData.additionalContext = truncateForPrefill(content.additionalNotes, 1500);

  const prefillPrompt = buildConversationPrefillPrompt(sessionMessages);

  return {
    fromAgentChat: true,
    openCreateModal: true,
    subPlanPrefill: {
      prefillData,
      prefillPrompt,
    },
  };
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
      const forcedAssistantMessage =
        directNavigationTarget === 'weekly_prep' && !isWeeklyPrepDiscussionPrompt
          ? t('agent.chat.calendarRedirecting', 'Opening your calendar now.')
          : directNavigationTarget === 'lesson'
            ? t('agent.chat.lessonRedirecting', 'Opening your lesson now.')
          : directNavigationTarget === 'quiz'
            ? t('agent.chat.quizRedirecting', 'Opening your quiz now.')
            : directNavigationTarget === 'flashcards'
              ? t('agent.chat.flashcardsRedirecting', 'Opening your flashcards now.')
              : directNavigationTarget === 'iep'
                ? t('agent.chat.iepRedirecting', 'Opening your IEP goals now.')
                : directNavigationTarget === 'sub_plan'
                  ? t('agent.chat.subPlanRedirecting', 'Opening your sub plans now.')
              : null;
      const assistantMsg = {
        id: data.messageId || `assistant-${Date.now()}`,
        role: 'assistant',
        content: forcedAssistantMessage || rawAssistantMessage,
        actionResult: data.actionResult,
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

      const shouldNavigateToCalendar =
        (!isWeeklyPrepDiscussionPrompt && directNavigationTarget === 'weekly_prep') ||
        assistantMsg.actionResult?.type === 'weekly_prep' ||
        (!isWeeklyPrepDiscussionPrompt && shouldAutoNavigateToCalendar(rawAssistantMessage));
      const shouldNavigateToLesson =
        assistantMsg.actionResult?.type === 'lesson' ||
        directNavigationTarget === 'lesson' ||
        shouldAutoNavigateToLesson(rawAssistantMessage);
      const shouldNavigateToQuiz =
        directNavigationTarget === 'quiz' ||
        shouldAutoNavigateToQuiz(rawAssistantMessage);
      const shouldNavigateToFlashcards =
        directNavigationTarget === 'flashcards' ||
        shouldAutoNavigateToFlashcards(rawAssistantMessage);
      const shouldNavigateToIep =
        assistantMsg.actionResult?.type === 'iep' ||
        directNavigationTarget === 'iep' ||
        shouldAutoNavigateToIep(rawAssistantMessage);
      const shouldNavigateToSubPlan =
        assistantMsg.actionResult?.type === 'sub_plan' ||
        directNavigationTarget === 'sub_plan' ||
        shouldAutoNavigateToSubPlan(rawAssistantMessage);
      if (shouldNavigateToCalendar) {
        void handleTakeToCalendar(assistantMsg.actionResult || null, {
          preferFreshPrep: navigationIntent.forceFresh,
        });
      } else if (shouldNavigateToLesson) {
        void handleTakeToLesson(assistantMsg.actionResult || null);
      } else if (shouldNavigateToQuiz) {
        void handleTakeToQuiz(assistantMsg.actionResult || null);
      } else if (shouldNavigateToFlashcards) {
        void handleTakeToFlashcards(assistantMsg.actionResult || null);
      } else if (shouldNavigateToIep) {
        void handleTakeToIep(assistantMsg.actionResult || null);
      } else if (shouldNavigateToSubPlan) {
        void handleTakeToSubPlan(assistantMsg.actionResult || null);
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

  const handleTakeToQuiz = useCallback((actionResult) => {
    const quizId = actionResult?.type === 'quiz'
      ? (actionResult?.contentId || actionResult?.content?.id)
      : null;
    if (quizId) {
      navigate(buildPath(`/teacher/quiz/${quizId}`));
      return;
    }
    navigate(buildPath('/teacher/quiz'));
  }, [navigate, buildPath]);

  const handleTakeToLesson = useCallback((actionResult) => {
    const lessonId = actionResult?.type === 'lesson'
      ? (actionResult?.contentId || actionResult?.content?.id || actionResult?.content?.contentId)
      : null;
    if (lessonId) {
      navigate(buildPath(`/teacher/content/${lessonId}`));
      return;
    }
    navigate(buildPath('/teacher/content/create'), {
      state: buildLessonPrefillState(actionResult, session?.messages),
    });
  }, [navigate, buildPath, session?.messages]);

  const handleTakeToFlashcards = useCallback((actionResult) => {
    const flashcardId = actionResult?.type === 'flashcards'
      ? (actionResult?.contentId || actionResult?.content?.id)
      : null;
    if (flashcardId) {
      navigate(buildPath(`/teacher/flashcards/${flashcardId}`));
      return;
    }
    navigate(buildPath('/teacher/flashcards'));
  }, [navigate, buildPath]);

  const handleTakeToIep = useCallback((actionResult) => {
    const iepId = actionResult?.type === 'iep'
      ? (actionResult?.contentId || actionResult?.content?.id)
      : null;
    if (iepId) {
      navigate(buildPath(`/teacher/iep-goals/${iepId}`));
      return;
    }
    navigate(buildPath('/teacher/iep-goals'), {
      state: buildIepPrefillState(actionResult, session?.messages),
    });
  }, [navigate, buildPath, session?.messages]);

  const handleTakeToSubPlan = useCallback((actionResult) => {
    const subPlanId = actionResult?.type === 'sub_plan'
      ? (actionResult?.contentId || actionResult?.content?.id)
      : null;
    if (subPlanId) {
      navigate(buildPath(`/teacher/sub-plans/${subPlanId}`));
      return;
    }
    navigate(buildPath('/teacher/sub-plans'), {
      state: buildSubPlanPrefillState(actionResult, session?.messages),
    });
  }, [navigate, buildPath, session?.messages]);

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
    if (interactionId) {
      try {
        await agentAPI.sendFeedback({
          interactionId,
          contentId: actionResult.contentId,
          type: 'approval',
          contentType: actionResult.type,
        });
      } catch {
        // ignore feedback failures (should not block chat)
      }
    }
  };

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

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Header bar (mobile + desktop) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-2 border-b border-teacher-ink/8 bg-white/90 backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg text-teacher-inkLight hover:bg-teacher-paper transition-colors lg:hidden"
              >
                <Menu className="w-5 h-5" />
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
                onTakeToIep={handleTakeToIep}
              />
            </div>
          )}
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
