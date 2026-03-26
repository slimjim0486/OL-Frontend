/**
 * HeroCreateCard Component
 *
 * The largest card on the bento dashboard.
 * Directs teachers to create a lesson — the most common first action.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, GraduationCap, ChevronRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const HeroCreateCard = ({
  recentSubjects = [],
  delay = 0,
}) => {
  const { buildPath } = useLocalizedPath();
  const navigate = useNavigate();

  const quickStartSubjects = recentSubjects.length > 0
    ? recentSubjects.slice(0, 3)
    : ['Math', 'Science', 'English'];

  const handleCardClick = () => {
    navigate(buildPath('/teacher/content/create'));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
      onClick={handleCardClick}
      className="
        relative overflow-hidden
        h-full
        rounded-2xl
        bg-gradient-to-br from-teacher-chalk via-teacher-chalkLight to-teacher-chalk
        p-6 lg:p-8
        min-h-[200px] lg:min-h-[280px]
        cursor-pointer
        hover:shadow-teacher-lg hover:-translate-y-0.5
        transition-all duration-300
      "
    >
      {/* Decorative background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-teacher-gold/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-8 right-12 text-teacher-gold/60"
        >
          <Sparkles className="w-5 h-5" />
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm">
              <GraduationCap className="w-6 h-6 text-teacher-gold" />
            </div>
            <div>
              <h2 className="font-display text-xl lg:text-2xl font-semibold !text-white">
                Create a Lesson
              </h2>
              <p className="text-sm !text-white/80 mt-0.5 hidden lg:block">
                Standards-aligned, differentiated, ready to teach
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <p className="text-base !text-white mb-4 lg:mb-6 max-w-md">
            Type a topic. Get a complete lesson plan with activities, assessments, and differentiation in under 60 seconds.
          </p>

          {/* Quick start chips */}
          <div className="flex flex-wrap gap-2 mb-4 lg:mb-6">
            <span className="text-xs !text-white/90 mr-1">Try it now:</span>
            {quickStartSubjects.map((subject, index) => (
              <Link
                key={index}
                to={buildPath(`/teacher/content/create?subject=${encodeURIComponent(subject)}`)}
                onClick={(e) => e.stopPropagation()}
                className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-xs !text-white font-medium transition-colors"
              >
                {subject}
              </Link>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-auto">
          <Link
            to={buildPath('/teacher/content/create')}
            onClick={(e) => e.stopPropagation()}
            className="
              inline-flex items-center gap-2
              px-5 py-3 rounded-2xl
              bg-gradient-to-r from-teacher-gold to-teacher-goldLight
              text-teacher-ink border-2 border-[#B8923F]
              font-semibold text-sm lg:text-base
              shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F]
              hover:translate-y-0.5
              transition-all duration-200
              group
            "
          >
            <GraduationCap className="w-5 h-5" />
            Create Lesson
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default HeroCreateCard;
