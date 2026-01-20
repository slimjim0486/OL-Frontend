import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Zap } from 'lucide-react';

/**
 * Toast notification for when AI model fallback is triggered
 * Shows when the system switches from Flash to Pro for complex content
 */
const ModelFallbackToast = ({
  isVisible,
  onClose,
  fallbackReason,
  duration = 6000
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  // Get user-friendly message based on fallback reason
  const getMessage = () => {
    switch (fallbackReason) {
      case 'high_grade':
        return 'Advanced content detected! Using our most powerful AI for better analysis.';
      case 'complex_content':
        return 'Complex material detected! Switching to advanced AI for deeper understanding.';
      case 'advanced_subject':
        return 'Advanced subject matter! Using our most capable AI model.';
      case 'large_document':
        return 'Large document detected! Using advanced AI for thorough analysis.';
      case 'truncated_response':
      case 'missing_fields':
      case 'low_confidence':
        return 'Enhancing analysis with our most powerful AI model...';
      case 'flash_error':
        return 'Switching to advanced AI for better results...';
      default:
        return 'Using advanced AI for comprehensive analysis...';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 50, x: '-50%' }}
          className="fixed bottom-24 left-1/2 z-50 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg p-4 max-w-md"
        >
          <div className="flex items-center gap-3">
            {/* Icon */}
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Zap className="w-3.5 h-3.5 text-yellow-300" />
                <span className="text-xs font-semibold text-purple-200 uppercase tracking-wide">
                  Advanced Analysis
                </span>
              </div>
              <p className="text-sm font-medium text-white">
                {getMessage()}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4 text-white/80" />
            </button>
          </div>

          {/* Progress bar */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-b-2xl"
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModelFallbackToast;
