import { useEffect, useRef } from 'react';
import { Loader2, X, Check, Mic, AlertCircle } from 'lucide-react';
import { DictationState } from '../../../hooks/useRealtimeTranscription';

/**
 * Inline overlay that replaces the text input during voice dictation.
 * Shows streaming transcription text + audio level bars.
 */
const VoiceDictationOverlay = ({
  state,
  transcript,
  partialTranscript,
  audioLevel,
  durationFormatted,
  error,
  onDone,
  onCancel,
  isFallback,
}) => {
  const scrollRef = useRef(null);

  // Auto-scroll transcript area
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript, partialTranscript]);

  const isConnecting = state === DictationState.CONNECTING;
  const isProcessing = state === DictationState.PROCESSING;
  const isError = state === DictationState.ERROR;
  const hasText = !!(transcript || partialTranscript);

  return (
    <div className="flex-1 flex flex-col gap-2">
      {/* Transcript area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[44px] max-h-32 overflow-y-auto px-4 py-2.5 rounded-xl border border-teacher-chalk/30 bg-teacher-paper/60 text-base font-[Outfit]"
      >
        {isConnecting && (
          <div className="flex items-center gap-2 text-teacher-inkLight/60">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Connecting...</span>
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center gap-2 text-teacher-inkLight/60">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Transcribing...</span>
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2 text-red-500">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{error || 'Something went wrong'}</span>
          </div>
        )}

        {!isConnecting && !isProcessing && !isError && !hasText && (
          <span className="text-teacher-inkLight/50">Listening...</span>
        )}

        {!isConnecting && !isProcessing && !isError && hasText && (
          <p className="text-teacher-ink leading-relaxed">
            {transcript}
            {transcript && partialTranscript ? ' ' : ''}
            {partialTranscript && (
              <span className="text-teacher-inkLight/60">{partialTranscript}</span>
            )}
          </p>
        )}
      </div>

      {/* Bottom bar: audio indicator + buttons */}
      <div className="flex items-center gap-2">
        {/* Audio level bars */}
        <div className="flex items-center gap-0.5 h-6 flex-shrink-0">
          <AudioBars level={audioLevel} active={!isConnecting && !isProcessing && !isError} />
        </div>

        {/* Duration */}
        <span className="text-xs text-teacher-inkLight/50 font-mono tabular-nums min-w-[36px]">
          {durationFormatted}
        </span>

        {/* Fallback badge */}
        {isFallback && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-teacher-ink/5 text-teacher-inkLight/50">
            offline
          </span>
        )}

        <div className="flex-1" />

        {/* Cancel */}
        <button
          onClick={onCancel}
          className="w-8 h-8 rounded-lg border border-teacher-ink/10 bg-white text-teacher-inkLight/60 flex items-center justify-center hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all"
          title="Discard"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Done */}
        <button
          onClick={onDone}
          disabled={isConnecting || isProcessing}
          className="h-8 px-3 rounded-lg bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white text-sm font-medium flex items-center gap-1.5 hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          title="Use this text"
        >
          <Check className="w-3.5 h-3.5" />
          Done
        </button>
      </div>
    </div>
  );
};

/**
 * Animated audio level bars
 */
const AudioBars = ({ level, active }) => {
  const barCount = 4;
  const bars = [];
  for (let i = 0; i < barCount; i++) {
    // Stagger heights based on level + bar index
    const offset = [0.0, 0.15, 0.05, 0.1][i];
    const h = active
      ? Math.max(4, Math.min(20, (level + offset) * 24))
      : 4;
    bars.push(
      <div
        key={i}
        className="w-[3px] rounded-full transition-all duration-150"
        style={{
          height: `${h}px`,
          backgroundColor: active ? '#2D5A4A' : '#2D5A4A40',
        }}
      />
    );
  }
  return bars;
};

export default VoiceDictationOverlay;
