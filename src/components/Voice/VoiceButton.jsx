import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, AlertCircle, Sparkles } from 'lucide-react';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { useVoice } from '../../context/VoiceContext';

/**
 * VoiceButton - A delightful push-to-talk voice button for children
 * Features playful animations, sound wave visualization, and age-appropriate sizing
 */
const VoiceButton = ({
  context = 'chat',
  contextId = null,
  onTranscription,
  onError,
  disabled = false,
  className = '',
  language = 'en', // Default to English to prevent misdetection
}) => {
  const { canUseVoice, voiceConfig } = useVoice();
  const [showTooltip, setShowTooltip] = useState(false);

  const ageGroup = voiceConfig?.ageGroup || 'OLDER';

  const handleRecordingComplete = useCallback(async ({ blob, mimeType, duration }) => {
    try {
      const formData = new FormData();
      formData.append('audio', blob, `recording.${mimeType.split('/')[1] || 'webm'}`);
      formData.append('contextType', contextTypeMap[context]);
      if (contextId) {
        formData.append('contextId', contextId);
      }
      // Always send language to prevent Whisper from misdetecting
      formData.append('language', language);
      onTranscription?.({ blob, mimeType, duration, formData });
    } catch (error) {
      console.error('Failed to process recording:', error);
      onError?.(error);
    }
  }, [context, contextId, onTranscription, onError, language]);

  const {
    isRecording,
    isProcessing,
    duration,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
    hasPermission,
    durationFormatted,
    remainingTimeFormatted,
    maxDurationMs,
  } = useVoiceRecorder({
    maxDurationMs: voiceConfig?.maxDurationMs || 30000,
    ageGroup,
    onRecordingComplete: handleRecordingComplete,
    onError,
  });

  if (!canUseVoice) return null;

  // Dynamic sizing based on age group
  const sizes = {
    YOUNG: { button: 72, icon: 32, ring: 88, wave: 6 },
    OLDER: { button: 56, icon: 24, ring: 72, wave: 4 },
  };
  const size = sizes[ageGroup] || sizes.OLDER;

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    if (isRecording) {
      stopRecording();
    } else if (!isProcessing) {
      const success = await startRecording();
      if (!success) {
        setShowTooltip(true);
        setTimeout(() => setShowTooltip(false), 3000);
      }
    }
  };

  const handleCancel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    cancelRecording();
  };

  // Generate dynamic audio level bars
  const generateWaveBars = () => {
    const barCount = 5;
    const bars = [];
    for (let i = 0; i < barCount; i++) {
      const baseHeight = 0.3 + Math.random() * 0.2;
      const dynamicHeight = baseHeight + (audioLevel * (0.5 + Math.random() * 0.5));
      bars.push(
        <motion.div
          key={i}
          className={`rounded-full bg-white`}
          style={{ width: size.wave }}
          animate={{
            height: isRecording ? [size.button * 0.2, size.button * dynamicHeight, size.button * 0.3] : size.button * 0.2,
          }}
          transition={{
            duration: 0.15 + (i * 0.03),
            repeat: isRecording ? Infinity : 0,
            repeatType: 'reverse',
          }}
        />
      );
    }
    return bars;
  };

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      {/* Recording indicator pill */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.8 }}
            className="absolute right-full mr-3 flex items-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500
                       px-3 py-1.5 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            {/* Pulsing recording dot */}
            <motion.div
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full bg-white"
            />
            <span className="text-sm font-bold text-white font-mono tracking-wide">
              {durationFormatted}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancel button when recording */}
      <AnimatePresence>
        {isRecording && (
          <motion.button
            initial={{ opacity: 0, scale: 0, rotate: -180 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0, rotate: 180 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            onClick={handleCancel}
            className="absolute -left-14 p-2 rounded-xl bg-gray-100 hover:bg-gray-200
                       border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                       active:shadow-none active:translate-x-[2px] active:translate-y-[2px]
                       transition-all duration-150"
            title="Cancel"
          >
            <X className="w-4 h-4 text-gray-700" strokeWidth={3} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expanding rings when recording */}
      <AnimatePresence>
        {isRecording && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-nanobanana-yellow"
              style={{ width: size.ring, height: size.ring, left: -(size.ring - size.button) / 2, top: -(size.ring - size.button) / 2 }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-nanobanana-green"
              style={{ width: size.ring, height: size.ring, left: -(size.ring - size.button) / 2, top: -(size.ring - size.button) / 2 }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Main voice button */}
      <motion.button
        onClick={handleClick}
        disabled={disabled || isProcessing}
        whileHover={!disabled && !isRecording ? { scale: 1.08, rotate: [0, -3, 3, 0] } : {}}
        whileTap={!disabled ? { scale: 0.92 } : {}}
        className={`
          relative flex items-center justify-center rounded-full
          transition-all duration-300 focus:outline-none
          border-4 border-black
          ${isRecording
            ? 'bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
            : isProcessing
            ? 'bg-gradient-to-br from-violet-400 to-purple-500 cursor-wait shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]'
            : disabled
            ? 'bg-gray-300 cursor-not-allowed shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]'
            : hasPermission === false
            ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
            : 'bg-gradient-to-br from-nanobanana-blue via-blue-500 to-indigo-600 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]'
          }
          ${!disabled && !isRecording && !isProcessing ? 'active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px]' : ''}
        `}
        style={{ width: size.button, height: size.button }}
        title={isRecording ? 'Stop recording' : 'Talk to Ollie'}
      >
        {/* Gradient overlay for depth */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/20 to-white/10 pointer-events-none" />

        {/* Inner content */}
        {isProcessing ? (
          // Processing: magical spinner
          <div className="relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0"
            >
              <Sparkles className="text-white" style={{ width: size.icon, height: size.icon }} />
            </motion.div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-2 h-2 rounded-full bg-white" />
            </motion.div>
          </div>
        ) : isRecording ? (
          // Recording: sound wave visualization
          <div className="flex items-center justify-center gap-1">
            {generateWaveBars()}
          </div>
        ) : hasPermission === false ? (
          // No permission: mic off icon
          <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5, delay: 0.5 }}>
            <MicOff className="text-white drop-shadow-lg" style={{ width: size.icon, height: size.icon }} />
          </motion.div>
        ) : (
          // Default: mic icon with sparkle
          <motion.div
            className="relative"
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Mic className="text-white drop-shadow-lg" style={{ width: size.icon, height: size.icon }} />
            <motion.div
              className="absolute -top-1 -right-1 w-3 h-3 bg-nanobanana-yellow rounded-full border border-black"
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>
        )}
      </motion.button>

      {/* "Talk to Ollie" label for YOUNG users */}
      {ageGroup === 'YOUNG' && !isRecording && !isProcessing && !disabled && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap"
        >
          <span className="text-xs font-bold text-gray-500 bg-white/80 px-2 py-0.5 rounded-full border border-gray-200">
            Tap to talk!
          </span>
        </motion.div>
      )}

      {/* Error/Permission tooltip */}
      <AnimatePresence>
        {(error || (showTooltip && hasPermission === false)) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute top-full mt-3 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-white border-3 border-black rounded-2xl p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] max-w-[250px]">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 rounded-xl border-2 border-amber-300">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">
                    {error || 'Oops! Microphone needed'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Please allow microphone access to talk to Ollie.
                  </p>
                </div>
              </div>
              <button
                onClick={() => { clearError(); setShowTooltip(false); }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-gray-100 border-2 border-black rounded-full
                           flex items-center justify-center text-gray-600 hover:bg-gray-200
                           shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                <X className="w-3 h-3" strokeWidth={3} />
              </button>
              {/* Speech bubble pointer */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l-3 border-t-3 border-black rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time remaining warning */}
      <AnimatePresence>
        {isRecording && duration > maxDurationMs - 5000 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-full mt-2 left-1/2 -translate-x-1/2"
          >
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500
                         px-3 py-1 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              {remainingTimeFormatted} left
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const contextTypeMap = {
  chat: 'CHAT_MESSAGE',
  quiz: 'QUIZ_ANSWER',
  exercise: 'EXERCISE_ANSWER',
  flashcard: 'FLASHCARD_RESPONSE',
};

export default VoiceButton;
