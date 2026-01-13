import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import Ollie from '../Avatar/Ollie';
import './OllieTutorial.css';

/**
 * Tutorial step configurations
 */
const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    targetKey: null, // No target - centered intro
    animation: 'waving',
    titleKey: 'tutorial.welcome.title',
    messageKey: 'tutorial.welcome.message',
    defaultTitle: 'Hi there!',
    defaultMessage: "I'm Ollie, your learning buddy! Let me show you around!",
  },
  {
    id: 'samples',
    targetKey: 'sampleCarousel',
    animation: 'pointing',
    titleKey: 'tutorial.samples.title',
    messageKey: 'tutorial.samples.message',
    defaultTitle: 'Try a Sample Lesson!',
    defaultMessage: 'Start learning right away! Pick any lesson that looks fun - no waiting needed!',
  },
  {
    id: 'stats',
    targetKey: 'statsRow',
    animation: 'celebrating',
    titleKey: 'tutorial.stats.title',
    messageKey: 'tutorial.stats.message',
    defaultTitle: 'Earn XP & Badges!',
    defaultMessage: 'As you learn, you\'ll earn points and unlock cool badges. Watch your progress grow!',
  },
  {
    id: 'upload',
    targetKey: 'uploadButton',
    animation: 'celebrating',
    titleKey: 'tutorial.upload.title',
    messageKey: 'tutorial.upload.message',
    defaultTitle: 'Upload Your Homework!',
    defaultMessage: 'Your parent can upload your school work here too. Now let\'s start learning!',
  },
];

/**
 * Calculate spotlight position from element ref
 */
const getSpotlightRect = (element, padding = 16) => {
  if (!element) return null;

  const rect = element.getBoundingClientRect();
  return {
    top: rect.top - padding,
    left: rect.left - padding,
    right: rect.right + padding,
    bottom: rect.bottom + padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
    centerX: rect.left + rect.width / 2,
    centerY: rect.top + rect.height / 2,
  };
};

/**
 * Calculate optimal bubble position based on spotlight and viewport
 */
const getBubblePosition = (spotlight, viewport) => {
  if (!spotlight) {
    // Centered for welcome step
    return {
      position: 'center',
      style: {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      },
    };
  }

  const bubbleWidth = Math.min(400, viewport.width - 32);
  const bubbleHeight = 200; // Approximate
  const margin = 16;

  // Check available space
  const spaceAbove = spotlight.top - margin;
  const spaceBelow = viewport.height - spotlight.bottom - margin;
  const spaceLeft = spotlight.left - margin;
  const spaceRight = viewport.width - spotlight.right - margin;

  // Prefer below, then above, then side
  if (spaceBelow >= bubbleHeight) {
    return {
      position: 'below',
      style: {
        top: `${spotlight.bottom + margin}px`,
        left: `${Math.max(margin, Math.min(spotlight.centerX - bubbleWidth / 2, viewport.width - bubbleWidth - margin))}px`,
      },
    };
  }

  if (spaceAbove >= bubbleHeight) {
    return {
      position: 'above',
      style: {
        bottom: `${viewport.height - spotlight.top + margin}px`,
        left: `${Math.max(margin, Math.min(spotlight.centerX - bubbleWidth / 2, viewport.width - bubbleWidth - margin))}px`,
      },
    };
  }

  // Side positioning for narrow spaces
  if (spaceRight >= bubbleWidth) {
    return {
      position: 'right',
      style: {
        top: `${Math.max(margin, spotlight.centerY - bubbleHeight / 2)}px`,
        left: `${spotlight.right + margin}px`,
      },
    };
  }

  return {
    position: 'left',
    style: {
      top: `${Math.max(margin, spotlight.centerY - bubbleHeight / 2)}px`,
      right: `${viewport.width - spotlight.left + margin}px`,
    },
  };
};

/**
 * OllieTutorial - Interactive tutorial overlay with spotlight highlighting
 *
 * @param {Object} props
 * @param {boolean} props.isActive - Whether tutorial is active
 * @param {number} props.currentStep - Current step index
 * @param {function} props.onNext - Handler for next step
 * @param {function} props.onSkip - Handler for skip
 * @param {function} props.onComplete - Handler for completion
 * @param {Object} props.targets - Refs to target elements { sampleCarousel, statsRow, uploadButton }
 */
