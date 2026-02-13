import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  Trash2,
  MessageSquare,
  Loader2,
} from 'lucide-react';

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const SessionSidebar = ({
  sessions = [],
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  isLoading = false,
}) => {
  const { t } = useTranslation('teacher');
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <div className="flex flex-col h-full min-h-0 bg-white border-r border-teacher-ink/8 w-72">
      {/* Header + New Chat */}
      <div className="p-3 border-b border-teacher-ink/5">
        <button
          onClick={onNewSession}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white text-base font-medium hover:shadow-lg hover:shadow-teacher-chalk/20 disabled:opacity-50 transition-all"
        >
          <Plus className="w-4 h-4" />
          {t('agent.sessions.newChat', 'New Chat')}
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 min-h-0 overflow-y-auto py-2">
        {isLoading && sessions.length === 0 && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-teacher-inkLight/40 animate-spin" />
          </div>
        )}

        {!isLoading && sessions.length === 0 && (
          <div className="px-4 py-8 text-center">
            <MessageSquare className="w-8 h-8 text-teacher-inkLight/20 mx-auto mb-2" />
            <p className="text-base text-teacher-inkLight/50">
              {t('agent.sessions.empty', 'No conversations yet')}
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {sessions.map((session) => {
            const isActive = session.id === currentSessionId;
            const title = session.title || t('agent.sessions.untitled', 'Untitled chat');
            const rawPreview = session.lastMessagePreview || session.messages?.[0]?.content || '';
            const preview = rawPreview && rawPreview.length > 120 ? `${rawPreview.slice(0, 117)}...` : rawPreview;
            const time = formatRelativeTime(session.updatedAt || session.createdAt);

            return (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                onMouseEnter={() => setHoveredId(session.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectSession?.(session.id)}
                className={`relative mx-2 mb-1 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-teacher-chalk/8 border border-teacher-chalk/20'
                    : 'hover:bg-teacher-paper'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <MessageSquare
                    className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                      isActive ? 'text-teacher-chalk' : 'text-teacher-inkLight/40'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-base font-medium truncate ${
                          isActive ? 'text-teacher-chalk' : 'text-teacher-ink'
                        }`}
                      >
                        {title}
                      </h4>
                      <span className="text-xs text-teacher-inkLight/50 whitespace-nowrap flex-shrink-0">
                        {time}
                      </span>
                    </div>
                    {preview && (
                      <p className="text-sm text-teacher-inkLight/50 truncate mt-0.5">{preview}</p>
                    )}
                  </div>
                </div>

                {/* Delete button on hover */}
                {hoveredId === session.id && onDeleteSession && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="absolute top-2 right-2 p-1 rounded-md text-teacher-inkLight/40 hover:text-teacher-coral hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SessionSidebar;
