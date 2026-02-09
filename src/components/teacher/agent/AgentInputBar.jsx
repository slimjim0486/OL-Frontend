import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  ArrowUp,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Layers,
  ClipboardList,
  Target,
  Loader2,
} from 'lucide-react';

const QUICK_ACTIONS = [
  { key: 'week', icon: Calendar, template: 'Plan my week', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { key: 'lesson', icon: BookOpen, template: 'Create a lesson about ', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { key: 'quiz', icon: ClipboardCheck, template: 'Generate a quiz on ', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { key: 'flashcards', icon: Layers, template: 'Make flashcards for ', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { key: 'subPlan', icon: ClipboardList, template: 'Create a sub plan for ', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { key: 'iep', icon: Target, template: 'Write IEP goals for a student who ', color: 'bg-rose-50 text-rose-700 border-rose-200' },
];

const AgentInputBar = ({ onSend, isLoading = false, disabled = false }) => {
  const { t } = useTranslation('teacher');
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = useCallback(() => {
    const text = inputValue.trim();
    if (!text || isLoading || disabled) return;
    onSend?.(text);
    setInputValue('');
  }, [inputValue, isLoading, disabled, onSend]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChipClick = (template) => {
    setInputValue(template);
    inputRef.current?.focus();
  };

  return (
    <div className="border-t border-gray-200 bg-white px-4 pt-3 pb-4">
      {/* Quick action chips */}
      <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.key}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleChipClick(action.template)}
              disabled={isLoading || disabled}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap disabled:opacity-40 transition-colors ${action.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t(`agent.quickActions.${action.key}`, action.key.charAt(0).toUpperCase() + action.key.slice(1))}
            </motion.button>
          );
        })}
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('agent.chat.placeholder', 'Ask Ollie anything...')}
          disabled={isLoading || disabled}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 disabled:opacity-50 transition-all"
        />
        <button
          onClick={handleSubmit}
          disabled={!inputValue.trim() || isLoading || disabled}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <ArrowUp className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
};

export default AgentInputBar;
