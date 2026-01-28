/**
 * QuickActionCard Component
 *
 * Medium-sized cards for quick actions like Quizzes and Flashcards.
 * Shows count of created items and provides one-click generation entry.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const variantStyles = {
  quiz: {
    bgGradient: 'from-teacher-plum/10 via-teacher-plum/5 to-transparent',
    iconBg: 'bg-teacher-plum/15',
    iconColor: 'text-teacher-plum',
    borderColor: 'border-teacher-plum/20',
    accentColor: 'text-teacher-plum',
  },
  flashcard: {
    bgGradient: 'from-teacher-gold/10 via-teacher-gold/5 to-transparent',
    iconBg: 'bg-teacher-gold/15',
    iconColor: 'text-teacher-gold',
    borderColor: 'border-teacher-gold/20',
    accentColor: 'text-teacher-gold',
  },
  lesson: {
    bgGradient: 'from-teacher-chalk/10 via-teacher-chalk/5 to-transparent',
    iconBg: 'bg-teacher-chalk/15',
    iconColor: 'text-teacher-chalk',
    borderColor: 'border-teacher-chalk/20',
    accentColor: 'text-teacher-chalk',
  },
  default: {
    bgGradient: 'from-teacher-ink/5 via-transparent to-transparent',
    iconBg: 'bg-teacher-ink/10',
    iconColor: 'text-teacher-ink',
    borderColor: 'border-teacher-ink/10',
    accentColor: 'text-teacher-ink',
  },
};

const QuickActionCard = ({
  title,
  subtitle,
  count = 0,
  countLabel,
  icon: Icon,
  to,
  variant = 'default',
  delay = 0,
}) => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const styles = variantStyles[variant] || variantStyles.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      <Link
        to={buildPath(to)}
        className={`
          block h-full
          relative overflow-hidden
          rounded-2xl p-5
          bg-gradient-to-br ${styles.bgGradient}
          border ${styles.borderColor}
          hover:shadow-teacher-lg hover:-translate-y-0.5
          transition-all duration-300
          group
        `}
      >
        {/* Background decoration */}
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-current opacity-[0.03]" />

        {/* Content */}
        <div className="relative z-10">
          {/* Icon and title row */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl ${styles.iconBg}`}>
                <Icon className={`w-6 h-6 ${styles.iconColor}`} />
              </div>
              <div>
                <h3 className="font-semibold text-teacher-ink text-lg group-hover:text-teacher-chalk transition-colors">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-base text-teacher-inkLight mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-teacher-inkLight opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
            />
          </div>

          {/* Stats */}
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-display font-bold ${styles.accentColor}`}>
              {count}
            </span>
            <span className="text-sm text-teacher-inkLight">
              {countLabel || t('bento.created', 'created')}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default QuickActionCard;
