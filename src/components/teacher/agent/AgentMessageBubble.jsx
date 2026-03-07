import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'lucide-react';
import ActionResultCard from './ActionResultCard';
import AgentMarkdown from './AgentMarkdown';

/**
 * Format a timestamp into relative time (e.g., "2m ago", "1h ago").
 */
const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffSec = Math.max(0, Math.floor((now - then) / 1000));

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
};

const GENERATE_IEP_GOALS_REPLY_RE = /^\s*generate\s+iep\s+goals?\s*$/i;

function looksLikeCompletedWeeklyPlan(message) {
  if (!message || message.role === 'user') return false;
  return message?.actionResult?.type === 'weekly_prep';
}

const AgentMessageBubble = ({ message, isLatest = false, onSendMessage, onApprove, onEdit, onRegenerate, onTakeToCalendar, onOpenContentPanel }) => {
  const { t } = useTranslation('teacher');
  const isUser = message.role === 'user';
  const timeLabel = useMemo(() => formatRelativeTime(message.createdAt), [message.createdAt]);
  const showCalendarShortcut = useMemo(
    () => Boolean(onTakeToCalendar) && looksLikeCompletedWeeklyPlan(message),
    [message, onTakeToCalendar]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}
    >
      {/* Ollie avatar */}
      {!isUser && (
        <img
          src="/assets/images/ollie-avatar.png"
          alt="Ollie"
          className="w-8 h-8 rounded-full mr-2 flex-shrink-0 mt-1 object-cover"
        />
      )}

      <div className={`max-w-[80%] ${isUser ? '' : ''}`}>
        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 text-base leading-relaxed ${
            isUser
              ? 'bg-gray-800 text-white rounded-br-md'
              : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
          }`}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <AgentMarkdown content={message.content} />
          )}
        </div>

        {/* Action result card(s) (for content generation) */}
        {message.actionResult && (() => {
          // Support multi-content responses: { _multi: true, items: [...] }
          const ar = message.actionResult;
          const items = ar._multi && Array.isArray(ar.items)
            ? ar.items
            : message.actionResults && message.actionResults.length > 1
              ? message.actionResults
              : [ar];
          return items
            .filter(item => item && item.type !== 'lesson_review')
            .map((item, idx) => (
              <ActionResultCard
                key={item.contentId || item.interactionId || idx}
                actionResult={item}
                onSendMessage={onSendMessage}
                onApprove={onApprove}
                onEdit={onEdit}
                onRegenerate={onRegenerate}
                onTakeToCalendar={onTakeToCalendar}
                onOpenContentPanel={onOpenContentPanel}
              />
            ));
        })()}

        {showCalendarShortcut && (
          <button
            onClick={() => onTakeToCalendar?.(message.actionResult || null)}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm font-semibold hover:bg-indigo-100 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            {t('agent.chat.takeMeToCalendar', 'Take me to calendar')}
          </button>
        )}

        {/* Suggested reply chips -- only on latest assistant message */}
        {!isUser && message.suggestedReplies?.length > 0 && isLatest && (
          <div className="mt-2 flex flex-wrap gap-2">
            {message.suggestedReplies.map((reply) => (
              <button
                key={reply}
                onClick={() => {
                  if (GENERATE_IEP_GOALS_REPLY_RE.test(String(reply || ''))) {
                    onSendMessage?.('Generate IEP goals based on our conversation.');
                    return;
                  }
                  onSendMessage?.(reply);
                }}
                className="px-3 py-1.5 rounded-full border border-teacher-chalk/20 bg-teacher-chalk/5 text-sm font-medium text-teacher-chalk hover:bg-teacher-chalk/10 active:scale-[0.97] transition-all"
              >
                {reply}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        {timeLabel && (
          <span
            className={`block mt-1 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ${
              isUser ? 'text-right' : 'text-left'
            }`}
          >
            {timeLabel}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default AgentMessageBubble;
