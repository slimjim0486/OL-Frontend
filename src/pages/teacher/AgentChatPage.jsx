import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu, Loader2, Shield, Plus } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentChatInterface from '../../components/teacher/agent/AgentChatInterface';
import SessionSidebar from '../../components/teacher/agent/SessionSidebar';
import ContentPanel from '../../components/teacher/agent/ContentPanel';
import ApprovalSuccessModal from '../../components/teacher/agent/ApprovalSuccessModal';
import LessonReviewModal from '../../components/teacher/agent/LessonReviewModal';
import TeacherProRequiredCard from '../../components/teacher/TeacherProRequiredCard';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';
import { agentAPI } from '../../services/api/agentAPI';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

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
const CHAT_PREVIEW_DRAFT_TYPES = new Set(['lesson', 'quiz', 'flashcards']);
const CHAT_PREVIEW_CONTENT_TYPE_MAP = {
  lesson: 'LESSON',
  quiz: 'QUIZ',
  flashcards: 'FLASHCARD_DECK',
};
const CHAT_SUBJECT_MAP = {
  MATHS: 'MATH',
  MATHEMATICS: 'MATH',
  ELA: 'ENGLISH',
  LANGUAGE_ARTS: 'ENGLISH',
  LITERATURE: 'ENGLISH',
  SOCIAL_STUDIES: 'SOCIAL_STUDIES',
  SOCIALSTUDIES: 'SOCIAL_STUDIES',
  HISTORY: 'HISTORY',
  GEOGRAPHY: 'GEOGRAPHY',
  SCIENCE: 'SCIENCE',
  ENGLISH: 'ENGLISH',
  ARABIC: 'ARABIC',
  ART: 'ART',
  MUSIC: 'MUSIC',
  PE: 'PE',
  PHYSICAL_EDUCATION: 'PE',
  TECHNOLOGY: 'TECHNOLOGY',
  COMPUTER_SCIENCE: 'COMPUTER_SCIENCE',
  COMPUTERSCIENCE: 'COMPUTER_SCIENCE',
};

const isTierGateError = (err) =>
  err?.code === 'PRO_REQUIRED' || err?.code === 'SUBSCRIPTION_REQUIRED';

function normalizeAgentSubject(subject) {
  if (!subject) return undefined;
  const normalized = String(subject)
    .trim()
    .toUpperCase()
    .replace(/&/g, 'AND')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, '_');
  return CHAT_SUBJECT_MAP[normalized] || CHAT_SUBJECT_MAP[normalized.replace(/_/g, '')] || undefined;
}

function getActionResultKey(actionResult) {
  if (!actionResult) return null;
  return actionResult.interactionId
    || actionResult.draftContentId
    || actionResult.approvedContentId
    || actionResult.contentId
    || `${actionResult.type}:${actionResult.content?.title || actionResult.preview || 'untitled'}`;
}

function actionResultsMatch(candidate, target) {
  if (!candidate || !target) return false;
  if (candidate.interactionId && target.interactionId) {
    return candidate.interactionId === target.interactionId;
  }
  if (candidate.draftContentId && target.draftContentId) {
    return candidate.draftContentId === target.draftContentId && candidate.type === target.type;
  }
  if (candidate.approvedContentId && target.approvedContentId) {
    return candidate.approvedContentId === target.approvedContentId && candidate.type === target.type;
  }
  if (candidate.contentId && target.contentId) {
    return candidate.contentId === target.contentId && candidate.type === target.type;
  }
  return candidate.type === target.type && (
    (candidate.content?.title && target.content?.title && candidate.content.title === target.content.title)
    || (candidate.preview && target.preview && candidate.preview === target.preview)
  );
}

