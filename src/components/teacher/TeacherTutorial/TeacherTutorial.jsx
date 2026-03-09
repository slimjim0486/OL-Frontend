import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, Sparkles, Mic, ClipboardList, Target, Zap, Compass, Wrench } from 'lucide-react';
import Ollie from '../../Avatar/Ollie';
import './TeacherTutorial.css';

/**
 * Tutorial step configurations for teachers
 * More professional tone than the child version
 * Updated for the new Bento dashboard layout
 */
const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    targetKey: null, // No target - centered intro
    animation: 'waving',
    titleKey: 'tutorial.teacher.welcome.title',
    messageKey: 'tutorial.teacher.welcome.message',
    defaultTitle: 'Welcome to Your AI Teaching Agent',
    defaultMessage: "I'm Ollie. I learn your classroom and help you turn ideas into classroom-ready materials fast. Here's the quickest way to get value from your dashboard.",
    icon: Sparkles,
  },
  {
    id: 'create',
    targetKey: 'heroCreate',
    animation: 'excited',
    titleKey: 'tutorial.teacher.create.title',
    messageKey: 'tutorial.teacher.create.message',
    defaultTitle: 'Start with Ollie',
    defaultMessage: "Begin here when you want Ollie to create a strong lesson, quiz, parent email, sub plan, or IEP draft. Ask directly for the output you need.",
    icon: Zap,
  },
  {
    id: 'toolkit',
    targetKey: 'toolkitSection',
    animation: 'pointing',
    titleKey: 'tutorial.teacher.toolkit.title',
    messageKey: 'tutorial.teacher.toolkit.message',
    defaultTitle: 'Keep Class Moving',
    defaultMessage: "These are the high-value workflows teachers reach for next: parent updates, sub plans, and IEP support. They should feel like part of one teaching system, not separate tools.",
    icon: Wrench,
    features: [
      { icon: Mic, label: 'Audio Updates' },
      { icon: ClipboardList, label: 'Sub Plans' },
      { icon: Target, label: 'IEP Goals' },
    ],
  },
  {
    id: 'brainstorm',
    targetKey: 'brainstormCard',
    animation: 'thinking',
    titleKey: 'tutorial.teacher.brainstorm.title',
    messageKey: 'tutorial.teacher.brainstorm.message',
    defaultTitle: 'Brainstorm with Ollie',
    defaultMessage: "Stuck on ideas? Brainstorm is your AI planning partner! Describe any topic or learning goal, and I'll help you generate lesson ideas, activities, discussion questions, and creative approaches.",
    icon: Sparkles,
  },
  {
    id: 'discover',
    targetKey: 'discoverCard',
    animation: 'celebrating',
    titleKey: 'tutorial.teacher.discover.title',
    messageKey: 'tutorial.teacher.discover.message',
    defaultTitle: 'See What Other Teachers Are Using',
    defaultMessage: "Browse shared materials when you want inspiration, examples, or a faster starting point. Use it as support for your workflow, not as the center of the product.",
    icon: Compass,
  },
  {
    id: 'start',
    targetKey: 'heroCreate',
    animation: 'celebrating',
    titleKey: 'tutorial.teacher.start.title',
    messageKey: 'tutorial.teacher.start.message',
    defaultTitle: 'Ready to Create?',
    defaultMessage: "Start with Ollie when you want the fastest path to a classroom-ready output, or open your content library when you already know what asset you need next.",
    icon: Sparkles,
  },
];

/**
 * Calculate spotlight position from element ref
 */
