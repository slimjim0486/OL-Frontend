import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Trophy, Star, Zap, Heart, PartyPopper } from 'lucide-react';

/**
 * Confetti particle component - creates floating celebration particles
 */
const ConfettiParticle = ({ delay, duration, color, size, left, type }) => {
  const shapes = {
    circle: 'rounded-full',
    square: 'rounded-sm rotate-45',
    star: 'clip-path-star',
    heart: '',
  };

  return (
    <motion.div
      className={`absolute ${shapes[type] || shapes.circle}`}
      style={{
        left: `${left}%`,
        width: size,
        height: size,
        backgroundColor: type !== 'heart' ? color : 'transparent',
      }}
      initial={{ y: -20, opacity: 0, rotate: 0, scale: 0 }}
      animate={{
        y: ['0vh', '100vh'],
        opacity: [0, 1, 1, 0],
        rotate: [0, 360, 720, 1080],
        scale: [0, 1, 1, 0.5],
      }}
      transition={{
        duration: duration,
        delay: delay,
        ease: 'easeOut',
      }}
    >
      {type === 'heart' && <Heart className="w-full h-full fill-current" style={{ color }} />}
    </motion.div>
  );
};

/**
 * Sparkle burst effect - radiating sparkles from center
 */
const SparkleBurst = ({ count = 12 }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(count)].map((_, i) => {
        const angle = (360 / count) * i;
        const distance = 80 + Math.random() * 40;
        return (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2 w-2 h-2 bg-nanobanana-yellow rounded-full"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{
              x: Math.cos((angle * Math.PI) / 180) * distance,
              y: Math.sin((angle * Math.PI) / 180) * distance,
              scale: [0, 1.5, 0],
              opacity: [1, 1, 0],
            }}
            transition={{
              duration: 0.8,
              delay: 0.2 + i * 0.03,
              ease: 'easeOut',
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Floating emoji background
 */
const FloatingEmoji = ({ emoji, delay, x, y }) => (
  <motion.span
    className="absolute text-4xl pointer-events-none select-none"
    style={{ left: `${x}%`, top: `${y}%` }}
    initial={{ opacity: 0, scale: 0, rotate: -20 }}
    animate={{
      opacity: [0, 1, 1, 0],
      scale: [0, 1.2, 1, 0.8],
      rotate: [-20, 10, -5, 20],
      y: [0, -30, -20, -50],
    }}
    transition={{
      duration: 2.5,
      delay,
      ease: 'easeOut',
    }}
  >
    {emoji}
  </motion.span>
);

/**
 * Progress ring for auto-dismiss timer
 */
const ProgressRing = ({ duration, onComplete, isPaused }) => {
  return (
    <svg className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] -rotate-90">
      <motion.circle
        cx="50%"
        cy="50%"
        r="48%"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        className="text-white/30"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: isPaused ? undefined : 1 }}
        transition={{ duration: duration / 1000, ease: 'linear' }}
        onAnimationComplete={onComplete}
      />
    </svg>
  );
};

/**
 * Performance tier configuration
 */
const PERFORMANCE_TIERS = {
  perfect: {
    gradient: 'from-amber-400 via-yellow-300 to-orange-400',
    glowColor: 'rgba(255, 215, 0, 0.6)',
    icon: Trophy,
    emojis: ['🏆', '👑', '🌟', '💫', '✨', '🎉', '🥇'],
    confettiColors: ['#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96E6A1'],
    title: 'PERFECT!',
    particleCount: 50,
  },
  excellent: {
    gradient: 'from-emerald-400 via-green-400 to-teal-400',
    glowColor: 'rgba(52, 211, 153, 0.5)',
    icon: Star,
    emojis: ['🌟', '⭐', '🎯', '💪', '🔥', '👏'],
    confettiColors: ['#34D399', '#10B981', '#6EE7B7', '#FFD700', '#A78BFA'],
    title: 'EXCELLENT!',
    particleCount: 35,
  },
  good: {
    gradient: 'from-blue-400 via-indigo-400 to-purple-400',
    glowColor: 'rgba(99, 102, 241, 0.4)',
    icon: Zap,
    emojis: ['👍', '💙', '🎈', '✨', '😊'],
    confettiColors: ['#818CF8', '#6366F1', '#A78BFA', '#60A5FA', '#34D399'],
    title: 'GREAT JOB!',
    particleCount: 25,
  },
  encouraging: {
    gradient: 'from-pink-400 via-rose-400 to-red-400',
    glowColor: 'rgba(244, 114, 182, 0.4)',
    icon: Heart,
    emojis: ['💪', '🌈', '💖', '🙌', '😊'],
    confettiColors: ['#F472B6', '#FB7185', '#FDA4AF', '#FBBF24', '#A78BFA'],
    title: 'KEEP GOING!',
    particleCount: 15,
  },
};

