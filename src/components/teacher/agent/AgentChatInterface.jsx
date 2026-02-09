import { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Sparkles,
  BookOpen,
  ClipboardCheck,
  Layers,
  Calendar,
  ArrowRight,
  ClipboardList,
  Target,
} from 'lucide-react';
import AgentMessageBubble from './AgentMessageBubble';
import AgentInputBar from './AgentInputBar';

const EMPTY_SUGGESTIONS = [
  { key: 'lesson', icon: BookOpen, color: 'text-blue-600', template: 'Create a lesson about ' },
  { key: 'quiz', icon: ClipboardCheck, color: 'text-amber-600', template: 'Generate a quiz on ' },
  { key: 'flashcards', icon: Layers, color: 'text-emerald-600', template: 'Make flashcards for ' },
  { key: 'subPlan', icon: ClipboardList, color: 'text-purple-600', template: 'Create a sub plan for ' },
  { key: 'iep', icon: Target, color: 'text-rose-600', template: 'Write IEP goals for a student who ' },
];

const AgentChatInterface = ({
  session,
  onSendMessage,
  onOpenWeeklyPrep,
  isLoading = false,
  onApprove,
  onEdit,
  onRegenerate,
}) => {
  const { t } = useTranslation('teacher');
  const scrollRef = useRef(null);
  const messages = session?.messages || [];
  const isEmpty = messages.length === 0;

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
    <div className="flex flex-col h-full bg-gray-50">
      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Empty state */}
        {isEmpty && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center h-full text-center px-4"
          >
            {/* Avatar */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
              <Sparkles className="w-8 h-8 text-white" />
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              {t('agent.chat.emptyTitle', "Hi! I'm your AI teaching assistant")}
            </h3>
            <p className="text-sm text-gray-500 mb-6 max-w-sm">
              {t(
                'agent.chat.emptyDescription',
                "I can plan your week and create lessons, quizzes, flashcards, and more — all tailored to your classroom."
              )}
            </p>

            {/* Weekly planning primary path */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center mb-5 w-full max-w-md">
              <button
                onClick={() => handleSend('Plan my week')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-sm font-semibold shadow-sm hover:shadow-md hover:shadow-indigo-200 transition-all"
              >
                <Calendar className="w-4 h-4" />
                {t('agent.chat.planMyWeek', 'Plan my week')}
              </button>
              <button
                onClick={() => onOpenWeeklyPrep?.()}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                {t('agent.chat.openWeeklyPrep', 'Open Weekly Prep')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Secondary suggestions */}
            <div className="text-xs text-gray-500 mb-2">
              {t('agent.chat.tryThese', 'Or try:')}
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {EMPTY_SUGGESTIONS.map((sug) => {
                const Icon = sug.icon;
                return (
                  <button
                    key={sug.key}
                    onClick={() => handleSend(sug.template || '')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:border-indigo-300 hover:shadow-sm transition-all"
                  >
                    <Icon className={`w-4 h-4 ${sug.color}`} />
                    {t(
                      `agent.chat.suggestions.${sug.key}`,
                      sug.key.charAt(0).toUpperCase() + sug.key.slice(1)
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
              onApprove={onApprove}
              onEdit={onEdit}
              onRegenerate={onRegenerate}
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
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-indigo-400"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input bar */}
      <AgentInputBar
        onSend={handleSend}
        isLoading={isLoading}
        disabled={!session}
      />
    </div>
  );
};

export default AgentChatInterface;
