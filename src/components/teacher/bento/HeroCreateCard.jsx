/**
 * HeroCreateCard Component
 *
 * The largest, most prominent card on the bento dashboard.
 * Features a gradient background, sparkle effects, and quick-start chips.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Sparkles, CalendarDays, ChevronRight, BookOpen, Bot } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import { TEACHER_AGENT_ENABLED } from '../../../constants/featureFlags';

const HeroCreateCard = ({
  recentSubjects = [],
  hasDraft = false,
  draftTitle = '',
  delay = 0,
}) => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const navigate = useNavigate();
  const primaryActionPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryActionState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the strongest lesson, quiz, email, sub plan, or IEP draft.' }
    : undefined;
  const PrimaryActionIcon = TEACHER_AGENT_ENABLED ? Bot : CalendarDays;

  // Default quick-start subjects if no recent ones
  const quickStartSubjects = recentSubjects.length > 0
    ? recentSubjects.slice(0, 3)
    : ['Math', 'Science', 'English'];

  const handleCardClick = () => {
    navigate(
      buildPath(primaryActionPath),
      primaryActionState ? { state: primaryActionState } : undefined,
    );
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
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-teacher-gold/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/5 blur-2xl" />

        {/* Sparkle decorations */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute top-8 right-12 text-teacher-gold/60"
        >
          <Sparkles className="w-5 h-5" />
        </motion.div>
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
          className="absolute bottom-16 right-24 text-white/30"
        >
          <Sparkles className="w-4 h-4" />
        </motion.div>
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm">
              <PrimaryActionIcon className="w-6 h-6 text-teacher-gold" />
            </div>
            <div>
              <h2 className="font-display text-xl lg:text-2xl font-semibold !text-white">
                {TEACHER_AGENT_ENABLED
                  ? t('bento.agentEntry.title', 'Create with Ollie')
                  : t('bento.createContent.title', 'Plan My Week')}
              </h2>
              <p className="text-sm !text-white/80 mt-0.5 hidden lg:block">
                {TEACHER_AGENT_ENABLED
                  ? t('bento.agentEntry.subtitle', 'Go from idea to classroom-ready output in one prompt')
                  : t('bento.createContent.subtitle', 'Generate Monday-ready materials with Ollie')}
              </p>
            </div>
          </div>
        </div>

        {/* Draft resume or quick start */}
        <div className="flex-1 flex flex-col justify-center">
          {hasDraft && draftTitle ? (
            <div className="mb-4">
              <p className="text-sm text-white/70 mb-2">
                {t('bento.createContent.continueWorking', 'Continue where you left off')}
              </p>
              <Link
                to={buildPath(TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep')}
                state={TEACHER_AGENT_ENABLED ? { initialMessage: `Continue from my recent work: ${draftTitle}` } : undefined}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors group"
              >
                <BookOpen className="w-4 h-4" />
                <span className="truncate max-w-[200px]">{draftTitle}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          ) : (
            <p className="text-base !text-white mb-4 lg:mb-6 max-w-md">
              {TEACHER_AGENT_ENABLED
                ? t('bento.agentEntry.description', 'Tell Ollie what you need and get a strong lesson, quiz, parent email, sub plan, or IEP draft fast.')
                : t('bento.createContent.description', 'Tell Ollie what you are teaching this week. Generate differentiated warm-ups, lessons, worksheets, and exit tickets in one planning flow.')}
            </p>
          )}

          {/* Quick start chips */}
          <div className="flex flex-wrap gap-2 mb-4 lg:mb-6">
            <span className="text-xs !text-white/90 mr-1">
              {TEACHER_AGENT_ENABLED
                ? t('bento.agentEntry.quickStart', 'Try a prompt:')
                : t('bento.createContent.quickStart', 'Plan a week for:')}
            </span>
            {quickStartSubjects.map((subject, index) => (
              <Link
                key={index}
                to={buildPath(
                  TEACHER_AGENT_ENABLED
                    ? '/teacher/agent/chat'
                    : `/teacher/content/create?subject=${encodeURIComponent(subject)}`,
                )}
                state={TEACHER_AGENT_ENABLED
                  ? { initialMessage: `I'm teaching ${subject}. Create the most useful classroom-ready resource to start with.` }
                  : undefined}
                onClick={(e) => e.stopPropagation()}
                className="
                  px-3 py-1 rounded-full
                  bg-white/20 hover:bg-white/30
                  text-xs !text-white font-medium
                  transition-colors
                "
              >
                {subject}
              </Link>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div className="mt-auto">
          <Link
            to={buildPath(primaryActionPath)}
            state={primaryActionState}
            onClick={(e) => e.stopPropagation()}
            className="
              inline-flex items-center gap-2
              px-5 py-3 rounded-xl
              bg-white text-teacher-chalk
              font-semibold text-sm lg:text-base
              shadow-lg hover:shadow-xl
              hover:-translate-y-0.5
              transition-all duration-200
              group
            "
          >
            <PrimaryActionIcon className="w-5 h-5" />
            {TEACHER_AGENT_ENABLED
              ? t('bento.agentEntry.cta', 'Ask Ollie')
              : t('bento.createContent.cta', 'Plan My Week')}
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Sparkles className="w-4 h-4 text-teacher-gold" />
            </motion.span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default HeroCreateCard;
