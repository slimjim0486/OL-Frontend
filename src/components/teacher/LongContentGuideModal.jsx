import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  FileEdit,
  MessageSquare,
  Lightbulb,
  ArrowRight,
  Sparkles,
  ScrollText,
} from 'lucide-react';

/**
 * Floating scroll/document animation
 */
const FloatingScroll = ({ delay, x }) => (
  <motion.div
    className="absolute pointer-events-none"
    style={{ left: `${x}%` }}
    initial={{ y: 0, opacity: 0, scale: 0.5 }}
    animate={{
      y: [-10, -50],
      opacity: [0, 0.6, 0.6, 0],
      scale: [0.5, 1, 1, 0.8],
      rotate: [0, 10, -10, 0],
    }}
    transition={{
      duration: 4,
      delay,
      repeat: Infinity,
      ease: 'easeOut',
    }}
  >
    <ScrollText className="w-4 h-4 text-teacher-sage/40" />
  </motion.div>
);

/**
 * LongContentGuideModal Component
 *
 * A friendly, non-technical modal that appears when users try to type
 * more than 500 characters in the "Describe" chat input.
 * Guides them to use the "Paste" tab for longer content.
 */
const LongContentGuideModal = ({
  isOpen,
  onClose,
  onSwitchToPaste,
  currentLength = 0,
}) => {
  if (!isOpen) return null;

  const handleSwitchToPaste = () => {
    onSwitchToPaste?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-teacher-ink/60 backdrop-blur-sm"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.02) 1px, transparent 0)`,
              backgroundSize: '20px 20px',
            }}
          />

          {/* Floating document animations */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[20, 40, 60, 80].map((x, i) => (
              <FloatingScroll key={i} delay={i * 0.8} x={x} />
            ))}
          </div>

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="relative w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Decorative top gradient bar */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teacher-sage via-teacher-chalk to-teacher-gold" />

              {/* Close button */}
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-teacher-ink/5 hover:bg-teacher-ink/10 transition-colors"
              >
                <X className="w-4 h-4 text-teacher-inkLight" />
              </motion.button>

              {/* Content */}
              <div className="p-5 pt-6">
                {/* Header with icon */}
                <div className="flex items-start gap-3 mb-4">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', delay: 0.1 }}
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-sage/20 to-teacher-chalk/10 flex items-center justify-center flex-shrink-0"
                  >
                    <Lightbulb className="w-6 h-6 text-teacher-sage" />
                  </motion.div>

                  <div className="flex-1 pt-1">
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="text-lg font-bold text-teacher-ink mb-0.5"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      Looks like you have a lot to share!
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.25 }}
                      className="text-sm text-teacher-inkLight"
                    >
                      No problem - we've got a better spot for that
                    </motion.p>
                  </div>
                </div>

                {/* Explanation cards */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="space-y-2.5 mb-5"
                >
                  {/* Describe tab info */}
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-teacher-chalk/5 border border-teacher-chalk/10">
                    <div className="w-8 h-8 rounded-lg bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-teacher-chalk" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-teacher-ink mb-0.5">Describe</p>
                      <p className="text-xs text-teacher-inkLight leading-relaxed">
                        Best for quick topic ideas like <span className="italic">"fractions lesson for 4th grade"</span>
                      </p>
                    </div>
                  </div>

                  {/* Paste tab info - highlighted */}
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-teacher-sage/10 to-teacher-sage/5 border-2 border-teacher-sage/30 shadow-sm">
                    <div className="w-8 h-8 rounded-lg bg-teacher-sage/20 flex items-center justify-center flex-shrink-0">
                      <FileEdit className="w-4 h-4 text-teacher-sage" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-teacher-ink">Paste</p>
                        <span className="px-1.5 py-0.5 text-[9px] font-semibold text-teacher-sage bg-teacher-sage/15 rounded-full">
                          RECOMMENDED
                        </span>
                      </div>
                      <p className="text-xs text-teacher-inkLight leading-relaxed">
                        Perfect for lesson notes, curriculum text, or any detailed content you want to transform
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Character count indicator */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-center justify-center gap-2 mb-4 text-xs text-teacher-inkLight"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-teacher-ink">{currentLength.toLocaleString()}</span>
                    <span>/</span>
                    <span>500</span>
                    <span>characters typed</span>
                  </div>
                </motion.div>

                {/* Actions */}
                <div className="space-y-2">
                  <motion.button
                    onClick={handleSwitchToPaste}
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 px-4 bg-gradient-to-r from-teacher-sage to-teacher-sageLight text-white font-semibold rounded-xl shadow-md shadow-teacher-sage/20 hover:shadow-lg hover:shadow-teacher-sage/25 transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <FileEdit className="w-4 h-4" />
                    Switch to Paste
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <button
                    onClick={onClose}
                    className="w-full py-2.5 px-4 text-teacher-inkLight hover:text-teacher-ink transition-colors text-xs font-medium"
                  >
                    I'll shorten my description instead
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LongContentGuideModal;