const getSpotlightRect = (element, padding = 20) => {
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

  const bubbleWidth = Math.min(440, viewport.width - 32);
  const bubbleHeight = 280; // Approximate
  const margin = 20;

  // Check available space
  const spaceAbove = spotlight.top - margin;
  const spaceBelow = viewport.height - spotlight.bottom - margin;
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
 * TeacherTutorial - Professional interactive tutorial overlay for teachers
 *
 * @param {Object} props
 * @param {boolean} props.isActive - Whether tutorial is active
 * @param {number} props.currentStep - Current step index
 * @param {function} props.onNext - Handler for next step
 * @param {function} props.onSkip - Handler for skip
 * @param {function} props.onComplete - Handler for completion
 * @param {Object} props.targets - Refs to target elements
 */
// Minimum width for tutorial (iPad portrait and above)
const MIN_TUTORIAL_WIDTH = 768;

const TeacherTutorial = ({
  isActive,
  currentStep,
  onNext,
  onSkip,
  onComplete,
  targets = {},
}) => {
  const { t } = useTranslation('teacher');
  const [spotlight, setSpotlight] = useState(null);
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [isSkipping, setIsSkipping] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < MIN_TUTORIAL_WIDTH);

  const step = TUTORIAL_STEPS[currentStep] || TUTORIAL_STEPS[0];
  const isLastStep = currentStep === TUTORIAL_STEPS.length - 1;

  // Check for mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < MIN_TUTORIAL_WIDTH);
    };

    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

    // Initial update with slight delay to ensure DOM is ready
    const timer = setTimeout(updateSpotlight, 100);

    // Update on scroll
    window.addEventListener('scroll', updateSpotlight);
    window.addEventListener('resize', updateSpotlight);

    return () => {
      clearTimeout(timer);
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

  // Don't render on mobile devices - tutorial is for iPad/tablet and larger only
  if (!isActive || isMobile) return null;

  return (
    <AnimatePresence>
      <div className="teacher-tutorial-container">
        {/* Dark overlay with spotlight cutout - tap to dismiss */}
        <motion.div
          className="teacher-tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            clipPath: spotlight ? clipPath : 'none',
          }}
          onClick={handleSkip}
        />

        {/* Spotlight border glow effect */}
        {spotlight && (
          <motion.div
            className="teacher-tutorial-spotlight-border"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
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
              className="teacher-tutorial-skip-message"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Ollie size="xlarge" animation="waving" />
              <p className="teacher-tutorial-skip-text">
                {t('tutorial.skipMessage', "No worries! You can always find help in the menu.")}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speech bubble with Ollie */}
        {!isSkipping && (
          <motion.div
            className={`teacher-tutorial-bubble ${bubblePosition.position}`}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            style={bubblePosition.style}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Decorative accent line */}
            <div className="teacher-tutorial-accent-line" />

            {/* Ollie avatar */}
            <div className="teacher-tutorial-avatar">
              <Ollie size="large" animation={step.animation} />
            </div>

            {/* Content */}
            <div className="teacher-tutorial-content">
              {/* Step indicator */}
              <div className="teacher-tutorial-step-indicator">
                <span className="teacher-tutorial-step-number">
                  {currentStep + 1} / {TUTORIAL_STEPS.length}
                </span>
              </div>

              <h3 className="teacher-tutorial-title">
                {step.icon && <step.icon className="teacher-tutorial-title-icon" />}
                {t(step.titleKey, step.defaultTitle)}
              </h3>

              <p className="teacher-tutorial-message">
                {t(step.messageKey, step.defaultMessage)}
              </p>

              {/* Feature pills for toolkit step */}
              {step.features && (
                <div className="teacher-tutorial-features">
                  {step.features.map((feature, idx) => (
                    <div key={idx} className="teacher-tutorial-feature-pill">
                      <feature.icon className="w-3.5 h-3.5" />
                      <span>{feature.label}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Progress dots */}
              <div className="teacher-tutorial-progress">
                {TUTORIAL_STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`teacher-tutorial-dot ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="teacher-tutorial-actions">
                <button
                  onClick={handleSkip}
                  className="teacher-tutorial-skip-btn"
                >
                  {t('tutorial.skip', 'Skip Tour')}
                </button>
                <button
                  onClick={handleNext}
                  className="teacher-tutorial-next-btn"
                >
                  {isLastStep
                    ? t('tutorial.letsCreate', "Let's Create!")
                    : t('tutorial.next', 'Next')}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={handleSkip}
              className="teacher-tutorial-close-btn"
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

export default TeacherTutorial;
