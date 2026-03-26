import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Clock3, Loader2, Sparkles } from 'lucide-react';
import AgentMessageBubble from './AgentMessageBubble';
import AgentInputBar from './AgentInputBar';

const FOLLOW_UP_PROMPT_TO_TYPE = {
  lesson_followup_prompt: 'lesson',
  quiz_followup_prompt: 'quiz',
  flashcards_followup_prompt: 'flashcards',
  sub_plan_followup_prompt: 'sub_plan',
  iep_followup_prompt: 'iep',
};

const CONTEXT_PLACEHOLDER_HINTS = {
  lesson: 'Describe the lesson — topic, grade, any details...',
  quiz: 'What should the quiz cover? Topic, grade, # of questions...',
  flashcards: 'What topic for the flashcards? Grade level, concept...',
  sub_plan: 'Tell Ollie about the day — grade, subjects, notes...',
  iep: 'Describe the student and the goals you need...',
};

function getContextPlaceholder(messages) {
  if (!messages?.length) return null;

  const lastMsg = messages[messages.length - 1];
  if (lastMsg.role !== 'assistant') return null;

  const actionType = lastMsg.actionResult?.type;

  if (actionType) {
    // Follow-up prompts → content-specific guidance
    const followUpType = FOLLOW_UP_PROMPT_TO_TYPE[actionType];
    if (followUpType) {
      return CONTEXT_PLACEHOLDER_HINTS[followUpType] || 'Tell Ollie what you need...';
    }
    // Content was just generated → suggest next action
    return 'Want changes? Tell Ollie, or ask for something new...';
  }

  // If Ollie asked a question
  const content = (lastMsg.content || '').trim();
  if (content.endsWith('?')) {
    return 'Type your reply...';
  }

  // Generic assistant message
  return 'Ask a follow-up, or start something new...';
}

