import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu, Loader2, ChevronDown, Shield, Plus } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentChatInterface from '../../components/teacher/agent/AgentChatInterface';
import SessionSidebar from '../../components/teacher/agent/SessionSidebar';
import ContentPanel from '../../components/teacher/agent/ContentPanel';
import ApprovalSuccessModal from '../../components/teacher/agent/ApprovalSuccessModal';
import LessonReviewModal from '../../components/teacher/agent/LessonReviewModal';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';
import { agentAPI } from '../../services/api/agentAPI';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const AUTONOMY_OPTIONS = [
  {
    value: 'COACH',
    label: 'Coach',
    description: 'Suggestions only. You decide what to apply.',
  },
  {
    value: 'PLANNER',
    label: 'Planner',
    description: 'I help structure the week in chat and draft the materials you want next.',
  },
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
  const [savingAutonomy, setSavingAutonomy] = useState(false);
  const [lessonReviewModalOpen, setLessonReviewModalOpen] = useState(false);
  const [lessonReviewRefreshing, setLessonReviewRefreshing] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelActionResult, setPanelActionResult] = useState(null);
  const [openingFullOutputKey, setOpeningFullOutputKey] = useState(null);
  const [approvalModal, setApprovalModal] = useState({ open: false, type: null, title: null, contentId: null, savedToLibrary: false });
  const ensureSessionPromiseRef = useRef(null);
  const inputBarRef = useRef(null);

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
    const normalizedAutonomy = currentAutonomy === 'AUTOPILOT' ? 'PLANNER' : currentAutonomy;
    const match = AUTONOMY_OPTIONS.find((o) => o.value === normalizedAutonomy);
    return match?.label || 'Coach';
  }, [currentAutonomy]);

  const setAutonomyMode = useCallback(async (mode) => {
    if (!agent || savingAutonomy) return;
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
    const directNavigationTarget = detectDirectNavigationTarget(normalizedContent);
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

      // Auto-open content panel for generated content (not navigation/redirects)
      if (data.actionResult && !resolvedNavigationTarget) {
        const firstAr = data.actionResult;
        const c = firstAr.content;
        const isGenerated = c && !c.missingFields && !c.prefillingSource && !c.options &&
          (c.title || c.questions || c.cards || c.goals || c.generatedGoals || c.comments || c.sections || c.body);
        if (isGenerated && !['iep', 'sub_plan', 'parent_email', 'report_comments'].includes(firstAr.type)) {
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
        createdContentId = feedbackResponse?.createdContentId || null;
      } catch {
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
      if (!actionResultsMatch(prev, actionResult)) return prev;
      return {
        ...prev,
        isApproved: true,
        approvedContentId: createdContentId || prev?.approvedContentId || null,
      };
    });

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

    const existingId = actionResult.approvedContentId || actionResult.draftContentId || actionResult.contentId;
    if (!CHAT_PREVIEW_DRAFT_TYPES.has(actionResult.type) || existingId) {
      const destination = buildAgentOutputDestination(buildPath, actionResult);
      setPanelOpen(false);
      navigate(destination.path, destination.options);
      return;
    }

    const payload = buildDraftContentPayload(actionResult);
    if (!payload) return;

    const actionResultKey = getActionResultKey(actionResult);
    setOpeningFullOutputKey(actionResultKey);

    try {
      const response = await teacherAPI.createContent(payload);
      const draftContentId = response?.data?.id;

      if (!response?.success || !draftContentId) {
        throw new Error(response?.error || 'Failed to create draft');
      }

      const patchActionResult = (candidate) => {
        if (!actionResultsMatch(candidate, actionResult)) return candidate;
        return {
          ...candidate,
          draftContentId,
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
              const nextItem = patchActionResult(item);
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
              const nextItem = patchActionResult(item);
              if (nextItem !== item) {
                hasChanges = true;
                messageChanged = true;
              }
              return nextItem;
            });
            const nextPrimary = patchActionResult(message.actionResult.primary);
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
            const nextActionResult = patchActionResult(message.actionResult);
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

      const nextActionResult = {
        ...actionResult,
        draftContentId,
      };
      setPanelActionResult((prev) => (
        actionResultsMatch(prev, actionResult)
          ? {
              ...prev,
              draftContentId,
            }
          : prev
      ));
      setPanelOpen(false);

      const destination = buildAgentOutputDestination(buildPath, nextActionResult);
      navigate(destination.path, destination.options);
    } catch {
      window.alert(t('agent.actions.openFullError', 'Unable to open the full editor right now. Please try again.'));
    } finally {
      setOpeningFullOutputKey(null);
    }
  }, [buildPath, navigate, t]);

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
                                (currentAutonomy === 'AUTOPILOT' ? 'PLANNER' : currentAutonomy) === opt.value ? 'bg-teacher-chalk/8' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-base font-semibold text-teacher-ink">{opt.label}</div>
                                {(currentAutonomy === 'AUTOPILOT' ? 'PLANNER' : currentAutonomy) === opt.value && (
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
                prefillDraft={null}
                isLoading={isSending}
                onOpenAutonomyMenu={() => setAutonomyMenuOpen(true)}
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
