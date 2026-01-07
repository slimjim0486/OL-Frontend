/**
 * QuizResultCard Component
 *
 * Visual card for sharing quiz achievements.
 * Shows score, performance rating, subject, and answer breakdown.
 *
 * Props:
 * - score: number - Score achieved (e.g., 8)
 * - totalQuestions: number - Total questions (e.g., 10)
 * - subject: string - Subject name
 * - topic: string (optional) - Specific topic
 * - correctAnswers: number - Number correct
 * - childDisplayName: string (optional) - Child's display name if parent allows
 * - referralCode: string (optional) - Referral code to include
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Target, CheckCircle, XCircle, Sparkles, Medal } from 'lucide-react';

// Performance configurations based on percentage
const getPerformanceConfig = (percentage) => {
  if (percentage >= 90) {
    return {
      gradient: 'from-amber-400 to-yellow-500',
      label: 'Outstanding!',
      emoji: '🏆',
      icon: Trophy,
      bg: 'bg-amber-50',
      stars: 5,
    };
  } else if (percentage >= 70) {
    return {
      gradient: 'from-green-400 to-emerald-500',
      label: 'Great Job!',
      emoji: '⭐',
      icon: Star,
      bg: 'bg-green-50',
      stars: 4,
    };
  } else if (percentage >= 50) {
    return {
      gradient: 'from-blue-400 to-indigo-500',
      label: 'Good Effort!',
      emoji: '🎯',
      icon: Target,
      bg: 'bg-blue-50',
      stars: 3,
    };
  } else {
    return {
      gradient: 'from-purple-400 to-violet-500',
      label: 'Keep Learning!',
      emoji: '💪',
      icon: Medal,
      bg: 'bg-purple-50',
      stars: 2,
    };
  }
};

const QuizResultCard = ({
  score,
  totalQuestions,
  subject,
  topic,
  correctAnswers,
  childDisplayName,
  referralCode,
}) => {
  const percentage = Math.round((score / totalQuestions) * 100);
  const config = getPerformanceConfig(percentage);
  const PerformanceIcon = config.icon;

  // Generate answer indicators
  const wrongAnswers = totalQuestions - correctAnswers;
  const maxIndicators = Math.min(totalQuestions, 10);
  const correctIndicatorCount = Math.round((correctAnswers / totalQuestions) * maxIndicators);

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
            <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
              <span className="text-white text-sm font-bold">{subject}</span>
            </div>
          </div>
        </div>

        {/* Score Display */}
        <div className="px-6 py-8 flex flex-col items-center">
          {/* Trophy/Star Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', damping: 15, delay: 0.2 }}
            className={`
              w-24 h-24 rounded-full bg-gradient-to-br ${config.gradient}
              flex items-center justify-center
              border-4 border-white shadow-lg
            `}
          >
            <PerformanceIcon className="w-12 h-12 text-white drop-shadow-lg" />
          </motion.div>

          {/* Score */}
          <div className="mt-6 text-center">
            <div className="flex items-baseline justify-center gap-1">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-5xl font-black font-comic text-gray-900"
              >
                {score}
              </motion.span>
              <span className="text-2xl font-bold text-gray-400">/{totalQuestions}</span>
            </div>

            {childDisplayName && (
              <p className="mt-2 text-gray-600 font-medium">
                {childDisplayName}'s Quiz Result
              </p>
            )}

            <h3 className={`
              mt-3 text-xl font-black font-comic
              bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent
            `}>
              {config.label} {config.emoji}
            </h3>

            {topic && (
              <p className="mt-2 text-gray-500 text-sm">
                Topic: {topic}
              </p>
            )}
          </div>

          {/* Star Rating */}
          <div className="mt-4 flex gap-1">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <Star
                  className={`w-6 h-6 ${
                    i < config.stars
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              </motion.div>
            ))}
          </div>

          {/* Answer Indicators */}
          <div className="mt-6 flex gap-1.5 flex-wrap justify-center max-w-xs">
            {[...Array(maxIndicators)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8 + i * 0.05 }}
                className={`
                  w-7 h-7 rounded-full flex items-center justify-center
                  ${i < correctIndicatorCount
                    ? 'bg-green-500'
                    : 'bg-red-400'
                  }
                `}
              >
                {i < correctIndicatorCount ? (
                  <CheckCircle className="w-4 h-4 text-white" />
                ) : (
                  <XCircle className="w-4 h-4 text-white" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Percentage Badge */}
          <div className="mt-4 bg-white rounded-full px-4 py-2 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-sm font-bold text-gray-700">
              {percentage}% Correct
            </p>
          </div>
        </div>

        {/* Footer with CTA */}
        <div className="px-6 py-4 bg-white/50 border-t-2 border-black/10">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Learning is an adventure!
            </p>
            {referralCode && (
              <div className="bg-nanobanana-green text-white text-xs font-bold px-3 py-1 rounded-full">
                30% OFF: {referralCode}
              </div>
            )}
          </div>
        </div>

        {/* Decorative Sparkles */}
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

export default QuizResultCard;
