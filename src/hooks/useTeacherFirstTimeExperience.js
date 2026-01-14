import { useState, useEffect, useCallback } from 'react';

/**
 * Storage key prefix for teacher tutorial state
 */
const STORAGE_KEY_PREFIX = 'orbit_teacher_tutorial_';

/**
 * Teacher tutorial steps configuration
 */
export const TEACHER_TUTORIAL_STEPS = {
  WELCOME: 0,
  DASHBOARD: 1,
  CREATE: 2,
  TOOLKIT: 3,
  CREDITS: 4,
  START: 5,
};

export const TOTAL_STEPS = 6;

/**
 * Hook to manage first-time teacher experience and tutorial state
 *
 * @param {string} teacherId - The ID of the current teacher
 * @returns {Object} Tutorial state and control methods
 */
export const useTeacherFirstTimeExperience = (teacherId) => {
  const [tutorialState, setTutorialState] = useState({
    completed: false,
    skipped: false,
    completedAt: null,
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Storage key for this teacher
  const storageKey = teacherId ? `${STORAGE_KEY_PREFIX}${teacherId}` : null;

  // Load tutorial state from localStorage on mount
  useEffect(() => {
    if (!storageKey) {
      setIsLoaded(true);
      return;
    }

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setTutorialState(parsed);
      }
    } catch (error) {
      console.error('Failed to load teacher tutorial state:', error);
    }
    setIsLoaded(true);
  }, [storageKey]);

  // Persist state to localStorage
  const persistState = useCallback((newState) => {
    if (!storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(newState));
    } catch (error) {
      console.error('Failed to persist teacher tutorial state:', error);
    }
  }, [storageKey]);

  /**
   * Move to the next tutorial step
   */
  const nextStep = useCallback(() => {
    setCurrentStep((prev) => {
      const next = prev + 1;
      if (next >= TOTAL_STEPS) {
        // Tutorial complete
        const newState = {
          completed: true,
          skipped: false,
          completedAt: new Date().toISOString(),
        };
        setTutorialState(newState);
        persistState(newState);
        return prev; // Keep at last step
      }
      return next;
    });
  }, [persistState]);

  /**
   * Move to the previous tutorial step
   */
  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, []);

  /**
   * Skip the tutorial
   */
  const skipTutorial = useCallback(() => {
    const newState = {
      completed: false,
      skipped: true,
      completedAt: new Date().toISOString(),
    };
    setTutorialState(newState);
    persistState(newState);
  }, [persistState]);

  /**
   * Complete the tutorial
   */
  const completeTutorial = useCallback(() => {
    const newState = {
      completed: true,
      skipped: false,
      completedAt: new Date().toISOString(),
    };
    setTutorialState(newState);
    persistState(newState);
  }, [persistState]);

  /**
   * Reset the tutorial (for testing/debugging or "Replay Tour")
   */
  const resetTutorial = useCallback(() => {
    const newState = {
      completed: false,
      skipped: false,
      completedAt: null,
    };
    setTutorialState(newState);
    setCurrentStep(0);
    persistState(newState);
  }, [persistState]);

  /**
   * Go to a specific step
   */
  const goToStep = useCallback((step) => {
    if (step >= 0 && step < TOTAL_STEPS) {
      setCurrentStep(step);
    }
  }, []);

  // Determine if tutorial should be shown
  // Show if: loaded AND has teacherId AND not completed AND not skipped
  const showTutorial = isLoaded &&
    !!teacherId &&
    !tutorialState.completed &&
    !tutorialState.skipped;

  return {
    // State
    showTutorial,
    isLoaded,
    currentStep,
    totalSteps: TOTAL_STEPS,
    tutorialState,

    // Actions
    nextStep,
    prevStep,
    goToStep,
    skipTutorial,
    completeTutorial,
    resetTutorial,

    // Step helpers
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === TOTAL_STEPS - 1,
    progress: ((currentStep + 1) / TOTAL_STEPS) * 100,
  };
};

export default useTeacherFirstTimeExperience;
