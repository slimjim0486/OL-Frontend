import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactConfetti from 'react-confetti';
import { FileQuestion, Layers, GraduationCap, ClipboardList, Target, ChevronRight } from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const STORAGE_KEY = 'orbit_generation_count';
const CELEBRATED_KEY = 'orbit_first_gen_celebrated';

/**
 * Get the total generation count from localStorage.
 */
export function getGenerationCount() {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
  } catch {
    return 0;
  }
}

/**
 * Increment the generation count. Call this after every successful generation.
 * Returns the new count.
 */
export function recordGeneration() {
  const count = getGenerationCount() + 1;
  try {
    localStorage.setItem(STORAGE_KEY, String(count));
  } catch {
    // localStorage not available
  }
  return count;
}

const CROSS_TOOL_SUGGESTIONS = {
  quiz: [
    { icon: Layers, label: 'Create flashcards on the same topic', path: '/teacher/flashcards', color: 'text-teacher-gold' },
    { icon: GraduationCap, label: 'Build a full lesson plan', path: '/teacher/content/create', color: 'text-teacher-chalk' },
  ],
  flashcards: [
    { icon: FileQuestion, label: 'Generate a quiz to test retention', path: '/teacher/quiz', color: 'text-teacher-plum' },
    { icon: GraduationCap, label: 'Create a lesson plan', path: '/teacher/content/create', color: 'text-teacher-chalk' },
  ],
  lesson: [
    { icon: FileQuestion, label: 'Create a quiz for this lesson', path: '/teacher/quiz', color: 'text-teacher-plum' },
    { icon: Layers, label: 'Make flashcards for key vocabulary', path: '/teacher/flashcards', color: 'text-teacher-gold' },
  ],
  sub_plan: [
    { icon: GraduationCap, label: 'Create a lesson plan', path: '/teacher/content/create', color: 'text-teacher-chalk' },
    { icon: Target, label: 'Draft IEP goals', path: '/teacher/iep-goals', color: 'text-teacher-plum' },
  ],
  iep: [
    { icon: GraduationCap, label: 'Create a differentiated lesson', path: '/teacher/content/create', color: 'text-teacher-chalk' },
    { icon: ClipboardList, label: 'Prepare a sub plan', path: '/teacher/sub-plans', color: 'text-teacher-sage' },
  ],
};

/**
 * Celebration overlay shown after a teacher's first-ever generation.
 * Shows confetti for 3s then cross-tool suggestions.
 *
 * @param {string} toolType - 'quiz' | 'flashcards' | 'lesson' | 'sub_plan' | 'iep'
 * @param {boolean} show - Whether to show the celebration
 * @param {function} onDismiss - Called when teacher dismisses
 */
const FirstGenerationCelebration = ({ toolType = 'lesson', show = false, onDismiss }) => {
  const { buildPath } = useLocalizedPath();
  const [showConfetti, setShowConfetti] = useState(false);
  const suggestions = CROSS_TOOL_SUGGESTIONS[toolType] || CROSS_TOOL_SUGGESTIONS.lesson;

  useEffect(() => {
    if (show) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <>
          {showConfetti && (
            <ReactConfetti
              width={window.innerWidth}
              height={window.innerHeight}
              recycle={false}
              numberOfPieces={200}
              colors={['#D4A853', '#2D5A4A', '#7B5EA7', '#7BAE7F', '#E8C97A']}
              style={{ position: 'fixed', top: 0, left: 0, zIndex: 9999, pointerEvents: 'none' }}
            />
          )}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-teacher-gold/10 via-teacher-chalk/5 to-teacher-plum/10 border border-teacher-gold/20"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-teacher-ink">
                  Your first creation — nice work!
                </h3>
                <p className="text-sm text-teacher-inkLight mt-1">
                  Teachers who use 2+ tools save the most time. Try one of these next:
                </p>
              </div>
              <button
                onClick={onDismiss}
                className="text-teacher-inkLight hover:text-teacher-ink transition-colors p-1"
                aria-label="Dismiss"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {suggestions.map((s, i) => (
                <Link
                  key={i}
                  to={buildPath(s.path)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-teacher-ink/8 hover:border-teacher-chalk/30 hover:shadow-teacher transition-all group"
                >
                  <s.icon className={`w-5 h-5 ${s.color} flex-shrink-0`} />
                  <span className="text-sm font-medium text-teacher-ink">{s.label}</span>
                  <ChevronRight className="w-4 h-4 text-teacher-inkLight ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default FirstGenerationCelebration;
