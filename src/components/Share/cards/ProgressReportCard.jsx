/**
 * ProgressReportCard Component
 *
 * Visual card for sharing weekly/monthly progress summaries.
 * Shows lessons completed, XP earned, streak, and recent badges.
 *
 * Props:
 * - period: 'WEEKLY' | 'MONTHLY' - Report period
 * - lessonsCompleted: number
 * - questionsAnswered: number
 * - correctAnswers: number
 * - xpEarned: number
 * - currentStreak: number
 * - level: number
 * - recentBadges: array (optional) - Array of {name, icon}
 * - childDisplayName: string (optional)
 * - referralCode: string (optional)
 */

import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Brain,
  Zap,
  Flame,
  Trophy,
  Star,
  TrendingUp,
  Award,
  CheckCircle,
} from 'lucide-react';

const ProgressReportCard = ({
  period = 'WEEKLY',
  lessonsCompleted = 0,
  questionsAnswered = 0,
  correctAnswers = 0,
  xpEarned = 0,
  currentStreak = 0,
  level = 1,
  recentBadges = [],
  childDisplayName,
  referralCode,
}) => {
  const isWeekly = period === 'WEEKLY';
  const accuracy = questionsAnswered > 0
    ? Math.round((correctAnswers / questionsAnswered) * 100)
    : 0;

  // Stats to display
  const stats = [
    {
      icon: BookOpen,
      value: lessonsCompleted,
      label: 'Lessons',
      color: 'text-blue-500',
      bg: 'bg-blue-100',
    },
    {
      icon: Brain,
      value: questionsAnswered,
      label: 'Questions',
      color: 'text-purple-500',
      bg: 'bg-purple-100',
    },
    {
      icon: CheckCircle,
      value: `${accuracy}%`,
      label: 'Accuracy',
      color: 'text-green-500',
      bg: 'bg-green-100',
    },
    {
      icon: Zap,
      value: xpEarned,
      label: 'XP Earned',
      color: 'text-amber-500',
      bg: 'bg-amber-100',
    },
  ];

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Card Container */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        className="relative overflow-hidden rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-gradient-to-br from-white to-indigo-50"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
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
              <TrendingUp className="w-4 h-4 text-white" />
              <span className="text-white text-xs font-bold">
                {isWeekly ? 'Weekly' : 'Monthly'} Report
              </span>
            </div>
          </div>
        </div>

        {/* Title & Level */}
        <div className="px-6 pt-6 pb-4 text-center border-b-2 border-black/10">
          {childDisplayName && (
            <p className="text-gray-600 font-medium mb-1">
              {childDisplayName}&apos;s Progress
            </p>
          )}
          <h3 className="text-xl font-black font-comic text-gray-900">
            {isWeekly ? "This Week's Achievements" : 'Monthly Milestone'}
          </h3>

          {/* Level Badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className="inline-flex items-center gap-2 mt-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
          >
            <Star className="w-5 h-5" />
            <span className="font-bold">Level {level}</span>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="px-6 py-6">
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="bg-white rounded-xl border-2 border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-1.5 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <span className="text-xs text-gray-500 font-medium">
                    {stat.label}
                  </span>
                </div>
                <p className="text-2xl font-black font-comic text-gray-900">
                  {stat.value}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Streak Display */}
          {currentStreak > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-4 bg-gradient-to-r from-orange-400 to-red-500 rounded-xl border-2 border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <Flame className="w-8 h-8 text-white" />
                  </motion.div>
                  <div>
                    <p className="text-white text-xs font-medium opacity-80">
                      Current Streak
                    </p>
                    <p className="text-white text-xl font-black">
                      {currentStreak} Days
                    </p>
                  </div>
                </div>
                <div className="text-3xl">🔥</div>
              </div>
            </motion.div>
          )}

          {/* Recent Badges */}
          {recentBadges.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="mt-4"
            >
              <p className="text-xs text-gray-500 font-medium mb-2 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                Recent Badges
              </p>
              <div className="flex gap-2">
                {recentBadges.slice(0, 4).map((badge, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 1 + index * 0.1 }}
                    className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <Award className="w-6 h-6 text-white" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer with CTA */}
        <div className="px-6 py-4 bg-white/50 border-t-2 border-black/10">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Learning made fun! 🚀
            </p>
            {referralCode && (
              <div className="bg-nanobanana-green text-white text-xs font-bold px-3 py-1 rounded-full">
                30% OFF: {referralCode}
              </div>
            )}
          </div>
        </div>

        {/* Decorative Elements */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-16 right-4 opacity-10"
        >
          <Star className="w-12 h-12 text-indigo-900" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ProgressReportCard;
