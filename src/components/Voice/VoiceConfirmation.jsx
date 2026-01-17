import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, RotateCcw, AlertTriangle, MessageCircle, Sparkles, X } from 'lucide-react';

/**
 * VoiceConfirmation - A delightful modal for confirming voice transcriptions
 * Features playful animations and child-friendly messaging
 */
const VoiceConfirmation = ({
  transcription,
  matchedOption = null,
  matchedOptionLabel = null,
  confidence = 1,
  onConfirm,
  onRetry,
  onCancel,
  ageGroup = 'OLDER',
  context = 'chat',
}) => {
  const isLowConfidence = confidence < 0.7;
  const isQuizContext = context === 'quiz' || context === 'exercise';

  // Size adjustments for age group
  const sizes = {
    YOUNG: {
      title: 'text-2xl',
      text: 'text-lg',
      button: 'px-6 py-4 text-lg',
      padding: 'p-6',
      icon: 32,
    },
    OLDER: {
      title: 'text-xl',
      text: 'text-base',
      button: 'px-5 py-3 text-base',
      padding: 'p-5',
      icon: 24,
    },
  };
  const size = sizes[ageGroup] || sizes.OLDER;

  const getTitle = () => {
    if (isQuizContext) {
      return matchedOption ? "Is this your answer?" : "Hmm, I didn't catch that";
    }
    return isLowConfidence ? "Let me check..." : "Ready to send!";
  };

  const getMessage = () => {
    if (isQuizContext) {
      if (!matchedOption) {
        return ageGroup === 'YOUNG'
          ? "I couldn't hear your answer. Want to try again?"
          : "I couldn't match that to an answer option. Try again or tap your choice.";
      }
      return isLowConfidence
        ? "I'm not 100% sure I heard you right. Did you say:"
        : "I heard you say:";
    }
    return isLowConfidence
      ? "The audio was a bit fuzzy. Is this correct?"
      : "Here's what I heard:";
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onCancel}
      >
        {/* Backdrop with blur */}
        <motion.div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
          className={`
            relative bg-white rounded-3xl ${size.padding} max-w-sm w-full mx-4
            border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]
            overflow-hidden
          `}
        >
          {/* Decorative top gradient */}
          <div className={`
            absolute top-0 left-0 right-0 h-2
            ${isLowConfidence
              ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400'
              : isQuizContext && matchedOption
              ? 'bg-gradient-to-r from-nanobanana-blue via-indigo-500 to-nanobanana-blue'
              : 'bg-gradient-to-r from-nanobanana-green via-emerald-400 to-nanobanana-green'
            }
          `} />

          {/* Close button */}
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onCancel}
            className="absolute top-3 right-3 w-8 h-8 bg-gray-100 border-2 border-black rounded-xl
                       flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                       hover:bg-gray-200 active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
          >
            <X className="w-4 h-4" strokeWidth={3} />
          </motion.button>

          {/* Header with icon */}
          <div className="flex items-center gap-3 mb-4 mt-2">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.1 }}
              className={`
                p-3 rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                ${isLowConfidence
                  ? 'bg-gradient-to-br from-amber-200 to-orange-200'
                  : isQuizContext && matchedOption
                  ? 'bg-gradient-to-br from-blue-200 to-indigo-200'
                  : 'bg-gradient-to-br from-green-200 to-emerald-200'
                }
              `}
            >
              {isLowConfidence ? (
                <AlertTriangle style={{ width: size.icon, height: size.icon }} className="text-amber-700" />
              ) : isQuizContext ? (
                <Sparkles style={{ width: size.icon, height: size.icon }} className="text-indigo-700" />
              ) : (
                <MessageCircle style={{ width: size.icon, height: size.icon }} className="text-green-700" />
              )}
            </motion.div>
            <motion.h3
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className={`${size.title} font-bold font-comic text-gray-800`}
            >
              {getTitle()}
            </motion.h3>
          </div>

          {/* Message */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-600 mb-4 text-sm"
          >
            {getMessage()}
          </motion.p>

          {/* Transcription display card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className={`
              relative rounded-2xl p-5 mb-5 border-3 border-black
              ${isLowConfidence
                ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300'
                : isQuizContext && matchedOption
                ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-300'
                : 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300'
              }
              shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
            `}
          >
            {/* Quiz answer display */}
            {isQuizContext && matchedOption ? (
              <div className="text-center">
                {/* Option label badge */}
                {matchedOptionLabel && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.3 }}
                    className="inline-block mb-3"
                  >
                    <span className="inline-flex items-center justify-center w-12 h-12 bg-nanobanana-blue
                                     text-white text-xl font-bold rounded-xl border-3 border-black
                                     shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {matchedOptionLabel}
                    </span>
                  </motion.div>
                )}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className={`${size.text} font-bold text-gray-800`}
                >
                  "{matchedOption}"
                </motion.p>
                {transcription && transcription.toLowerCase() !== matchedOption.toLowerCase() && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-gray-500 mt-3 italic"
                  >
                    (You said: "{transcription}")
                  </motion.p>
                )}
              </div>
            ) : (
              // Chat message display
              <div className="text-center">
                {/* Speech bubble styling */}
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="relative inline-block"
                >
                  <p className={`${size.text} text-gray-800 font-medium leading-relaxed`}>
                    "{transcription}"
                  </p>
                </motion.div>
              </div>
            )}

            {/* Confidence indicator for low confidence */}
            {isLowConfidence && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="mt-4 flex items-center justify-center gap-3"
              >
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((bar) => (
                    <motion.div
                      key={bar}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 0.45 + bar * 0.05 }}
                      className={`w-2 h-5 rounded-full ${
                        bar <= Math.ceil(confidence * 5)
                          ? 'bg-gradient-to-t from-amber-500 to-yellow-400'
                          : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                  Not sure
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="flex gap-3"
          >
            {/* Try Again button */}
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onRetry}
              className={`
                flex-1 ${size.button} font-bold rounded-xl
                bg-gradient-to-b from-gray-100 to-gray-200
                border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                hover:from-gray-200 hover:to-gray-300
                active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]
                active:translate-x-[2px] active:translate-y-[2px]
                flex items-center justify-center gap-2
                transition-all duration-150
              `}
            >
              <RotateCcw className="w-5 h-5" />
              <span>{ageGroup === 'YOUNG' ? 'Try Again' : 'Retry'}</span>
            </motion.button>

            {/* Confirm button - only show if we have something to confirm */}
            {(matchedOption || !isQuizContext) && (
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onConfirm}
                className={`
                  flex-1 ${size.button} font-bold rounded-xl text-white
                  bg-gradient-to-b from-nanobanana-green to-green-600
                  border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                  hover:from-green-500 hover:to-green-700
                  active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]
                  active:translate-x-[2px] active:translate-y-[2px]
                  flex items-center justify-center gap-2
                  transition-all duration-150
                `}
              >
                <Check className="w-5 h-5" strokeWidth={3} />
                <span>{ageGroup === 'YOUNG' ? "Yes!" : "Correct!"}</span>
              </motion.button>
            )}
          </motion.div>

          {/* Cancel hint */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.5 }}
            className="text-center text-xs text-gray-400 mt-4"
          >
            Tap outside or X to cancel
          </motion.p>

          {/* Decorative corner elements */}
          <div className="absolute bottom-3 left-3 w-6 h-6 border-l-4 border-b-4 border-gray-200 rounded-bl-xl" />
          <div className="absolute bottom-3 right-3 w-6 h-6 border-r-4 border-b-4 border-gray-200 rounded-br-xl" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VoiceConfirmation;
