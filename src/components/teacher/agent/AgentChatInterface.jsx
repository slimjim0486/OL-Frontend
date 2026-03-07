import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Calendar, Loader2 } from 'lucide-react';
import AgentMessageBubble from './AgentMessageBubble';
import AgentInputBar from './AgentInputBar';

const FOLLOW_UP_PROMPT_TO_TYPE = {
  lesson_followup_prompt: 'lesson',
  quiz_followup_prompt: 'quiz',
  flashcards_followup_prompt: 'flashcards',
  sub_plan_followup_prompt: 'sub_plan',
  iep_followup_prompt: 'iep',
};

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
  weekly_prep: {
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
  if (msg.includes('plan my week') || msg.includes('weekly prep') || (msg.includes('week') && msg.includes('plan'))) return 'weekly_prep';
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

  if (requestedType === 'weekly_prep' && /\b(?:generate|build|create|make|plan)\b/.test(msg)) {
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

function getSmartLoadingState(messages) {
  const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
  const lastAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant');
  const followUpType = FOLLOW_UP_PROMPT_TO_TYPE[lastAssistantMessage?.actionResult?.type] || null;
  const requestedType = followUpType || detectRequestedContentType(lastUserMessage?.content) || 'generic';
  const phase = detectLoadingPhase(lastUserMessage?.content, requestedType, followUpType);
  const typeCopy = LOADING_COPY[requestedType] || LOADING_COPY.generic;

  return typeCopy[phase] || typeCopy.creating || typeCopy.planning || LOADING_COPY.generic.thinking;
}

const QUICK_REPLIES = [
  { key: 'planWeek', label: 'Plan my week', message: 'Plan my week' },
  { key: 'lesson', label: 'Create a lesson', message: 'I need to create a lesson' },
  { key: 'quiz', label: 'Make a quiz', message: 'I need to make a quiz' },
  { key: 'other', label: 'Something else...', action: 'focus_input' },
];

const AgentChatInterface = ({
  agent,
  session,
  onSendMessage,
  prefillDraft,
  isLoading = false,
  onOpenAutonomyMenu,
  inputBarRef,
  onApprove,
  onEdit,
  onRegenerate,
  onTakeToCalendar,
  onOpenContentPanel,
}) => {
  const { t } = useTranslation('teacher');
  const scrollRef = useRef(null);
  const [loadingDetailIndex, setLoadingDetailIndex] = useState(0);
  const messages = session?.messages || [];
  const isEmpty = messages.length === 0;
  const smartLoadingState = useMemo(() => getSmartLoadingState(messages), [messages]);
  const latestWeeklyPrepAction = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const actionResult = messages[i]?.actionResult;
      if (actionResult?.type === 'weekly_prep') return actionResult;
    }
    return null;
  }, [messages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingDetailIndex(0);
      return undefined;
    }

    setLoadingDetailIndex(0);
    const details = smartLoadingState?.details || [];
    if (details.length <= 1) return undefined;

    const interval = window.setInterval(() => {
      setLoadingDetailIndex((prev) => (prev + 1) % details.length);
    }, 1800);

    return () => window.clearInterval(interval);
  }, [isLoading, smartLoadingState]);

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

  const autonomyLabel = agent?.planningAutonomy === 'PLANNER'
    ? 'Planner'
    : agent?.planningAutonomy === 'AUTOPILOT'
      ? 'Autopilot'
      : 'Coach';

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
              {t('agent.chat.emptyTitle', "Hi, I'm Ollie, your teaching assistant")}
            </h3>
            <p className="text-base text-teacher-inkLight mb-5">
              {t(
                'agent.chat.emptyDescription',
                'Type your request below, or pick one to get started:'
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

            {/* Subtle autonomy one-liner for unacknowledged users */}
            {agent && !agent.planningAutonomyAcknowledged && (
              <p className="mt-4 text-xs text-teacher-inkLight">
                {t('agent.chat.autonomyOneLiner', `I'm in ${autonomyLabel} mode -- I'll suggest, you decide.`)}{' '}
                <button
                  onClick={() => onOpenAutonomyMenu?.()}
                  className="text-teacher-chalk font-medium underline underline-offset-2 hover:text-teacher-chalkLight"
                >
                  {t('agent.chat.changeMode', 'Change')}
                </button>
              </p>
            )}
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
              onTakeToCalendar={onTakeToCalendar}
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
            <div className="max-w-sm bg-white border border-teacher-ink/8 rounded-2xl rounded-bl-md px-4 py-3.5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-teacher-ink">
                <Loader2 className="w-4 h-4 animate-spin text-teacher-chalk" />
                <span>{smartLoadingState.title}</span>
              </div>
              <p className="mt-1.5 text-sm text-teacher-inkLight leading-relaxed">
                {smartLoadingState.details?.[loadingDetailIndex] || 'Give me a few seconds.'}
              </p>
              <div className="mt-2.5 flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-teacher-chalk/70"
                    animate={{ y: [0, -5, 0], opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 0.8, delay: i * 0.14, repeat: Infinity }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Sticky calendar shortcut after weekly prep is agreed/generated */}
      {latestWeeklyPrepAction && onTakeToCalendar && (
        <div className="px-4 pb-2">
          <button
            onClick={() => onTakeToCalendar(latestWeeklyPrepAction)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-base font-semibold hover:bg-indigo-100 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            {t('agent.chat.takeMeToCalendar', 'Take me to calendar')}
          </button>
        </div>
      )}

      {/* Input bar */}
      <AgentInputBar
        ref={inputBarRef}
        onSend={handleSend}
        isLoading={isLoading}
        disabled={false}
        prefillDraft={prefillDraft}
      />
    </div>
  );
};

export default AgentChatInterface;
