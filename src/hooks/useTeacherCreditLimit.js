import { useState, useCallback } from 'react';
import { useTeacherAuth } from '../context/TeacherAuthContext';

/**
 * Operation credit costs (should match backend OPERATION_ESTIMATES)
 * These are estimates in credits (1 credit = 1000 tokens)
 */
const OPERATION_CREDITS = {
  CONTENT_ANALYSIS: 5,
  LESSON_GENERATION: 8,
  QUIZ_GENERATION: 3,
  FLASHCARD_GENERATION: 3,
  INFOGRAPHIC_GENERATION: 2,
  GRADING_SINGLE: 4,
  GRADING_BATCH: 4, // per submission
  FEEDBACK_GENERATION: 2,
  AUDIO_UPDATE: 8,
  SUB_PLAN_GENERATION: 4,
  IEP_GOAL_GENERATION: 5,
  BRAINSTORM: 1,
};

/**
 * Hook to manage teacher credit limit modal state and logic
 *
 * Usage:
 * ```jsx
 * const {
 *   showLimitModal,
 *   setShowLimitModal,
 *   modalProps,
 *   checkCredits,
 *   canAfford,
 * } = useTeacherCreditLimit();
 *
 * // Before performing an operation:
 * const proceed = checkCredits('LESSON_GENERATION');
 * if (!proceed) return; // Modal will show automatically
 *
 * // In your component:
 * <TeacherCreditLimitModal
 *   isOpen={showLimitModal}
 *   onClose={() => setShowLimitModal(false)}
 *   {...modalProps}
 * />
 * ```
 */
export function useTeacherCreditLimit() {
  const { quota, teacher } = useTeacherAuth();
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [modalMode, setModalMode] = useState('limit_reached');
  const [creditsNeeded, setCreditsNeeded] = useState(0);

  // Extract credit info from quota
  const isTrialActive = Boolean(quota?.trial?.isActive);
  const isUnlimited = quota?.pricingModel === 'DOWNLOADS' || quota?.isUnlimited === true;
  const creditsUsed = quota?.credits?.used ?? 0;
  const creditsTotal = quota?.credits?.total ?? 30;
  const creditsRemaining = isUnlimited
    ? Number.MAX_SAFE_INTEGER
    : (isTrialActive ? Number.MAX_SAFE_INTEGER : Math.max(0, creditsTotal - creditsUsed));
  const resetDate = quota?.quota?.resetDate ?? null;
  const currentTier = quota?.subscriptionTier ?? teacher?.subscriptionTier ?? 'FREE';
  const percentUsed = isUnlimited
    ? 0
    : (isTrialActive ? 0 : (creditsTotal > 0 ? (creditsUsed / creditsTotal) * 100 : 100));

  /**
   * Check if the teacher can afford an operation
   * Returns true if they can, false otherwise
   */
  const canAfford = useCallback(
    (operation, customCredits = null) => {
      if (isUnlimited || isTrialActive) return true;
      if (operation === 'LESSON_GENERATION' && creditsRemaining > 0) return true;
      const needed = customCredits ?? OPERATION_CREDITS[operation] ?? 5;
      return creditsRemaining >= needed;
    },
    [creditsRemaining, isTrialActive, isUnlimited]
  );

  /**
   * Check credits before an operation and show modal if needed
   * Returns true if operation can proceed, false if blocked
   *
   * @param {string} operation - Operation type from OPERATION_CREDITS
   * @param {number} customCredits - Optional custom credit amount
   * @param {object} options - Additional options
   * @param {boolean} options.showWarningAt90 - Show warning at 90% usage (default: false)
   * @returns {boolean} - Whether the operation can proceed
   */
  const checkCredits = useCallback(
    (operation, customCredits = null, options = {}) => {
      if (isUnlimited || isTrialActive) return true;
      if (operation === 'LESSON_GENERATION' && creditsRemaining > 0) {
        return true;
      }
      const needed = customCredits ?? OPERATION_CREDITS[operation] ?? 5;
      setCreditsNeeded(needed);

      // Check if at/over limit
      if (percentUsed >= 100) {
        setModalMode('limit_reached');
        setShowLimitModal(true);
        return false;
      }

      // Check if operation would exceed remaining credits
      if (needed > creditsRemaining) {
        setModalMode('insufficient');
        setShowLimitModal(true);
        return false;
      }

      // Optional: Show warning at 90% usage
      if (options.showWarningAt90 && percentUsed >= 90 && percentUsed < 100) {
        setModalMode('warning');
        setShowLimitModal(true);
        // Return true because they can still proceed
        return true;
      }

      return true;
    },
    [percentUsed, creditsRemaining, isTrialActive, isUnlimited]
  );

  /**
   * Force show the modal in a specific mode
   */
  const showModal = useCallback((mode = 'limit_reached', needed = 0) => {
    setModalMode(mode);
    setCreditsNeeded(needed);
    setShowLimitModal(true);
  }, []);

  /**
   * Props to pass to TeacherCreditLimitModal
   */
  const modalProps = {
    creditsUsed,
    creditsTotal,
    creditsNeeded,
    resetDate,
    currentTier,
    mode: modalMode,
  };

  return {
    // Modal state
    showLimitModal,
    setShowLimitModal,
    modalProps,

    // Credit info
    creditsUsed,
    creditsTotal,
    creditsRemaining,
    percentUsed,
    resetDate,
    currentTier,
    isTrialActive,
    isUnlimited,

    // Methods
    checkCredits,
    canAfford,
    showModal,

    // Constants
    OPERATION_CREDITS,
  };
}

export default useTeacherCreditLimit;
