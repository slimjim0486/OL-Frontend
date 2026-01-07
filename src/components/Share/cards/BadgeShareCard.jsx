/**
 * BadgeShareCard Component
 *
 * Visual card for sharing badge achievements.
 * Shows badge icon with rarity glow, name, description, and earned date.
 *
 * Props:
 * - badge: object - Badge data (name, icon, rarity, description)
 * - earnedAt: string - ISO date when badge was earned
 * - childDisplayName: string (optional) - Child's display name if parent allows
 * - referralCode: string (optional) - Referral code to include
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Award, Star, Sparkles, Crown, Trophy } from 'lucide-react';

// Rarity configurations
const RARITY_CONFIG = {
  COMMON: {
    gradient: 'from-gray-400 to-gray-500',
    glow: 'shadow-gray-400/50',
    icon: Star,
    label: 'Common',
    bg: 'bg-gray-100',
  },
  UNCOMMON: {
    gradient: 'from-green-400 to-emerald-500',
    glow: 'shadow-emerald-400/50',
    icon: Sparkles,
    label: 'Uncommon',
    bg: 'bg-green-50',
  },
  RARE: {
    gradient: 'from-blue-400 to-indigo-500',
    glow: 'shadow-indigo-400/50',
    icon: Award,
    label: 'Rare',
    bg: 'bg-blue-50',
  },
  EPIC: {
    gradient: 'from-purple-400 to-violet-500',
    glow: 'shadow-violet-400/50',
    icon: Trophy,
    label: 'Epic',
    bg: 'bg-purple-50',
  },
  LEGENDARY: {
    gradient: 'from-amber-400 to-orange-500',
    glow: 'shadow-orange-400/50',
    icon: Crown,
    label: 'Legendary',
    bg: 'bg-amber-50',
  },
};

// Badge icon mapping
const BADGE_ICONS = {
  trophy: Trophy,
  star: Star,
  award: Award,
  crown: Crown,
  sparkles: Sparkles,
  default: Award,
};

const BadgeShareCard = ({
  badge,
  earnedAt,
  childDisplayName,
  referralCode,
}) => {
  const rarity = badge?.rarity || 'COMMON';
  const config = RARITY_CONFIG[rarity] || RARITY_CONFIG.COMMON;
  const BadgeIcon = BADGE_ICONS[badge?.icon] || BADGE_ICONS.default;
  const RarityIcon = config.icon;

  const formattedDate = earnedAt
    ? new Date(earnedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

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
        {/* Header Gradient */}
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
            <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
              <RarityIcon className="w-4 h-4 text-white" />
              <span className="text-white text-xs font-bold">{config.label}</span>
            </div>
          </div>
        </div>

        {/* Badge Display */}
        <div className="px-6 py-8 flex flex-col items-center">
          {/* Badge Icon with Glow */}
          <motion.div
            animate={{
              boxShadow: [
                `0 0 20px 5px ${config.glow}`,
                `0 0 40px 10px ${config.glow}`,
                `0 0 20px 5px ${config.glow}`,
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`
              w-28 h-28 rounded-full bg-gradient-to-br ${config.gradient}
              flex items-center justify-center
              border-4 border-white shadow-lg
            `}
          >
            <BadgeIcon className="w-14 h-14 text-white drop-shadow-lg" />
          </motion.div>

          {/* Achievement Text */}
          <div className="mt-6 text-center">
            {childDisplayName && (
              <p className="text-gray-600 font-medium mb-1">
                {childDisplayName} earned
              </p>
            )}
            <h3 className="text-2xl font-black font-comic text-gray-900">
              {badge?.name || 'Badge'}
            </h3>
            {badge?.description && (
              <p className="mt-2 text-gray-600 text-sm max-w-xs">
                {badge.description}
              </p>
            )}
          </div>

          {/* Date */}
          {formattedDate && (
            <div className="mt-4 bg-white rounded-full px-4 py-2 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-sm font-bold text-gray-700">
                {formattedDate}
              </p>
            </div>
          )}
        </div>

        {/* Footer with CTA */}
        <div className="px-6 py-4 bg-white/50 border-t-2 border-black/10">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Start your child's learning journey!
            </p>
            {referralCode && (
              <div className="bg-nanobanana-green text-white text-xs font-bold px-3 py-1 rounded-full">
                30% OFF: {referralCode}
              </div>
            )}
          </div>
        </div>

        {/* Decorative Stars */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-4 -right-4 w-16 h-16 opacity-20"
        >
          <Sparkles className="w-full h-full text-black" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default BadgeShareCard;
