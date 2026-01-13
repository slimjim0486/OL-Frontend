import React, { useState, useEffect, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

/**
 * AnimatedStat - A reusable animated statistics component
 *
 * Features:
 * - Count-up animation from 0 to target value
 * - Optional progress bar (for XP toward next level)
 * - Flame animation for streak
 * - Pulse animation for new badges
 * - Hover effects on desktop
 */

// Flame animation CSS (embedded to avoid separate stylesheet)
const flameKeyframes = `
  @keyframes flicker {
    0%, 100% { transform: scaleY(1) scaleX(1); opacity: 1; }
    25% { transform: scaleY(1.1) scaleX(0.95); opacity: 0.95; }
    50% { transform: scaleY(0.95) scaleX(1.05); opacity: 1; }
    75% { transform: scaleY(1.05) scaleX(0.98); opacity: 0.9; }
  }
`;

// Inject flame keyframes once
if (typeof document !== 'undefined' && !document.getElementById('flame-keyframes')) {
  const style = document.createElement('style');
  style.id = 'flame-keyframes';
  style.textContent = flameKeyframes;
  document.head.appendChild(style);
}

/**
 * Animated number that counts up from 0 to target value
 */
const AnimatedNumber = ({ value, duration = 1000 }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const previousValue = useRef(0);

  useEffect(() => {
    const targetValue = typeof value === 'number' ? value : 0;

    // Skip animation if value hasn't changed
    if (targetValue === previousValue.current) return;

    const startValue = previousValue.current;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic for smooth deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);

      const currentValue = Math.round(startValue + (targetValue - startValue) * easeOut);
      setDisplayValue(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        previousValue.current = targetValue;
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{displayValue}</span>;
};

// Background color mapping for progress bar (Tailwind JIT requires full class names)
const bgColorClasses = {
  'nanobanana-blue': 'bg-nanobanana-blue',
  'nanobanana-green': 'bg-nanobanana-green',
  'nanobanana-yellow': 'bg-nanobanana-yellow',
  'pink-500': 'bg-pink-500',
};

/**
 * Progress bar component for XP
 */
const ProgressBar = ({ percent, color = 'nanobanana-blue' }) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    // Delay the animation slightly for a staggered effect
    const timer = setTimeout(() => {
      setAnimatedPercent(percent);
    }, 300);
    return () => clearTimeout(timer);
  }, [percent]);

  const bgColorClass = bgColorClasses[color] || 'bg-nanobanana-blue';

  return (
    <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
      <motion.div
        className={`h-full ${bgColorClass} rounded-full`}
        initial={{ width: 0 }}
        animate={{ width: `${animatedPercent}%` }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.5 }}
      />
    </div>
  );
};

/**
 * Flame icon for streak
 */
const FlameIcon = ({ isActive }) => {
  if (!isActive) return null;

  return (
    <span
      className="inline-block ml-1"
      style={{ animation: 'flicker 0.5s ease-in-out infinite' }}
    >
      🔥
    </span>
  );
};

/**
 * Main AnimatedStat Component
 */
const AnimatedStat = ({
  value,
  label,
  color = 'nanobanana-blue',
  showProgress = false,
  progressPercent = 0,
  showFlame = false,
  isFlameActive = false,
  isNew = false,
  onClick,
}) => {
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    // Mark as animated after initial render
    const timer = setTimeout(() => setHasAnimated(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Color mapping for text
  const colorClasses = {
    'nanobanana-blue': 'text-nanobanana-blue',
    'nanobanana-green': 'text-nanobanana-green',
    'nanobanana-yellow': 'text-nanobanana-yellow',
    'pink-500': 'text-pink-500',
  };

  const textColorClass = colorClasses[color] || 'text-gray-800';

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        bg-white p-4 rounded-xl border-2 border-gray-200 text-center
        transition-shadow duration-200 hover:shadow-md
        ${onClick ? 'cursor-pointer' : ''}
        ${isNew ? 'ring-2 ring-yellow-400 ring-opacity-50' : ''}
      `}
    >
      <motion.div
        className={`text-3xl font-black ${textColorClass}`}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <AnimatedNumber value={value} duration={1000} />
        {showFlame && <FlameIcon isActive={isFlameActive} />}
      </motion.div>

      <div className="text-sm text-gray-600 font-medium">
        {label}
      </div>

      {showProgress && (
        <ProgressBar percent={progressPercent} color={color} />
      )}

      {/* Pulse animation for new items */}
      {isNew && !hasAnimated && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-yellow-400"
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1, repeat: 2 }}
          style={{ pointerEvents: 'none' }}
        />
      )}
    </motion.div>
  );
};

export default AnimatedStat;