function buildDraftContentPayload(actionResult) {
  const mappedType = CHAT_PREVIEW_CONTENT_TYPE_MAP[actionResult?.type];
  const generatedContent = actionResult?.content;
  if (!mappedType || !generatedContent) return null;

  const payload = {
    title: generatedContent.title || generatedContent.subject || actionResult.preview || 'Untitled',
    description: generatedContent.description || actionResult.preview || undefined,
    subject: normalizeAgentSubject(generatedContent.subject),
    gradeLevel: generatedContent.gradeLevel || generatedContent.grade || undefined,
    contentType: mappedType,
    sourceType: 'TEXT',
    status: 'DRAFT',
  };

  if (mappedType === 'LESSON') {
    return {
      ...payload,
      lessonContent: generatedContent,
    };
  }

  if (mappedType === 'QUIZ') {
    return {
      ...payload,
      quizContent: generatedContent,
    };
  }

  if (mappedType === 'FLASHCARD_DECK') {
    return {
      ...payload,
      flashcardContent: generatedContent,
    };
  }

  return null;
}

function buildAgentOutputDestination(buildPath, actionResult) {
  if (!actionResult?.type) {
    return { path: buildPath('/teacher/content') };
  }

  if ((actionResult.type === 'parent_email' || actionResult.type === 'report_comments') && actionResult.contentId) {
    return {
      path: buildPath('/teacher/communications'),
      options: {
        state: {
          tab: actionResult.type === 'parent_email' ? 'emails' : 'comments',
          expandedId: actionResult.contentId,
        },
      },
    };
  }

  return {
    path: getTeacherContentDetailPath(buildPath, {
      id: actionResult.approvedContentId || actionResult.draftContentId || actionResult.contentId || null,
      contentType: actionResult.type,
    }),
  };
}

