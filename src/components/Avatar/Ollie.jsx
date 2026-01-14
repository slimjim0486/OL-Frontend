import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animation variants for different Ollie states
 */
const animationVariants = {
  idle: {
    y: [-3, 3],
    rotate: 0,
    scale: 1,
  },
  waving: {
    y: [-3, 3],
    rotate: [0, -10, 10, -10, 0],
    scale: 1,
  },
  celebrating: {
    y: [-8, 8],
    rotate: [0, -5, 5, 0],
    scale: [1, 1.1, 1],
  },
  pointing: {
    y: [-2, 2],
    rotate: -8,
    scale: 1,
  },
  excited: {
    y: [-6, 6],
    rotate: [0, -3, 3, 0],
    scale: [1, 1.08, 1],
  },
  thinking: {
    y: [-2, 2],
    rotate: [0, 5, 0],
    scale: 1,
  },
};

/**
 * Transition configurations for each animation
 */
const animationTransitions = {
  idle: {
    y: {
      duration: 2,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
  },
  waving: {
    y: {
      duration: 2,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    rotate: {
      duration: 0.6,
      repeat: Infinity,
      repeatType: 'loop',
      ease: 'easeInOut',
    },
  },
  celebrating: {
    y: {
      duration: 0.5,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    rotate: {
      duration: 0.3,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    scale: {
      duration: 0.5,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
  },
  pointing: {
    y: {
      duration: 2,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    rotate: {
      duration: 0.3,
    },
  },
  excited: {
    y: {
      duration: 0.6,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    rotate: {
      duration: 0.4,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    scale: {
      duration: 0.6,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
  },
  thinking: {
    y: {
      duration: 3,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
    rotate: {
      duration: 2,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: 'easeInOut',
    },
  },
};

/**
 * Ollie - The friendly learning mascot
 *
 * @param {Object} props
 * @param {boolean} props.isTyping - Show typing indicator
 * @param {string} props.size - Size variant: 'small' | 'default' | 'large' | 'xlarge'
 * @param {string} props.animation - Animation state: 'idle' | 'waving' | 'celebrating' | 'pointing' | 'excited' | 'thinking'
 */
const Ollie = ({ isTyping = false, size = 'default', animation = 'idle' }) => {
  // Size variants
  const sizeClasses = {
    small: 'w-10 h-10',
    default: 'w-16 h-16',
    large: 'w-24 h-24',
    xlarge: 'w-32 h-32',
  };

  // Get animation config
  const variant = animationVariants[animation] || animationVariants.idle;
  const transition = animationTransitions[animation] || animationTransitions.idle;

  return (
    <div className={`relative ${sizeClasses[size] || sizeClasses.default} flex items-center justify-center`}>
      <motion.div
        className="w-full h-full"
        animate={variant}
        transition={transition}
      >
        <img
          src="/assets/images/optimized/ollie-avatar-200.webp"
          alt="Ollie"
          className="w-full h-full object-cover rounded-full border-4 border-black shadow-lg"
          width="200"
          height="200"
        />
      </motion.div>

      {/* Typing indicator */}
      {isTyping && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full border-2 border-black shadow-md"
        >
          <div className="flex gap-0.5">
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.5, delay: 0 }}
              className="w-1.5 h-1.5 bg-nanobanana-blue rounded-full"
            />
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }}
              className="w-1.5 h-1.5 bg-nanobanana-blue rounded-full"
            />
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 0.5, delay: 0.2 }}
              className="w-1.5 h-1.5 bg-nanobanana-blue rounded-full"
            />
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Ollie;