/**
 * Get performance tier based on score or message content
 */
const getPerformanceTier = (score, message) => {
  if (score !== undefined) {
    if (score === 100) return 'perfect';
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    return 'encouraging';
  }

  // Detect from message content
  const lowerMessage = message?.toLowerCase() || '';
  if (lowerMessage.includes('perfect') || lowerMessage.includes('100%') || lowerMessage.includes('amazing')) {
    return 'perfect';
  }
  if (lowerMessage.includes('excellent') || lowerMessage.includes('great') || lowerMessage.includes('awesome')) {
    return 'excellent';
  }
  if (lowerMessage.includes('good') || lowerMessage.includes('nice') || lowerMessage.includes('well done')) {
    return 'good';
  }
  return 'encouraging';
};

/**
 * OllieEncouragement - Magical celebration overlay
 *
 * @param {Object} props
 * @param {boolean} props.isVisible - Controls visibility
 * @param {string} props.message - Encouragement message from Ollie
 * @param {number} props.score - Optional score (0-100) for performance-based styling
 * @param {'quiz' | 'lesson' | 'streak' | 'milestone'} props.type - Type of achievement
 * @param {'YOUNG' | 'OLDER'} props.ageGroup - Child's age group for styling
 * @param {number} props.autoDismissMs - Auto-dismiss delay in ms (default: 5000)
 * @param {function} props.onDismiss - Callback when dismissed
 */
