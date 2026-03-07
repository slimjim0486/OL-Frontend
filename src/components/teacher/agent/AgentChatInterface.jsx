import { useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Calendar, Loader2 } from 'lucide-react';
import AgentMessageBubble from './AgentMessageBubble';
import AgentInputBar from './AgentInputBar';

// Detect what type of content the user is requesting from their message
function getContextualLoadingMessage(lastUserMessage) {
  if (!lastUserMessage) return null;
  const msg = lastUserMessage.toLowerCase();
  if (msg.includes('lesson') || msg.includes('lesson plan')) return 'Generating your lesson plan...';
  if (msg.includes('quiz') || msg.includes('test')) return 'Creating your quiz...';
  if (msg.includes('flashcard')) return 'Building your flashcards...';
  if (msg.includes('sub plan') || msg.includes('substitute')) return 'Creating your substitute plan...';
  if (msg.includes('iep') || msg.includes('goal')) return 'Generating IEP goals...';
  if (msg.includes('email') || msg.includes('parent')) return 'Writing your parent email...';
  if (msg.includes('report') || msg.includes('comment')) return 'Generating report comments...';
  if (msg.includes('week') || msg.includes('plan my')) return 'Planning your week...';
  return null;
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
  const messages = session?.messages || [];
  const isEmpty = messages.length === 0;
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
        {isLoading && (() => {
          const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
          const contextualMsg = getContextualLoadingMessage(lastUserMsg?.content);
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2"
            >
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-8 h-8 rounded-full flex-shrink-0 object-cover"
              />
              <div className="bg-white border border-teacher-ink/8 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                {contextualMsg ? (
                  <div className="flex items-center gap-2 text-sm text-teacher-chalk font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {contextualMsg}
                  </div>
                ) : (
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-teacher-chalk"
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}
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