const LOADING_COPY = {
  generic: {
    thinking: {
      title: 'Let me think this through.',
      details: [
        'Pulling together the best next step now.',
        'Checking the context before I answer.',
        'Give me a few seconds.',
      ],
    },
    creating: {
      title: 'Let me put that together.',
      details: [
        'Building the response now.',
        'Making sure it is ready to use.',
        'This should only take a few seconds.',
      ],
    },
    revising: {
      title: 'Let me tighten that up.',
      details: [
        'Reworking it based on your note.',
        'Adjusting the draft now.',
        'I will drop the updated version here.',
      ],
    },
  },
  lesson: {
    planning: {
      title: 'Let me think of a few lesson directions.',
      details: [
        'Pulling together a couple of strong options.',
        'Looking for the cleanest classroom-ready angle.',
        'I will help you choose the best fit in a second.',
      ],
    },
    creating: {
      title: 'Let me generate that lesson.',
      details: [
        'Building the lesson flow, activities, and pacing now.',
        'Shaping it into something you can review quickly.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me regenerate that lesson.',
      details: [
        'Applying your changes to the lesson draft.',
        'Refreshing the structure and activities now.',
        'I will show you the updated version shortly.',
      ],
    },
  },
  quiz: {
    planning: {
      title: 'Let me think through that quiz.',
      details: [
        'Sorting out the best question mix.',
        'Lining up a quiz that matches the request.',
        'I will have options ready in a moment.',
      ],
    },
    creating: {
      title: 'Let me generate that quiz.',
      details: [
        'Writing the questions now.',
        'Balancing clarity, coverage, and difficulty.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me revise that quiz.',
      details: [
        'Updating the quiz based on your note.',
        'Reworking the questions now.',
        'I will drop the refreshed version here.',
      ],
    },
  },
  flashcards: {
    planning: {
      title: 'Let me think through the flashcards.',
      details: [
        'Picking the strongest concepts to cover.',
        'Organizing what belongs on each card.',
        'I will have a direction ready in a second.',
      ],
    },
    creating: {
      title: 'Let me generate those flashcards.',
      details: [
        'Building the card set now.',
        'Keeping each prompt clear and review-friendly.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me refresh those flashcards.',
      details: [
        'Reworking the deck based on your note.',
        'Updating the cards now.',
        'I will show you the new set shortly.',
      ],
    },
  },
  sub_plan: {
    planning: {
      title: 'Let me think through that sub plan.',
      details: [
        'Sorting the essentials a substitute will need.',
        'Mapping out a clean handoff.',
        'I will line up a solid plan in a second.',
      ],
    },
    creating: {
      title: 'Let me generate that sub plan.',
      details: [
        'Building the schedule, notes, and activities now.',
        'Making it easy for someone else to step in.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me update that sub plan.',
      details: [
        'Applying your changes now.',
        'Reworking the handoff details.',
        'I will show you the revised plan shortly.',
      ],
    },
  },
  iep: {
    planning: {
      title: 'Let me think through those IEP goals.',
      details: [
        'Working out the clearest direction first.',
        'Checking for goals that feel specific and usable.',
        'I will have a solid draft path in a second.',
      ],
    },
    creating: {
      title: 'Let me generate those IEP goals.',
      details: [
        'Drafting measurable goals now.',
        'Keeping them clear, specific, and practical.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me revise those IEP goals.',
      details: [
        'Adjusting the goals based on your note.',
        'Refining the wording and focus now.',
        'I will show you the updated goals shortly.',
      ],
    },
  },
  parent_email: {
    creating: {
      title: 'Let me draft that parent email.',
      details: [
        'Writing the message now.',
        'Keeping it clear, warm, and ready to send.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me revise that parent email.',
      details: [
        'Updating the tone and details now.',
        'Working your changes into the draft.',
        'I will drop the refreshed version here.',
      ],
    },
  },
  report_comments: {
    creating: {
      title: 'Let me write those report comments.',
      details: [
        'Drafting the comments now.',
        'Keeping them specific and teacher-ready.',
        'Give me a few seconds.',
      ],
    },
    revising: {
      title: 'Let me revise those report comments.',
      details: [
        'Updating the comments based on your note.',
        'Refining them for clarity and usefulness.',
        'I will show you the updated set shortly.',
      ],
    },
  },
  planning: {
    planning: {
      title: 'Let me think through your week.',
      details: [
        'Pulling together the right weekly direction.',
        'Looking at what should come first.',
        'I will line up the next step in a second.',
      ],
    },
    creating: {
      title: 'Let me generate your week.',
      details: [
        'Building the plan and materials now.',
        'Organizing everything into a teachable flow.',
        'This can take a little longer than a single lesson.',
      ],
    },
  },
};

function detectRequestedContentType(message) {
  const msg = String(message || '').toLowerCase();

  if (!msg) return null;
  if (msg.includes('plan my week') || msg.includes('weekly prep') || (msg.includes('week') && msg.includes('plan'))) return 'planning';
  if (msg.includes('report comment')) return 'report_comments';
  if ((msg.includes('parent') && msg.includes('email')) || msg.includes('family email')) return 'parent_email';
  if (msg.includes('flashcard')) return 'flashcards';
  if (msg.includes('sub plan') || msg.includes('substitute')) return 'sub_plan';
  if (msg.includes('lesson') || msg.includes('lesson plan')) return 'lesson';
  if (msg.includes('quiz') || msg.includes('test') || msg.includes('exit ticket')) return 'quiz';
  if (msg.includes('iep')) return 'iep';

  return null;
}

function detectLoadingPhase(message, requestedType, followUpType) {
  const msg = String(message || '').toLowerCase();

  if (/\b(?:regenerate|revise|redo|update|change|adjust|improve|rewrite)\b/.test(msg)) {
    return 'revising';
  }

  if (followUpType) {
    return 'creating';
  }

  if (requestedType === 'planning' && /\b(?:generate|build|create|make|plan)\b/.test(msg)) {
    return 'creating';
  }

  if (/\b(?:generate|create|make|build|draft|write|prepare)\b/.test(msg)) {
    return 'creating';
  }

  if (/\b(?:want|need|help me|looking for|show me|give me|i(?: would|'d)? like)\b/.test(msg)) {
    return requestedType ? 'planning' : 'thinking';
  }

  return requestedType ? 'planning' : 'thinking';
}

const QUICK_REPLIES = [
  { key: 'lesson', label: 'Create a lesson', message: 'I need to create a lesson' },
  { key: 'quiz', label: 'Make a quiz', message: 'I need to make a quiz' },
  { key: 'parentEmail', label: 'Draft a parent email', message: 'I need to draft a parent email' },
  { key: 'subPlan', label: 'Create a sub plan', message: 'I need to create a sub plan' },
  { key: 'iep', label: 'Draft an IEP goal', message: 'I need to draft an IEP goal' },
  { key: 'other', label: 'Something else...', action: 'focus_input' },
];

const LONG_RUNNING_CONTENT_TYPES = new Set([
  'lesson',
  'quiz',
  'flashcards',
  'sub_plan',
  'iep',
  'planning',
  'parent_email',
  'report_comments',
]);

const CONTENT_PROGRESS_LABELS = {
  lesson: 'lesson',
  quiz: 'quiz',
  flashcards: 'flashcard set',
  sub_plan: 'sub plan',
  iep: 'IEP draft',
  planning: 'weekly plan',
  parent_email: 'email draft',
  report_comments: 'report comments',
  generic: 'draft',
};

function formatElapsedTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getLoadingMeta(messages) {
  const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
  const lastAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant');
  const followUpType = FOLLOW_UP_PROMPT_TO_TYPE[lastAssistantMessage?.actionResult?.type] || null;
  const requestedType = followUpType || detectRequestedContentType(lastUserMessage?.content) || 'generic';
  const phase = detectLoadingPhase(lastUserMessage?.content, requestedType, followUpType);
  const typeCopy = LOADING_COPY[requestedType] || LOADING_COPY.generic;
  const copy = typeCopy[phase] || typeCopy.creating || typeCopy.planning || LOADING_COPY.generic.thinking;

  return {
    requestedType,
    phase,
    isLongRunning: LONG_RUNNING_CONTENT_TYPES.has(requestedType) && phase === 'creating',
    contentLabel: CONTENT_PROGRESS_LABELS[requestedType] || CONTENT_PROGRESS_LABELS.generic,
    ...copy,
  };
}

function getProgressStatus(meta, elapsedSeconds) {
  if (!meta?.isLongRunning) {
    return {
      badge: 'Thinking',
      helper: 'Ollie is working on this response now.',
      expectation: 'This should only take a few seconds.',
    };
  }

  if (elapsedSeconds < 20) {
    return {
      badge: 'In progress',
      helper: `Ollie is starting your ${meta.contentLabel}.`,
      expectation: 'Most drafts are ready in under a minute.',
    };
  }

  if (elapsedSeconds < 45) {
    return {
      badge: 'In progress',
      helper: `Ollie is building your ${meta.contentLabel}.`,
      expectation: 'Keep this tab open while the draft comes together.',
    };
  }

  if (elapsedSeconds < 90) {
    return {
      badge: 'Still working',
      helper: `Ollie is polishing the ${meta.contentLabel}.`,
      expectation: 'Larger or more detailed requests can take a little longer.',
    };
  }

  return {
    badge: 'Still working',
    helper: `Ollie is still generating your ${meta.contentLabel}.`,
    expectation: 'Thanks for waiting. Complex lesson drafts can take 1 to 2 minutes.',
  };
}

const AgentChatInterface = ({
  session,
  onSendMessage,
  prefillDraft,
  isLoading = false,
  inputBarRef,
  onApprove,
  onEdit,
  onRegenerate,
  onOpenContentPanel,
}) => {
  const { t } = useTranslation('teacher');
  const scrollRef = useRef(null);
  const [loadingDetailIndex, setLoadingDetailIndex] = useState(0);
  const [loadingElapsedSeconds, setLoadingElapsedSeconds] = useState(0);
  const messages = session?.messages || [];
  const isEmpty = messages.length === 0;
  const contextPlaceholder = useMemo(() => getContextPlaceholder(messages), [messages]);
  const awaitingInput = !isLoading && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant';
  const loadingMeta = useMemo(() => getLoadingMeta(messages), [messages]);
  const loadingStatus = useMemo(
    () => getProgressStatus(loadingMeta, loadingElapsedSeconds),
    [loadingMeta, loadingElapsedSeconds]
  );

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingElapsedSeconds(0);
      return undefined;
    }

    setLoadingElapsedSeconds(0);
    const interval = window.setInterval(() => {
      setLoadingElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingDetailIndex(0);
      return undefined;
    }

    setLoadingDetailIndex(0);
    const details = loadingMeta?.details || [];
    if (details.length <= 1) return undefined;

    const interval = window.setInterval(() => {
      setLoadingDetailIndex((prev) => (prev + 1) % details.length);
    }, 1800);

    return () => window.clearInterval(interval);
  }, [isLoading, loadingMeta]);

  const handleSend = useCallback(
    (text) => {
      onSendMessage?.(text);
    },
    [onSendMessage]
  );

  const handleQuickReplyClick = useCallback(
    (reply) => {
      if (reply.action === 'focus_input') {
        inputBarRef?.current?.focus();
        return;
      }
      if (reply.message) {
        handleSend(reply.message);
      }
    },
    [handleSend, inputBarRef]
  );

  return (
    <div className="flex flex-col h-full min-h-0 bg-teacher-cream/40">
      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-4"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* Empty state */}
        {isEmpty && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-start justify-center h-full px-4 max-w-lg mx-auto"
          >
            {/* Ollie avatar */}
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie"
              className="w-16 h-16 rounded-2xl mb-4 shadow-lg shadow-teacher-chalk/15 object-cover"
            />

            <h3 className="text-xl font-semibold text-teacher-ink mb-1">
              {t('agent.chat.emptyTitle', "Hi, I'm Ollie. What can I help you make today?")}
            </h3>
            <p className="text-base text-teacher-inkLight mb-5">
              {t(
                'agent.chat.emptyDescriptionAgent',
                'Type what you need in plain language and I will help you turn it into a lesson, quiz, parent email, sub plan, or IEP draft.'
              )}
            </p>

            {/* Quick-reply pills */}
            <div className="flex flex-wrap gap-2">
              {QUICK_REPLIES.map((reply) => (
                <button
                  key={reply.key}
                  onClick={() => handleQuickReplyClick(reply)}
                  className="px-3.5 py-2 rounded-full border border-teacher-chalk/20 bg-teacher-chalk/5 text-sm font-medium text-teacher-chalk hover:bg-teacher-chalk/10 active:scale-[0.97] transition-all"
                >
                  {t(`agent.chat.quickReplies.${reply.key}`, reply.label)}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Message list */}
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <AgentMessageBubble
              key={msg.id || msg.createdAt}
              message={msg}
              isLatest={idx === messages.length - 1}
              onSendMessage={handleSend}
              onApprove={onApprove}
              onEdit={onEdit}
              onRegenerate={onRegenerate}
              onOpenContentPanel={onOpenContentPanel}
            />
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2"
          >
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie"
              className="w-8 h-8 rounded-full flex-shrink-0 object-cover"
            />
            <div className="max-w-md bg-white border border-teacher-ink/8 rounded-2xl rounded-bl-md px-4 py-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teacher-chalk/8 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-teacher-chalk">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{loadingStatus.badge}</span>
                </div>
                {loadingMeta.isLongRunning && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teacher-inkLight">
                    <Clock3 className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{formatElapsedTime(loadingElapsedSeconds)}</span>
                    <span>elapsed</span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-teacher-ink">
                <Loader2 className="w-4 h-4 animate-spin text-teacher-chalk" />
                <span>{loadingMeta.title}</span>
              </div>
              <p className="mt-1.5 text-sm text-teacher-inkLight leading-relaxed">
                {loadingMeta.details?.[loadingDetailIndex] || 'Give me a few seconds.'}
              </p>

              <div className="mt-3 rounded-full bg-teacher-paper/80 h-2 overflow-hidden">
                <motion.div
                  className="h-full w-2/5 rounded-full bg-gradient-to-r from-teacher-chalk/30 via-teacher-chalk to-teacher-chalkLight/40"
                  animate={{ x: ['-120%', '260%'] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-teacher-paper px-2.5 py-1 font-medium text-teacher-ink">
                  {loadingStatus.helper}
                </span>
                {loadingMeta.isLongRunning && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                    {loadingStatus.expectation}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input bar */}
      <AgentInputBar
        ref={inputBarRef}
        onSend={handleSend}
        isLoading={isLoading}
        disabled={false}
        prefillDraft={prefillDraft}
        contextPlaceholder={contextPlaceholder}
        awaitingInput={awaitingInput}
        loadingStatus={isLoading ? {
          title: loadingMeta.isLongRunning
            ? `Ollie is generating your ${loadingMeta.contentLabel}`
            : 'Ollie is working on your reply',
          subtitle: loadingMeta.isLongRunning
            ? loadingStatus.expectation
            : 'Give me a few seconds.',
          elapsed: loadingMeta.isLongRunning ? formatElapsedTime(loadingElapsedSeconds) : null,
        } : null}
      />
    </div>
  );
};

export default AgentChatInterface;
