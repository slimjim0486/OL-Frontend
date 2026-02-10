import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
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

const AgentMessageBubble = ({ message, onApprove, onEdit, onRegenerate }) => {
  const isUser = message.role === 'user';
  const timeLabel = useMemo(() => formatRelativeTime(message.createdAt), [message.createdAt]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} group`}
    >
      {/* Assistant avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`max-w-[80%] ${isUser ? '' : ''}`}>
        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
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
        {message.actionResult && (
          <ActionResultCard
            actionResult={message.actionResult}
            onApprove={onApprove}
            onEdit={onEdit}
            onRegenerate={onRegenerate}
          />
        )}

        {/* Timestamp */}
        {timeLabel && (
          <span
            className={`block mt-1 text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ${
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
