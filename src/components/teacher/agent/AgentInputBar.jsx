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
  { key: 'week', icon: Calendar, template: 'Plan my week', color: 'bg-teacher-chalk/10 text-teacher-chalk border-teacher-chalk/20 hover:bg-teacher-chalk/15' },
  { key: 'lesson', icon: BookOpen, template: 'Create a lesson about ', color: 'bg-teacher-ink/5 text-teacher-ink border-teacher-ink/10 hover:bg-teacher-ink/10' },
  { key: 'quiz', icon: ClipboardCheck, template: 'Generate a quiz on ', color: 'bg-teacher-gold/10 text-teacher-gold border-teacher-gold/20 hover:bg-teacher-gold/15' },
  { key: 'flashcards', icon: Layers, template: 'Make flashcards for ', color: 'bg-teacher-sage/10 text-teacher-sage border-teacher-sage/20 hover:bg-teacher-sage/15' },
  { key: 'subPlan', icon: ClipboardList, template: 'Create a sub plan for ', color: 'bg-teacher-terracotta/10 text-teacher-terracotta border-teacher-terracotta/20 hover:bg-teacher-terracotta/15' },
  { key: 'iep', icon: Target, template: 'Write IEP goals for a student who ', color: 'bg-teacher-plum/10 text-teacher-plum border-teacher-plum/20 hover:bg-teacher-plum/15' },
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
    <div className="bg-white/95 backdrop-blur-sm px-4 pt-3 pb-4 border-t border-teacher-ink/8">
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
          className="flex-1 px-4 py-2.5 rounded-xl border border-teacher-ink/10 bg-teacher-paper/50 text-sm text-teacher-ink placeholder:text-teacher-inkLight/50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40 disabled:opacity-50 transition-all"
        />
        <button
          onClick={handleSubmit}
          disabled={!inputValue.trim() || isLoading || disabled}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white flex items-center justify-center hover:shadow-lg hover:shadow-teacher-chalk/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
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
