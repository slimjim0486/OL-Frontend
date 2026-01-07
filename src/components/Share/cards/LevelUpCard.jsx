/**
 * LevelUpCard Component
 *
 * Visual card for sharing level-up achievements.
 * Shows the new level with celebratory animation.
 *
 * Props:
 * - newLevel: number - The level achieved
 * - childDisplayName: string (optional)
 * - referralCode: string (optional)
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles, Rocket, Crown, Zap } from 'lucide-react';

// Level milestone configurations
const getLevelConfig = (level) => {
  if (level >= 50) {
    return {
      gradient: 'from-amber-400 via-yellow-300 to-amber-500',
      label: 'Legendary Scholar!',
      emoji: '👑',
      icon: Crown,
      bg: 'bg-gradient-to-br from-amber-50 to-yellow-100',
    };
  } else if (level >= 25) {
    return {
      gradient: 'from-purple-500 via-pink-500 to-purple-600',
      label: 'Master Learner!',
      emoji: '🌟',
      icon: Star,
      bg: 'bg-gradient-to-br from-purple-50 to-pink-100',
    };
  } else if (level >= 10) {
    return {
      gradient: 'from-blue-500 via-indigo-500 to-blue-600',
      label: 'Rising Star!',
      emoji: '🚀',
      icon: Rocket,
      bg: 'bg-gradient-to-br from-blue-50 to-indigo-100',
    };
  } else {
    return {
      gradient: 'from-green-400 via-emerald-500 to-green-600',
      label: 'Level Up!',
      emoji: '⚡',
      icon: Zap,
      bg: 'bg-gradient-to-br from-green-50 to-emerald-100',
    };
  }
};

const LevelUpCard = ({
  newLevel,
  childDisplayName,
  referralCode,
}) => {
  const config = getLevelConfig(newLevel);
  const LevelIcon = config.icon;

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Card Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        className={`
          relative overflow-hidden rounded-3xl border-4 border-black
          shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]
          ${config.bg}
        `}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r ${config.gradient} px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src="/logo-orbit.svg"
                alt="Orbit Learn"
                className="w-6 h-6"
              />
              <span className="text-white font-bold text-sm">Orbit Learn</span>
            </div>
            <div className="text-2xl">{config.emoji}</div>
          </div>
        </div>

        {/* Level Display */}
        <div className="px-6 py-10 flex flex-col items-center relative">
          {/* Background Sparkles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.5, 1, 0.5],
                x: [0, (i % 2 === 0 ? 1 : -1) * 30],
                y: [0, (i < 4 ? -1 : 1) * 30],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
              }}
              className="absolute"
              style={{
                top: `${20 + (i * 10)}%`,
                left: `${10 + (i * 10)}%`,
              }}
            >
              <Sparkles className={`w-4 h-4 text-yellow-400`} />
            </motion.div>
          ))}

          {/* Level Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 10, delay: 0.2 }}
            className="relative"
          >
            {/* Glow Effect */}
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 20px 10px rgba(251, 191, 36, 0.3)',
                  '0 0 40px 20px rgba(251, 191, 36, 0.4)',
                  '0 0 20px 10px rgba(251, 191, 36, 0.3)',
                ]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-full"
            />

            {/* Level Circle */}
            <div className={`
              relative w-36 h-36 rounded-full bg-gradient-to-br ${config.gradient}
              flex flex-col items-center justify-center
              border-4 border-white shadow-xl
            `}>
              <LevelIcon className="w-8 h-8 text-white/80 mb-1" />
              <span className="text-5xl font-black text-white drop-shadow-lg">
                {newLevel}
              </span>
            </div>
          </motion.div>

          {/* Text */}
          <div className="mt-8 text-center">
            {childDisplayName && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 font-medium mb-1"
              >
                {childDisplayName} reached
              </motion.p>
            )}

            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className={`
                text-2xl font-black font-comic
                bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent
              `}
            >
              Level {newLevel}!
            </motion.h3>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-2 text-lg font-bold text-gray-700"
            >
              {config.label}
            </motion.p>
          </div>

          {/* Stars */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6 flex gap-2"
          >
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.8 + i * 0.1, type: 'spring' }}
              >
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Footer with CTA */}
        <div className="px-6 py-4 bg-white/50 border-t-2 border-black/10">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Every level brings new adventures!
            </p>
            {referralCode && (
              <div className="bg-nanobanana-green text-white text-xs font-bold px-3 py-1 rounded-full">
                30% OFF: {referralCode}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LevelUpCard;