const OllieEncouragement = ({
  isVisible,
  message,
  score,
  type = 'quiz',
  ageGroup = 'OLDER',
  autoDismissMs = 5000,
  onDismiss,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  const tier = getPerformanceTier(score, message);
  const config = PERFORMANCE_TIERS[tier];
  const isYoung = ageGroup === 'YOUNG';

  const IconComponent = config.icon;

  // Handle auto-dismiss
  useEffect(() => {
    if (!isVisible) {
      setHasAnimated(false);
      return;
    }

    setHasAnimated(true);

    if (!autoDismissMs || isPaused) return;

    const timer = setTimeout(() => {
      onDismiss?.();
    }, autoDismissMs);

    return () => clearTimeout(timer);
  }, [isVisible, autoDismissMs, isPaused, onDismiss]);

  // Generate confetti particles
  const confettiParticles = [...Array(config.particleCount)].map((_, i) => ({
    id: i,
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 2,
    color: config.confettiColors[Math.floor(Math.random() * config.confettiColors.length)],
    size: `${6 + Math.random() * 10}px`,
    left: Math.random() * 100,
    type: ['circle', 'square', 'star', 'heart'][Math.floor(Math.random() * 4)],
  }));

  // Generate floating emojis
  const floatingEmojis = config.emojis.map((emoji, i) => ({
    emoji,
    delay: 0.3 + i * 0.15,
    x: 10 + (i * 15) % 80,
    y: 20 + (i * 20) % 60,
  }));

  const handleDismiss = useCallback(() => {
    onDismiss?.();
  }, [onDismiss]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleDismiss}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          {/* Backdrop with blur */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Confetti layer */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {confettiParticles.map((particle) => (
              <ConfettiParticle key={particle.id} {...particle} />
            ))}
          </div>

          {/* Floating emojis */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {floatingEmojis.map((props, i) => (
              <FloatingEmoji key={i} {...props} />
            ))}
          </div>

          {/* Main content card */}
          <motion.div
            className="relative mx-4 max-w-md w-full"
            initial={{ scale: 0, rotate: -10, y: 50 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0, rotate: 10, y: 50 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 20,
              delay: 0.1,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glow effect */}
            <motion.div
              className="absolute -inset-4 rounded-[2rem] blur-xl"
              style={{ backgroundColor: config.glowColor }}
              animate={{
                scale: [1, 1.05, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Card */}
            <div
              className={`relative bg-gradient-to-br ${config.gradient} rounded-3xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden`}
            >
              {/* Sparkle burst on entry */}
              {hasAnimated && <SparkleBurst count={16} />}

              {/* Close button with progress ring */}
              <motion.button
                className="absolute top-3 right-3 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors z-10"
                onClick={handleDismiss}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ProgressRing
                  duration={autoDismissMs}
                  onComplete={handleDismiss}
                  isPaused={isPaused}
                />
                <X className="w-5 h-5" />
              </motion.button>

              {/* Content */}
              <div className="relative p-6 pt-8 text-center">
                {/* Achievement badge */}
                <motion.div
                  className="relative mx-auto mb-4"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                    delay: 0.3,
                  }}
                >
                  {/* Badge glow */}
                  <motion.div
                    className="absolute inset-0 rounded-full bg-white/50 blur-md"
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.5, 0.8, 0.5],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />

                  {/* Badge */}
                  <div className="relative w-20 h-20 bg-white rounded-full border-4 border-black shadow-lg flex items-center justify-center">
                    <IconComponent className="w-10 h-10 text-black" strokeWidth={2.5} />
                  </div>

                  {/* Orbiting sparkles */}
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="absolute w-3 h-3"
                      style={{
                        top: '50%',
                        left: '50%',
                      }}
                      animate={{
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: i * 1,
                      }}
                    >
                      <motion.div
                        className="absolute bg-white rounded-full"
                        style={{
                          width: 8 - i * 2,
                          height: 8 - i * 2,
                          top: -(45 + i * 8),
                          left: '50%',
                          transform: 'translateX(-50%)',
                        }}
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [1, 0.6, 1],
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    </motion.div>
                  ))}
                </motion.div>

                {/* Title */}
                <motion.h2
                  className={`font-black text-white drop-shadow-lg mb-2 ${
                    isYoung ? 'text-3xl font-comic' : 'text-2xl font-display'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  {config.title}
                </motion.h2>

                {/* Ollie avatar + speech bubble */}
                <motion.div
                  className="relative flex items-start gap-3 mt-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  {/* Ollie avatar */}
                  <motion.div
                    className="relative flex-shrink-0"
                    animate={{
                      y: [-3, 3],
                      rotate: [-2, 2],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                    }}
                  >
                    <div className="w-16 h-16 rounded-full border-3 border-black shadow-lg overflow-hidden bg-white">
                      <img
                        src="/assets/images/optimized/ollie-avatar-200.webp"
                        alt="Ollie"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Celebration sparkle */}
                    <motion.div
                      className="absolute -top-1 -right-1 text-xl"
                      animate={{
                        scale: [1, 1.3, 1],
                        rotate: [0, 15, 0],
                      }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    >
                      ✨
                    </motion.div>
                  </motion.div>

                  {/* Speech bubble */}
                  <motion.div
                    className="relative flex-1 bg-white rounded-2xl rounded-tl-sm p-4 border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    initial={{ scale: 0, originX: 0, originY: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 20,
                      delay: 0.6,
                    }}
                  >
                    {/* Speech bubble tail */}
                    <div className="absolute -left-3 top-3 w-4 h-4 bg-white border-l-3 border-b-3 border-black transform rotate-45" />

                    <p
                      className={`text-gray-800 font-medium leading-relaxed ${
                        isYoung ? 'text-lg font-comic' : 'text-base'
                      }`}
                    >
                      {message || "You're doing amazing! Keep up the great work! 🌟"}
                    </p>
                  </motion.div>
                </motion.div>

                {/* Score display (if provided) */}
                {score !== undefined && (
                  <motion.div
                    className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border-2 border-white/30"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <Sparkles className="w-5 h-5 text-white" />
                    <span className="text-white font-bold text-lg">{score}%</span>
                  </motion.div>
                )}

                {/* Tap to dismiss hint */}
                <motion.p
                  className="mt-4 text-white/70 text-xs font-medium"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  Tap anywhere to continue
                </motion.p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OllieEncouragement;
