import { useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  ClipboardCheck,
  Layers,
  Calendar,
  ArrowRight,
  ClipboardList,
  Target,
  FileText,
} from 'lucide-react';
import AgentMessageBubble from './AgentMessageBubble';
import AgentInputBar from './AgentInputBar';

const EMPTY_SUGGESTIONS = [
  { key: 'lesson', icon: BookOpen, color: 'text-teacher-ink', template: 'Create a lesson about ' },
  { key: 'quiz', icon: ClipboardCheck, color: 'text-teacher-gold', template: 'Generate a quiz on ' },
  { key: 'flashcards', icon: Layers, color: 'text-teacher-sage', template: 'Make flashcards for ' },
  { key: 'subPlan', icon: ClipboardList, color: 'text-teacher-terracotta', template: 'Create a sub plan for ' },
  { key: 'iep', icon: Target, color: 'text-teacher-plum', template: 'Write IEP goals for a student who ' },
  { key: 'reviewLesson', icon: FileText, color: 'text-teacher-chalk', action: 'review_lesson', label: 'Review lesson' },
];

const AgentChatInterface = ({
  agent,
  session,
  onSendMessage,
  onPlanMyWeek,
  onPrefillMessage,
  onOpenLessonReview,
  prefillDraft,
  onOpenWeeklyPrep,
  isLoading = false,
  showAutonomyPrompt = false,
  autonomyOptions = [],
  onDismissAutonomyPrompt,
  onSelectAutonomy,
  onApprove,
  onEdit,
  onRegenerate,
  onTakeToCalendar,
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
            className="flex flex-col items-center justify-center h-full text-center px-4"
          >
            {/* Ollie avatar */}
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie"
              className="w-16 h-16 rounded-2xl mb-4 shadow-lg shadow-teacher-chalk/15 object-cover"
            />

            <h3 className="text-xl font-semibold text-teacher-ink mb-1">
              {t('agent.chat.emptyTitle', "Hi! I'm Ollie, your teaching assistant")}
            </h3>
            <p className="text-base text-teacher-inkLight mb-6 max-w-sm">
              {t(
                'agent.chat.emptyDescription',
                "I can plan your week and create lessons, quizzes, flashcards, and more — all tailored to your classroom."
              )}
            </p>

            {/* One-time autonomy prompt */}
            {showAutonomyPrompt && (
              <div className="w-full max-w-md mb-5 text-left">
                <div className="rounded-2xl border border-teacher-chalk/15 bg-gradient-to-br from-teacher-chalk/5 to-teacher-sage/5 p-4">
                  <div className="text-sm font-semibold text-teacher-ink">
                    {t('agent.chat.autonomyPromptTitle', 'How hands-off should I be for planning?')}
                  </div>
                  <div className="text-xs text-teacher-inkLight mt-1">
                    {t(
                      'agent.chat.autonomyPromptBody',
                      'You can change this anytime from the chat header or with /mode.'
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2">
                    {(autonomyOptions || []).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => onSelectAutonomy?.(opt.value)}
                        className="w-full text-left px-3 py-2 rounded-xl bg-white border border-teacher-ink/8 hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-base font-semibold text-teacher-ink">{opt.label}</div>
                          {agent?.planningAutonomy === opt.value && (
                            <span className="text-xs font-semibold text-teacher-chalk bg-teacher-chalk/10 px-2 py-0.5 rounded-full">
                              {t('agent.chat.current', 'Current')}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-teacher-inkLight mt-0.5">{opt.description}</div>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-end">
                    <button
                      onClick={() => onDismissAutonomyPrompt?.()}
                      className="text-sm font-semibold text-teacher-inkLight hover:text-teacher-ink underline underline-offset-2"
                    >
                      {t('agent.chat.autonomyNotNow', 'Not now')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Weekly planning primary path */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center mb-5 w-full max-w-md">
              <button
                onClick={() => {
                  if (onPlanMyWeek) {
                    onPlanMyWeek();
                    return;
                  }
                  handleSend('Plan my week');
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white text-base font-semibold shadow-sm hover:shadow-md hover:shadow-teacher-chalk/20 transition-all"
              >
                <Calendar className="w-4 h-4" />
                {t('agent.chat.planMyWeek', 'Plan my week')}
              </button>
              <button
                onClick={() => onOpenWeeklyPrep?.()}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-base font-semibold text-teacher-ink hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
              >
                {t('agent.chat.openWeeklyPrep', 'Open Weekly Prep')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Secondary suggestions */}
            <div className="text-sm text-teacher-inkLight mb-2">
              {t('agent.chat.tryThese', 'Or try:')}
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {EMPTY_SUGGESTIONS.map((sug) => {
                const Icon = sug.icon;
                return (
                  <button
                    key={sug.key}
                    onClick={() => {
                      if (sug.action === 'review_lesson') {
                        onOpenLessonReview?.();
                        return;
                      }
                      if (onPrefillMessage) {
                        onPrefillMessage(sug.template || '');
                        return;
                      }
                      handleSend(sug.template || '');
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teacher-ink/8 bg-white text-base font-medium text-teacher-ink hover:border-teacher-chalk/30 hover:shadow-sm transition-all"
                  >
                    <Icon className={`w-4 h-4 ${sug.color}`} />
                    {t(
                      `agent.chat.suggestions.${sug.key}`,
                      sug.label || (sug.key.charAt(0).toUpperCase() + sug.key.slice(1))
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Message list */}
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <AgentMessageBubble
              key={msg.id || msg.createdAt}
              message={msg}
              onSendMessage={handleSend}
              onApprove={onApprove}
              onEdit={onEdit}
              onRegenerate={onRegenerate}
              onTakeToCalendar={onTakeToCalendar}
            />
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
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
        onSend={handleSend}
        isLoading={isLoading}
        disabled={false}
        prefillDraft={prefillDraft}
      />
    </div>
  );
};

export default AgentChatInterface;
