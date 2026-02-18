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

const WEEKLY_PLAN_TITLE_RE = /\bweekly\s+plan\b/i;
const WEEKLY_TABLE_HEADER_RE = /\|\s*day\s*\|\s*topic\s*\|/i;
const WEEKDAY_SEQUENCE_RE = /\bmon(?:day)?\b[\s\S]{0,600}\btue(?:sday)?\b[\s\S]{0,600}\bwed(?:nesday)?\b[\s\S]{0,600}\bthu(?:rsday)?\b[\s\S]{0,600}\bfri(?:day)?\b/i;
const LESSON_PLANNER_RE = /tool\s+used:\s*lesson\s+planner/i;
const CALENDAR_NAV_TOOL_RE = /tool\s+used:\s*calendar\s+navigation/i;
const TAKING_TO_CALENDAR_RE = /taking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?calendar/i;
const TAKING_TO_LESSON_RE = /taking\s+you(?:\s+over)?\s+to\s+(?:your\s+)?(?:new\s+)?lesson/i;
const OPENING_LESSON_RE = /opening\s+(?:your\s+)?(?:new\s+)?lesson/i;
const CALENDAR_CTA_RE = /\btake\s+me\s+to\s+calendar\b/i;
const GENERATE_IEP_GOALS_REPLY_RE = /^\s*generate\s+iep\s+goals?\s*$/i;

function looksLikeCompletedWeeklyPlan(message) {
  if (!message || message.role === 'user') return false;
  if (message?.actionResult?.type === 'weekly_prep') return false;

  const text = String(message.content || '');
  if (!text.trim()) return false;

  const hasCalendarNavigationLanguage =
    CALENDAR_NAV_TOOL_RE.test(text) ||
    LESSON_PLANNER_RE.test(text) ||
    TAKING_TO_CALENDAR_RE.test(text) ||
    TAKING_TO_LESSON_RE.test(text) ||
    OPENING_LESSON_RE.test(text) ||
    CALENDAR_CTA_RE.test(text);
  if (hasCalendarNavigationLanguage) return true;

  const hasWeeklyPlanHeading = WEEKLY_PLAN_TITLE_RE.test(text);
  const hasPlanStructure = WEEKLY_TABLE_HEADER_RE.test(text) || WEEKDAY_SEQUENCE_RE.test(text);
  const mentionsPlanner = LESSON_PLANNER_RE.test(text);

  return (hasWeeklyPlanHeading && hasPlanStructure) || (mentionsPlanner && hasPlanStructure);
}

const AgentMessageBubble = ({ message, isLatest = false, onSendMessage, onApprove, onEdit, onRegenerate, onTakeToCalendar, onTakeToIep }) => {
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

        {/* Action result card (for content generation) */}
        {message.actionResult && message.actionResult.type !== 'lesson_review' && (
          <ActionResultCard
            actionResult={message.actionResult}
            onSendMessage={onSendMessage}
            onApprove={onApprove}
            onEdit={onEdit}
            onRegenerate={onRegenerate}
            onTakeToCalendar={onTakeToCalendar}
          />
        )}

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