function detectDirectNavigationTarget(content) {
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

function isGeneratedActionResult(actionResult) {
  const content = actionResult?.content;
  if (!content) return false;
  if (content.missingFields || content.prefillingSource || content.options) return false;

  return Boolean(
    content.title ||
    content.questions ||
    content.cards ||
    content.goals ||
    content.generatedGoals ||
    content.comments ||
    content.sections ||
    content.body
  );
}

function patchSessionActionResult(prevSession, targetActionResult, updater) {
  if (!prevSession?.messages?.length) return prevSession;

  let hasChanges = false;
  const nextMessages = prevSession.messages.map((message) => {
    let messageChanged = false;
    let nextMessage = message;

    if (Array.isArray(message.actionResults) && message.actionResults.length > 0) {
      const nextActionResults = message.actionResults.map((item) => {
        const nextItem = actionResultsMatch(item, targetActionResult) ? updater(item) : item;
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
        const nextItem = actionResultsMatch(item, targetActionResult) ? updater(item) : item;
        if (nextItem !== item) {
          hasChanges = true;
          messageChanged = true;
        }
        return nextItem;
      });
      const nextPrimary = actionResultsMatch(message.actionResult.primary, targetActionResult)
        ? updater(message.actionResult.primary)
        : message.actionResult.primary;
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
      const nextActionResult = actionResultsMatch(message.actionResult, targetActionResult)
        ? updater(message.actionResult)
        : message.actionResult;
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
        ...prevSession,
        messages: nextMessages,
      }
    : prevSession;
}

const AgentChatPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const { buildPath } = useLocalizedPath();
  const shouldStartEmptyChat = Boolean(location.state?.startEmptyChat);

  const [agent, setAgent] = useState(null);
  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [lessonReviewModalOpen, setLessonReviewModalOpen] = useState(false);
  const [lessonReviewRefreshing, setLessonReviewRefreshing] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelActionResult, setPanelActionResult] = useState(null);
  const [openingFullOutputKey, setOpeningFullOutputKey] = useState(null);
  const [planRequired, setPlanRequired] = useState(false);
  const [approvalModal, setApprovalModal] = useState({ open: false, type: null, title: null, contentId: null, savedToLibrary: false });
  const ensureSessionPromiseRef = useRef(null);
  const inputBarRef = useRef(null);

  const updateActionResultState = useCallback((targetActionResult, updater) => {
    setSession((prev) => patchSessionActionResult(prev, targetActionResult, updater));
    setPanelActionResult((prev) => (
      actionResultsMatch(prev, targetActionResult)
        ? updater(prev)
        : prev
    ));
  }, []);

  const ensureDraftContentForActionResult = useCallback(async (actionResult, options = {}) => {
    if (!actionResult) return actionResult;

    const existingId = actionResult.approvedContentId || actionResult.draftContentId || actionResult.contentId;
    if (!CHAT_PREVIEW_DRAFT_TYPES.has(actionResult.type) || existingId) {
      return actionResult;
    }

    const payload = buildDraftContentPayload(actionResult);
    if (!payload) {
      throw new Error('Missing draft payload');
    }

    const actionResultKey = getActionResultKey(actionResult);
    if (options.trackLoading) {
      setOpeningFullOutputKey(actionResultKey);
    }

    try {
      const response = await teacherAPI.createContent(payload);
      const draftContentId = response?.data?.id;

      if (!response?.success || !draftContentId) {
        throw new Error(response?.error || 'Failed to create draft');
      }

      updateActionResultState(actionResult, (candidate) => ({
        ...candidate,
        draftContentId,
      }));

      return {
        ...actionResult,
        draftContentId,
      };
    } finally {
      if (options.trackLoading) {
        setOpeningFullOutputKey(null);
      }
    }
  }, [updateActionResultState]);

  // Load agent profile if it exists — chat works with or without setup
  useEffect(() => {
    const loadAgent = async () => {
      try {
        const res = await agentAPI.getAgent();
        const data = res?.data ?? res;
        setAgent(data?.agent || null);
      } catch {
        // No agent profile yet — that's fine, chat still works
        setAgent(null);
      }
      setCheckingOnboarding(false);
    };
    loadAgent();
  }, []);

  const refreshAgent = useCallback(async () => {
    try {
      const res = await agentAPI.getAgent();
      const data = res?.data ?? res;
      setAgent(data?.agent || null);
    } catch {
      // ignore
    }
  }, []);

  // Load sessions list
  const loadSessions = useCallback(async () => {
    try {
      setSessionsLoading(true);
      const res = await agentAPI.getSessions({ limit: 50 });
      const data = res?.data ?? res;
      const nextSessions = data?.sessions || [];
      setPlanRequired(false);
      setSessions(nextSessions);
      return nextSessions;
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
      }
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
        setPlanRequired(false);
        if (!createdSession?.id) return null;
        setSession(createdSession);
        setSessions((prev) => {
          const current = Array.isArray(prev) ? prev : [];
          return [createdSession, ...current.filter((item) => item.id !== createdSession.id)];
        });
        navigate(buildPath(`/teacher/agent/chat/${createdSession.id}`), { replace: true });
        return createdSession;
      } catch (err) {
        if (isTierGateError(err)) {
          setPlanRequired(true);
        }
        return null;
      } finally {
        ensureSessionPromiseRef.current = null;
      }
    })();

    return ensureSessionPromiseRef.current;
  }, [session, navigate, buildPath]);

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
          if (shouldStartEmptyChat) {
            setSession(null);
            return;
          }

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
  }, [sessionId, navigate, buildPath, loadSessions, checkingOnboarding, shouldStartEmptyChat]);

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
    if (isSending || !normalizedContent || planRequired) return;
    const directNavigationTarget = detectDirectNavigationTarget(normalizedContent);
    const activeSession = await ensureSession();
    if (!activeSession?.id) {
      setSession((prev) => ({
        ...(prev || { id: null, messages: [] }),
        messages: [...(prev?.messages || []), {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Unable to start a chat session right now. Please refresh the page and try again.',
          createdAt: new Date().toISOString(),
        }],
      }));
      return;
    }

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
      const isFollowUpPrompt =
        assistantActionType === 'lesson_followup_prompt' ||
        assistantActionType === 'quiz_followup_prompt' ||
        assistantActionType === 'flashcards_followup_prompt' ||
        assistantActionType === 'sub_plan_followup_prompt' ||
        assistantActionType === 'iep_followup_prompt';
      const ACTION_NAV_MAP = {
        audio: 'audio',
        communications: 'communications',
        // lesson, quiz, flashcards, sub_plan: content stays inline in chat
      };
      const actionNavigationTarget = ACTION_NAV_MAP[assistantActionType] || null;
      const resolvedNavigationTarget = isFollowUpPrompt ? null : (directNavigationTarget || actionNavigationTarget);
      const REDIRECT_MESSAGES = {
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

      if (resolvedNavigationTarget === 'audio') {
        navigate(buildPath('/teacher/audio-updates'));
      } else if (resolvedNavigationTarget === 'communications') {
        const tab = assistantMsg.actionResult?.content?.tab;
        navigate(buildPath('/teacher/communications'), tab ? { state: { tab } } : undefined);
      } else if (
        ['iep', 'sub_plan', 'parent_email', 'report_comments'].includes(assistantActionType) &&
        data.actionResult?.contentId
      ) {
        const destination = buildAgentOutputDestination(buildPath, data.actionResult);
        navigate(destination.path, destination.options);
      }

      const firstAr = data.actionResult;
      const isGenerated = isGeneratedActionResult(firstAr);

      if (firstAr?.type === 'lesson' && isGenerated) {
        try {
          const lessonActionResult = await ensureDraftContentForActionResult(firstAr);
          const destination = buildAgentOutputDestination(buildPath, lessonActionResult);
          navigate(destination.path, destination.options);
        } catch {
          setPanelActionResult(firstAr);
          setPanelOpen(true);
          window.alert(t('agent.actions.openFullError', 'Unable to open the full editor right now. Please try again.'));
        }
      }

      // Auto-open content panel for generated content (not navigation/redirects)
      if (data.actionResult && !resolvedNavigationTarget) {
        if (isGenerated && !['lesson', 'iep', 'sub_plan', 'parent_email', 'report_comments'].includes(firstAr.type)) {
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
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        return;
      }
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
      setPlanRequired(false);
      setSession(data?.session || null);
      loadSessions();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
      }
      // ignore
    } finally {
      setLessonReviewRefreshing(false);
    }
  }, [loadSessions]);

  const handleApproveAction = async (actionResult) => {
    if (!actionResult) return;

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
        setPlanRequired(false);
        createdContentId = feedbackResponse?.createdContentId || null;
      } catch (err) {
        if (isTierGateError(err)) {
          setPlanRequired(true);
          return;
        }
        // ignore feedback failures (should not block chat)
      }
    }

    const markApproved = (candidate) => {
      if (!actionResultsMatch(candidate, actionResult)) return candidate;
      return {
        ...candidate,
        isApproved: true,
        approvedContentId: createdContentId || candidate.approvedContentId || null,
      };
    };

    updateActionResultState(actionResult, (candidate) => (
      markApproved(candidate)
    ));

    // Close content panel and show success modal
    setPanelOpen(false);
    const title = actionResult.content?.title || actionResult.content?.subject || actionResult.preview || 'Untitled';
    setApprovalModal({
      open: true,
      type: actionResult.type,
      title,
      contentId: createdContentId || actionResult.contentId || null,
      savedToLibrary: Boolean(createdContentId),
    });
  };

  const handleViewApprovedAction = useCallback((actionResult) => {
    const destination = buildAgentOutputDestination(buildPath, actionResult);
    navigate(destination.path, destination.options);
  }, [navigate, buildPath]);

  const handleOpenFullOutput = useCallback(async (actionResult) => {
    if (!actionResult) return;

    try {
      const nextActionResult = await ensureDraftContentForActionResult(actionResult, { trackLoading: true });
      setPanelOpen(false);

      const destination = buildAgentOutputDestination(buildPath, nextActionResult);
      navigate(destination.path, destination.options);
    } catch {
      window.alert(t('agent.actions.openFullError', 'Unable to open the full editor right now. Please try again.'));
    }
  }, [buildPath, ensureDraftContentForActionResult, navigate, t]);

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
        setPlanRequired(false);
      } catch (err) {
        if (isTierGateError(err)) {
          setPlanRequired(true);
          return;
        }
        // ignore
      }
    }

    const suffix = note ? ` (change: ${note})` : '';
    await handleSendMessage(`Regenerate the ${actionResult.type}${suffix}.`);
  };

  const handleOpenContentPanel = useCallback((actionResult) => {
    if (!actionResult) return;
    if (actionResult.type === 'lesson') {
      void handleOpenFullOutput(actionResult);
      return;
    }
    setPanelActionResult(actionResult);
    setPanelOpen(true);
  }, [handleOpenFullOutput]);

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
      setPlanRequired(false);
      setSession(data?.session);
      setSidebarOpen(false);
      if (data?.session?.id) {
        navigate(buildPath(`/teacher/agent/chat/${data.session.id}`));
      } else {
        navigate(buildPath('/teacher/agent/chat'));
      }
      loadSessions();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
      }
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
      setPlanRequired(false);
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
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
      }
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

  if (planRequired) {
    return (
      <TeacherLayout hideBreadcrumbs noPadding hideFooter>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <TeacherProRequiredCard
            eyebrow="Ollie Agent"
            title="Ollie Agent requires Teacher Unlimited"
            description="Upgrade to unlock the full chat workspace, lesson review, and agent-powered planning tools in the dashboard."
            checkoutTier="BASIC"
            secondaryActionLabel="Compare Plans"
            highlights={[
              'Chat with Ollie across lesson, quiz, flashcard, and workflow tasks.',
              'Use lesson review, saved sessions, and agent follow-up actions in one place.',
              'Keep weekly prep and advanced dashboard workflows under the same paid plan.',
            ]}
          />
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
                className="fixed top-[60px] left-0 bottom-0 z-50 lg:hidden"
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
          <div className={`flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden ${panelOpen ? 'hidden sm:flex' : ''}`}>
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
              <div
                className="inline-flex items-center justify-center gap-2 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-lg border border-teacher-ink/10 bg-white text-sm font-semibold text-teacher-ink"
                aria-label={t('agent.chat.mode', 'Ollie mode')}
              >
                <Shield className="w-4 h-4 text-teacher-chalk" />
                <span className="hidden sm:inline">{t('agent.chat.agentMode', 'Agent')}</span>
              </div>
            </div>
          </div>

          {/* Soft setup nudge — shown when agent profile not set up */}
          {agent?.setupStatus !== 'FULLY_SETUP' ? (
            <div className="px-4 py-2.5 bg-teacher-gold/8 border-b border-teacher-gold/15 flex items-center justify-between gap-3">
              <p className="text-sm text-teacher-ink">
                <span className="font-medium">Tip:</span> Set up your profile so Ollie remembers your grade, subject, and style.
              </p>
              <Link
                to={buildPath('/teacher/agent/setup')}
                className="flex-shrink-0 text-sm font-semibold text-teacher-chalk hover:text-teacher-chalkLight transition-colors"
              >
                Set up
              </Link>
            </div>
          ) : null}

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
                prefillDraft={null}
                isLoading={isSending}
                inputBarRef={inputBarRef}
                onApprove={handleApproveAction}
                onEdit={handleEditAction}
                onRegenerate={handleRegenerateAction}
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
          onOpenFullOutput={handleOpenFullOutput}
          onEdit={handleEditAction}
          onRegenerate={handleRegenerateAction}
          onSendFollowUp={handlePanelFollowUp}
          isOpeningFullOutput={Boolean(panelActionResult && getActionResultKey(panelActionResult) === openingFullOutputKey)}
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
        onClose={() => setApprovalModal({ open: false, type: null, title: null, contentId: null, savedToLibrary: false })}
        onNavigateToContent={() => {
          const destination = buildAgentOutputDestination(buildPath, {
            type: approvalModal.type,
            contentId: approvalModal.contentId,
          });
          navigate(destination.path, destination.options);
        }}
        contentType={approvalModal.type}
        contentTitle={approvalModal.title}
        savedToLibrary={approvalModal.savedToLibrary}
      />
    </TeacherLayout>
  );
};

export default AgentChatPage;
