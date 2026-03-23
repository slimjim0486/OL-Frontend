import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUp,
  Clock3,
  Loader2,
  Mic,
  Sparkles,
} from 'lucide-react';
import { useRealtimeTranscription } from '../../../hooks/useRealtimeTranscription';
import VoiceDictationOverlay from './VoiceDictationOverlay';

const AgentInputBar = forwardRef(({ onSend, isLoading = false, disabled = false, prefillDraft = null, loadingStatus = null }, ref) => {
  const { t } = useTranslation('teacher');
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);

  // Voice dictation
  const {
    state: dictationState,
    isDictating,
    isFallback,
    transcript,
    partialTranscript,
    audioLevel,
    durationFormatted,
    error: dictationError,
    startDictation,
    finishDictation,
    cancelDictation,
    clearError,
    isSupported: voiceSupported,
  } = useRealtimeTranscription({
    onTranscriptComplete: (text) => {
      if (text) {
        setInputValue(prev => prev ? prev + ' ' + text : text);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    },
  });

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

  const handleMicClick = () => {
    if (dictationError) clearError();
    startDictation();
  };

  const showMic = voiceSupported && !isLoading && !disabled;

  return (
    <div className="flex-shrink-0 sticky bottom-0 z-30 bg-white/95 backdrop-blur-sm px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] border-t border-teacher-ink/8">
      {isLoading && loadingStatus && (
        <div className="mb-3 rounded-2xl border border-teacher-chalk/15 bg-gradient-to-r from-teacher-chalk/8 to-teacher-gold/10 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-teacher-ink">
                <Sparkles className="w-4 h-4 text-teacher-chalk" />
                <span className="truncate">{loadingStatus.title}</span>
              </div>
              <p className="mt-0.5 text-xs text-teacher-inkLight leading-relaxed">
                {loadingStatus.subtitle}
              </p>
            </div>
            {loadingStatus.elapsed && (
              <div className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-teacher-inkLight">
                <Clock3 className="w-3.5 h-3.5" />
                <span className="font-mono tabular-nums">{loadingStatus.elapsed}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {isDictating ? (
          /* Dictation overlay replaces the text input */
          <VoiceDictationOverlay
            state={dictationState}
            transcript={transcript}
            partialTranscript={partialTranscript}
            audioLevel={audioLevel}
            durationFormatted={durationFormatted}
            error={dictationError}
            isFallback={isFallback}
            onDone={finishDictation}
            onCancel={cancelDictation}
          />
        ) : (
          /* Normal text input */
          <>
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

            {/* Mic button */}
            {showMic && (
              <button
                onClick={handleMicClick}
                className="w-10 h-10 rounded-xl border border-teacher-ink/10 bg-white text-teacher-inkLight/50 flex items-center justify-center hover:text-teacher-chalk hover:border-teacher-chalk/30 hover:bg-teacher-chalk/5 transition-all flex-shrink-0"
                title="Talk to Ollie"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}

            {/* Send button */}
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
          </>
        )}
      </div>
    </div>
  );
});

AgentInputBar.displayName = 'AgentInputBar';

export default AgentInputBar;
