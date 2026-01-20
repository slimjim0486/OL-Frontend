import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

/**
 * EncouragementContext
 *
 * Manages the global state for Ollie's encouragement celebrations.
 * Used to display personalized encouragement messages after:
 * - Quiz completion
 * - Lesson completion
 * - Streak milestones
 * - Achievement unlocks
 */

const EncouragementContext = createContext(null);

/**
 * Encouragement types
 */
export const ENCOURAGEMENT_TYPES = {
  QUIZ: 'quiz',
  LESSON: 'lesson',
  STREAK: 'streak',
  MILESTONE: 'milestone',
};

/**
 * EncouragementProvider
 *
 * Wraps the app to provide encouragement display capabilities.
 */
export function EncouragementProvider({ children }) {
  // Current encouragement state
  const [encouragement, setEncouragement] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  // Queue for multiple encouragements (e.g., quiz complete + level up)
  const [queue, setQueue] = useState([]);

  /**
   * Show an encouragement message
   *
   * @param {Object} params
   * @param {string} params.message - The encouragement message from Ollie
   * @param {number} params.score - Optional score (0-100) for performance-based styling
   * @param {'quiz' | 'lesson' | 'streak' | 'milestone'} params.type - Type of achievement
   * @param {'YOUNG' | 'OLDER'} params.ageGroup - Child's age group for styling
   * @param {number} params.autoDismissMs - Auto-dismiss delay in ms (default: 5000)
   * @param {Object} params.metadata - Additional data (xpAwarded, levelUp, etc.)
   */
  const showEncouragement = useCallback((params) => {
    const newEncouragement = {
      id: Date.now(),
      message: params.message,
      score: params.score,
      type: params.type || ENCOURAGEMENT_TYPES.QUIZ,
      ageGroup: params.ageGroup || 'OLDER',
      autoDismissMs: params.autoDismissMs ?? 5000,
      metadata: params.metadata || {},
    };

    // If already showing encouragement, queue this one
    if (isVisible) {
      setQueue(prev => [...prev, newEncouragement]);
    } else {
      setEncouragement(newEncouragement);
      setIsVisible(true);
    }
  }, [isVisible]);

  /**
   * Dismiss the current encouragement
   */
  const dismissEncouragement = useCallback(() => {
    setIsVisible(false);

    // After animation completes, check if there are queued encouragements
    setTimeout(() => {
      setEncouragement(null);

      if (queue.length > 0) {
        const [next, ...rest] = queue;
        setQueue(rest);
        setEncouragement(next);
        setIsVisible(true);
      }
    }, 300); // Match exit animation duration
  }, [queue]);

  /**
   * Clear all encouragements (current + queued)
   */
  const clearAllEncouragements = useCallback(() => {
    setIsVisible(false);
    setEncouragement(null);
    setQueue([]);
  }, []);

  /**
   * Show quiz completion encouragement
   * Convenience method that formats quiz results
   */
  const showQuizEncouragement = useCallback(({
    message,
    score,
    correctCount,
    totalQuestions,
    ageGroup,
    xpAwarded,
    leveledUp,
    newLevel,
  }) => {
    showEncouragement({
      message: message || `Great job! You got ${correctCount} out of ${totalQuestions} correct!`,
      score: score ?? Math.round((correctCount / totalQuestions) * 100),
      type: ENCOURAGEMENT_TYPES.QUIZ,
      ageGroup,
      metadata: {
        correctCount,
        totalQuestions,
        xpAwarded,
        leveledUp,
        newLevel,
      },
    });
  }, [showEncouragement]);

  /**
   * Show lesson completion encouragement
   */
  const showLessonEncouragement = useCallback(({
    message,
    ageGroup,
    xpAwarded,
    leveledUp,
    newLevel,
  }) => {
    showEncouragement({
      message: message || "Amazing! You've completed this lesson! 🎉",
      type: ENCOURAGEMENT_TYPES.LESSON,
      ageGroup,
      // Lesson completion shows as "excellent" tier
      score: 85,
      metadata: {
        xpAwarded,
        leveledUp,
        newLevel,
      },
    });
  }, [showEncouragement]);

  /**
   * Show streak celebration
   */
  const showStreakEncouragement = useCallback(({
    message,
    streakCount,
    ageGroup,
  }) => {
    showEncouragement({
      message: message || `🔥 ${streakCount} day streak! Keep it up!`,
      type: ENCOURAGEMENT_TYPES.STREAK,
      ageGroup,
      // Streaks show as "excellent" tier
      score: 90,
      metadata: {
        streakCount,
      },
    });
  }, [showEncouragement]);

  // Context value
  const value = useMemo(() => ({
    // Current state
    encouragement,
    isVisible,
    queueLength: queue.length,

    // Actions
    showEncouragement,
    dismissEncouragement,
    clearAllEncouragements,

    // Convenience methods
    showQuizEncouragement,
    showLessonEncouragement,
    showStreakEncouragement,
  }), [
    encouragement,
    isVisible,
    queue.length,
    showEncouragement,
    dismissEncouragement,
    clearAllEncouragements,
    showQuizEncouragement,
    showLessonEncouragement,
    showStreakEncouragement,
  ]);

  return (
    <EncouragementContext.Provider value={value}>
      {children}
    </EncouragementContext.Provider>
  );
}

/**
 * Hook to use encouragement context
 */
export function useEncouragement() {
  const context = useContext(EncouragementContext);
  if (!context) {
    throw new Error('useEncouragement must be used within an EncouragementProvider');
  }
  return context;
}

/**
 * Hook that safely returns encouragement context or null
 * Use this when the context might not be available
 */
export function useEncouragementSafe() {
  return useContext(EncouragementContext);
}

export { EncouragementContext };
export default EncouragementContext;
