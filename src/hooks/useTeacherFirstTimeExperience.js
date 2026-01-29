import { useState, useEffect, useCallback, useRef } from 'react';
import { teacherAPI } from '../services/api/teacherAPI';

/**
 * Storage key prefix for teacher tutorial state (localStorage fallback)
 */
const STORAGE_KEY_PREFIX = 'orbit_teacher_tutorial_';

/**
 * Teacher tutorial steps configuration
 * Updated for Bento dashboard with Brainstorm and Discover features
 */
export const TEACHER_TUTORIAL_STEPS = {
  WELCOME: 0,
  CREATE: 1,
  TOOLKIT: 2,
  BRAINSTORM: 3,
  DISCOVER: 4,
  START: 5,
};

export const TOTAL_STEPS = 6;

/**
 * Hook to manage first-time teacher experience and tutorial state
 * Syncs with backend for persistence across devices/sessions
 * Falls back to localStorage when offline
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

  // Track if we've already fetched from backend to avoid duplicate calls
  const hasFetched = useRef(false);

  // Storage key for this teacher (localStorage fallback)
  const storageKey = teacherId ? `${STORAGE_KEY_PREFIX}${teacherId}` : null;

  // Persist state to localStorage (as fallback/cache)
  const persistToLocal = useCallback((newState) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(newState));
    } catch (error) {
      console.error('Failed to persist teacher tutorial state to localStorage:', error);
    }
  }, [storageKey]);

  // Load tutorial state - first from backend, fallback to localStorage
  useEffect(() => {
    if (!teacherId || hasFetched.current) {
      if (!teacherId) setIsLoaded(true);
      return;
    }

    const loadTutorialState = async () => {
      hasFetched.current = true;

      try {
        // Try to fetch from backend first (source of truth)
        const response = await teacherAPI.getTutorialStatus();

        if (response.success && response.data) {
          const newState = {
            completed: response.data.completed,
            skipped: response.data.completed, // If completed on backend, treat as "done"
            completedAt: response.data.completedAt,
          };
          setTutorialState(newState);
          // Update localStorage cache
          persistToLocal(newState);
        } else {
          // Backend returned but no data - check localStorage
          loadFromLocalStorage();
        }
      } catch (error) {
        console.warn('Failed to fetch tutorial status from backend, using localStorage:', error);
        // Fallback to localStorage
        loadFromLocalStorage();
      }

      setIsLoaded(true);
    };

    const loadFromLocalStorage = () => {
      if (!storageKey) return;
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          setTutorialState(parsed);
        }
      } catch (error) {
        console.error('Failed to load teacher tutorial state from localStorage:', error);
      }
    };

    loadTutorialState();
  }, [teacherId, storageKey, persistToLocal]);

  /**
   * Move to the next tutorial step
   */
  const nextStep = useCallback(() => {
    setCurrentStep((prev) => {
      const next = prev + 1;
      if (next >= TOTAL_STEPS) {
        // Tutorial complete - will be handled by completeTutorial
        return prev;
      }
      return next;
    });
  }, []);

  /**
   * Move to the previous tutorial step
   */
  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, []);

  /**
   * Skip the tutorial (treated same as complete for backend)
   */
  const skipTutorial = useCallback(async () => {
    const newState = {
      completed: false,
      skipped: true,
      completedAt: new Date().toISOString(),
    };

    // Update local state immediately for responsive UI
    setTutorialState(newState);
    persistToLocal(newState);

    // Sync to backend (fire and forget)
    try {
      await teacherAPI.completeTutorial();
    } catch (error) {
      console.warn('Failed to sync tutorial skip to backend:', error);
      // Local state is already updated, so user won't see tutorial again this session
    }
  }, [persistToLocal]);

  /**
   * Complete the tutorial
   */
  const completeTutorial = useCallback(async () => {
    const newState = {
      completed: true,
      skipped: false,
      completedAt: new Date().toISOString(),
    };

    // Update local state immediately for responsive UI
    setTutorialState(newState);
    persistToLocal(newState);

    // Sync to backend (fire and forget)
    try {
      await teacherAPI.completeTutorial();
    } catch (error) {
      console.warn('Failed to sync tutorial completion to backend:', error);
      // Local state is already updated, so user won't see tutorial again this session
    }
  }, [persistToLocal]);

  /**
   * Reset the tutorial (for testing/debugging or "Replay Tour")
   */
  const resetTutorial = useCallback(async () => {
    const newState = {
      completed: false,
      skipped: false,
      completedAt: null,
    };

    // Update local state immediately
    setTutorialState(newState);
    setCurrentStep(0);
    persistToLocal(newState);

    // Sync to backend
    try {
      await teacherAPI.resetTutorial();
    } catch (error) {
      console.warn('Failed to sync tutorial reset to backend:', error);
    }
  }, [persistToLocal]);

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
