import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUp,
  Loader2,
} from 'lucide-react';

const AgentInputBar = forwardRef(({ onSend, isLoading = false, disabled = false, prefillDraft = null }, ref) => {
  const { t } = useTranslation('teacher');
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
  }));

  useEffect(() => {
    const prefillText = prefillDraft?.text;
    if (!prefillText) return;
    setInputValue(prefillText);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [prefillDraft]);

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

  return (
    <div className="flex-shrink-0 sticky bottom-0 z-30 bg-white/95 backdrop-blur-sm px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] border-t border-teacher-ink/8">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('agent.chat.placeholder', 'Ask Ollie anything...')}
          disabled={isLoading || disabled}
          className="flex-1 px-4 py-2.5 rounded-xl border border-teacher-ink/10 bg-teacher-paper/50 text-base text-teacher-ink placeholder:text-teacher-inkLight/50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40 disabled:opacity-50 transition-all"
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
});

AgentInputBar.displayName = 'AgentInputBar';

export default AgentInputBar;
