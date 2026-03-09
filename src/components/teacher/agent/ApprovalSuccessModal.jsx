import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, BookOpen, ClipboardCheck, Layers, ClipboardList,
  Target, Mail, MessageSquare, ArrowRight, X,
} from 'lucide-react';

const TYPE_META = {
  lesson: { icon: BookOpen, label: 'Lesson Plan', color: 'text-teacher-chalk', bg: 'bg-teacher-chalk/10' },
  quiz: { icon: ClipboardCheck, label: 'Quiz', color: 'text-teacher-gold', bg: 'bg-teacher-gold/10' },
  flashcards: { icon: Layers, label: 'Flashcards', color: 'text-teacher-plum', bg: 'bg-teacher-plum/10' },
  sub_plan: { icon: ClipboardList, label: 'Sub Plan', color: 'text-teacher-sage', bg: 'bg-teacher-sage/10' },
  iep: { icon: Target, label: 'IEP Goals', color: 'text-teacher-coral', bg: 'bg-teacher-coral/10' },
  parent_email: { icon: Mail, label: 'Parent Email', color: 'text-teacher-chalk', bg: 'bg-teacher-chalk/10' },
  report_comments: { icon: MessageSquare, label: 'Report Comments', color: 'text-teacher-plum', bg: 'bg-teacher-plum/10' },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 25, stiffness: 350, delay: 0.05 },
  },
  exit: { opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.15 } },
};

const checkVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: 'spring', damping: 12, stiffness: 200, delay: 0.2 },
  },
};

const ringVariants = {
  hidden: { scale: 0.6, opacity: 0 },
  visible: {
    scale: 1,
    opacity: [0, 0.4, 0],
    transition: { duration: 1.2, delay: 0.3, ease: 'easeOut' },
  },
};

export default function ApprovalSuccessModal({
  isOpen,
  onClose,
  onNavigateToContent,
  contentType,
  contentTitle,
  savedToLibrary = true,
}) {
  const meta = TYPE_META[contentType] || TYPE_META.lesson;
  const TypeIcon = meta.icon;

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  // Dismiss on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleNavigate = useCallback(() => {
    onClose();
    onNavigateToContent?.();
  }, [onClose, onNavigateToContent]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="approval-backdrop"
            className="fixed inset-0 z-50 bg-teacher-ink/15 backdrop-blur-[2px]"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            key="approval-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <motion.div
              className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl shadow-teacher-ink/10 border border-teacher-ink/8 overflow-hidden pointer-events-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 p-1 rounded-lg text-teacher-inkLight/50 hover:text-teacher-inkLight hover:bg-teacher-ink/5 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Top accent gradient */}
              <div className="h-1 bg-gradient-to-r from-teacher-sage via-teacher-chalk to-teacher-sage" />

              <div className="px-6 pt-6 pb-5">
                {/* Animated check icon */}
                <div className="relative flex items-center justify-center mb-4">
                  {/* Expanding ring */}
                  <motion.div
                    className="absolute w-20 h-20 rounded-full border-2 border-teacher-sage/30"
                    variants={ringVariants}
                    initial="hidden"
                    animate="visible"
                  />
                  {/* Check circle */}
                  <motion.div
                    className="w-14 h-14 rounded-full bg-teacher-sage/10 flex items-center justify-center"
                    variants={checkVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <CheckCircle2 className="w-8 h-8 text-teacher-sage" strokeWidth={2} />
                  </motion.div>
                </div>

                {/* Title */}
                <motion.h3
                  className="text-center font-display text-lg font-semibold text-teacher-ink mb-1"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  {savedToLibrary ? 'Saved to My Content' : 'Ready to Review'}
                </motion.h3>

                {/* Description */}
                <motion.p
                  className="text-center text-sm text-teacher-inkLight mb-5"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  {savedToLibrary
                    ? 'You can find it anytime in your content library.'
                    : 'Open the dedicated page to review the full output.'}
                </motion.p>

                {/* Content card preview */}
                <motion.div
                  className="flex items-center gap-3 p-3 rounded-xl bg-teacher-cream/60 border border-teacher-ink/6 mb-5"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${meta.bg}`}>
                    <TypeIcon className={`w-5 h-5 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${meta.color}`}>
                      {meta.label}
                    </span>
                    <p className="text-sm font-medium text-teacher-ink truncate mt-0.5">
                      {contentTitle || 'Untitled'}
                    </p>
                  </div>
                </motion.div>

                {/* Actions */}
                <motion.div
                  className="flex flex-col gap-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <button
                    onClick={handleNavigate}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight border-2 border-teacher-chalkDark/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm shadow-teacher-chalk/20"
                  >
                    {savedToLibrary ? 'View in My Content' : 'Open Output'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-ink/5 transition-colors"
                  >
                    Keep chatting
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
