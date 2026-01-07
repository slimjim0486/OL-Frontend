/**
 * StreakShareCard Component
 *
 * Visual card for sharing streak milestones.
 * Shows animated flame, streak count, and milestone celebration.
 *
 * Props:
 * - streakDays: number - Current streak count
 * - milestone: number - Milestone reached (7, 30, or 100)
 * - childDisplayName: string (optional) - Child's display name if parent allows
 * - referralCode: string (optional) - Referral code to include
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap, Star, Trophy } from 'lucide-react';

// Milestone configurations
const MILESTONE_CONFIG = {
  7: {
    gradient: 'from-orange-400 to-red-500',
    label: 'Week Warrior!',
    emoji: '🔥',
    icon: Flame,
    bg: 'bg-orange-50',
    description: 'Learning every day for a week!',
  },
  30: {
    gradient: 'from-purple-500 to-pink-500',
    label: 'Monthly Master!',
    emoji: '⚡',
    icon: Zap,
    bg: 'bg-purple-50',
    description: 'A whole month of consistent learning!',
  },
  100: {
    gradient: 'from-amber-400 to-yellow-500',
    label: 'Century Champion!',
    emoji: '👑',
    icon: Trophy,
    bg: 'bg-amber-50',
    description: '100 days of amazing dedication!',
  },
};

const StreakShareCard = ({
  streakDays,
  milestone,
  childDisplayName,
  referralCode,
}) => {
  const config = MILESTONE_CONFIG[milestone] || MILESTONE_CONFIG[7];
  const MilestoneIcon = config.icon;

  // Generate day indicators (show up to 7 for visual)
  const visibleDays = Math.min(streakDays, 7);
  const dayIndicators = Array.from({ length: 7 }, (_, i) => i < visibleDays);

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

        {/* Streak Display */}
        <div className="px-6 py-8 flex flex-col items-center">
          {/* Animated Flame */}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, -5, 5, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="relative"
          >
            {/* Glow Effect */}
            <div className={`absolute inset-0 blur-xl bg-gradient-to-t ${config.gradient} opacity-50 rounded-full`} />

            {/* Flame Container */}
            <div className={`
              relative w-32 h-32 rounded-full bg-gradient-to-br ${config.gradient}
              flex items-center justify-center
              border-4 border-white shadow-lg
            `}>
              <MilestoneIcon className="w-16 h-16 text-white drop-shadow-lg" />
            </div>
          </motion.div>

          {/* Streak Count */}
          <div className="mt-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="text-5xl font-black font-comic text-gray-900">
                {streakDays}
              </span>
              <span className="text-2xl font-bold text-gray-600">DAYS</span>
            </div>

            {childDisplayName && (
              <p className="mt-2 text-gray-600 font-medium">
                {childDisplayName}'s streak
              </p>
            )}

            <h3 className={`
              mt-3 text-xl font-black font-comic
              bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent
            `}>
              {config.label}
            </h3>

            <p className="mt-2 text-gray-500 text-sm">
              {config.description}
            </p>
          </div>

          {/* Day Indicators */}
          <div className="mt-6 flex gap-2">
            {dayIndicators.map((active, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  border-2 border-black
                  ${active
                    ? `bg-gradient-to-br ${config.gradient} shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`
                    : 'bg-white/50'
                  }
                `}
              >
                {active && (
                  <Flame className="w-4 h-4 text-white" />
                )}
              </motion.div>
            ))}
            {streakDays > 7 && (
              <div className="w-8 h-8 rounded-full bg-white border-2 border-black flex items-center justify-center">
                <span className="text-xs font-bold">+{streakDays - 7}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer with CTA */}
        <div className="px-6 py-4 bg-white/50 border-t-2 border-black/10">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Keep the flame alive! 🔥
            </p>
            {referralCode && (
              <div className="bg-nanobanana-green text-white text-xs font-bold px-3 py-1 rounded-full">
                30% OFF: {referralCode}
              </div>
            )}
          </div>
        </div>

        {/* Decorative Flames */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -10, 0],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 2,
              delay: i * 0.3,
              repeat: Infinity,
            }}
            className={`absolute ${
              i === 0 ? 'top-20 right-4' : i === 1 ? 'bottom-20 left-4' : 'top-40 left-8'
            }`}
          >
            <Flame className={`w-8 h-8 text-orange-300 opacity-30`} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default StreakShareCard;
