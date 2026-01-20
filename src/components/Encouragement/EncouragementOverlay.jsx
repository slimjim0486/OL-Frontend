import React from 'react';
import { useEncouragementSafe } from '../../context/EncouragementContext';
import OllieEncouragement from './OllieEncouragement';

/**
 * EncouragementOverlay
 *
 * Renders the OllieEncouragement component using the global EncouragementContext.
 * This should be placed at the app root level to overlay on any screen.
 */
const EncouragementOverlay = () => {
  const encouragementContext = useEncouragementSafe();

  // If context is not available, don't render anything
  if (!encouragementContext) {
    return null;
  }

  const {
    encouragement,
    isVisible,
    dismissEncouragement,
  } = encouragementContext;

  // Don't render if no encouragement or not visible
  if (!encouragement || !isVisible) {
    return null;
  }

  return (
    <OllieEncouragement
      isVisible={isVisible}
      message={encouragement.message}
      score={encouragement.score}
      type={encouragement.type}
      ageGroup={encouragement.ageGroup}
      autoDismissMs={encouragement.autoDismissMs}
      onDismiss={dismissEncouragement}
    />
  );
};

export default EncouragementOverlay;