const OllieTutorial = ({
  isActive,
  currentStep,
  onNext,
  onSkip,
  onComplete,
  targets = {},
}) => {
  const { t } = useTranslation('child');
  const [spotlight, setSpotlight] = useState(null);
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [isSkipping, setIsSkipping] = useState(false);

  const step = TUTORIAL_STEPS[currentStep] || TUTORIAL_STEPS[0];
  const isLastStep = currentStep === TUTORIAL_STEPS.length - 1;

  // Update viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update spotlight position when step changes
  useEffect(() => {
    if (!isActive) {
      setSpotlight(null);
      return;
    }

    const updateSpotlight = () => {
      if (!step.targetKey) {
        setSpotlight(null);
        return;
      }

      const targetRef = targets[step.targetKey];
      if (targetRef?.current) {
        const rect = getSpotlightRect(targetRef.current);
        setSpotlight(rect);
      }
    };

    // Initial update
    updateSpotlight();

    // Update on scroll
    window.addEventListener('scroll', updateSpotlight);
    window.addEventListener('resize', updateSpotlight);

    return () => {
      window.removeEventListener('scroll', updateSpotlight);
      window.removeEventListener('resize', updateSpotlight);
    };
  }, [isActive, step.targetKey, targets, currentStep]);

  // Calculate bubble position
  const bubblePosition = useMemo(() => {
    return getBubblePosition(spotlight, viewport);
  }, [spotlight, viewport]);

  // Handle skip with friendly message
  const handleSkip = useCallback(() => {
    setIsSkipping(true);
    setTimeout(() => {
      onSkip?.();
    }, 1500);
  }, [onSkip]);

  // Handle next/complete
  const handleNext = useCallback(() => {
    if (isLastStep) {
      onComplete?.();
    } else {
      onNext?.();
    }
  }, [isLastStep, onNext, onComplete]);

  // Generate clip-path for spotlight cutout
  const clipPath = useMemo(() => {
    if (!spotlight) {
      return 'none';
    }

    const { top, left, right, bottom } = spotlight;
    const w = viewport.width;
    const h = viewport.height;

    // Create polygon with cutout
    return `polygon(
      0 0, 0 ${h}px,
      ${left}px ${h}px, ${left}px ${top}px,
      ${right}px ${top}px, ${right}px ${bottom}px,
      ${left}px ${bottom}px, ${left}px ${h}px,
      ${w}px ${h}px, ${w}px 0
    )`;
  }, [spotlight, viewport]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <div className="ollie-tutorial-container">
        {/* Dark overlay with spotlight cutout */}
        <motion.div
          className="ollie-tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            clipPath: spotlight ? clipPath : 'none',
          }}
          onClick={(e) => e.stopPropagation()}
        />

        {/* Spotlight border glow effect */}
        {spotlight && (
          <motion.div
            className="ollie-tutorial-spotlight-border"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{
              top: spotlight.top,
              left: spotlight.left,
              width: spotlight.width,
              height: spotlight.height,
            }}
          />
        )}

        {/* Skipping message */}
        <AnimatePresence>
          {isSkipping && (
            <motion.div
              className="ollie-tutorial-skip-message"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Ollie size="xlarge" animation="waving" />
              <p className="text-xl font-bold text-white mt-4">
                {t('tutorial.skipMessage', "No worries! I'm here if you need help!")}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speech bubble with Ollie */}
        {!isSkipping && (
          <motion.div
            className="ollie-tutorial-bubble"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            style={bubblePosition.style}
          >
            {/* Ollie avatar */}
            <div className="ollie-tutorial-avatar">
              <Ollie size="large" animation={step.animation} />
            </div>

            {/* Content */}
            <div className="ollie-tutorial-content">
              <h3 className="ollie-tutorial-title">
                {t(step.titleKey, step.defaultTitle)}
              </h3>
              <p className="ollie-tutorial-message">
                {t(step.messageKey, step.defaultMessage)}
              </p>

              {/* Progress dots */}
              <div className="ollie-tutorial-progress">
                {TUTORIAL_STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`ollie-tutorial-dot ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="ollie-tutorial-actions">
                <button
                  onClick={handleSkip}
                  className="ollie-tutorial-skip-btn"
                >
                  {t('tutorial.skip', 'Skip')}
                </button>
                <button
                  onClick={handleNext}
                  className="ollie-tutorial-next-btn"
                >
                  {isLastStep
                    ? t('tutorial.letsGo', "Let's Go!")
                    : t('tutorial.next', 'Next')}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={handleSkip}
              className="ollie-tutorial-close-btn"
              aria-label={t('tutorial.close', 'Close tutorial')}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
};

export default OllieTutorial;
