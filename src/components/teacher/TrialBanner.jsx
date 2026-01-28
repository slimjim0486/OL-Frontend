import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const TrialBanner = () => {
  const { quota } = useTeacherAuth();
  const { buildPath } = useLocalizedPath();

  const trial = quota?.trial;
  if (!trial?.isActive) return null;

  const daysLeft = trial.daysRemaining ?? 0;
  const isUrgent = daysLeft <= 2;
  const urgencyText = daysLeft <= 0
    ? 'ends today'
    : daysLeft === 1
      ? 'ends tomorrow'
      : `ends in ${daysLeft} days`;

  return (
    <div className={`
      w-full mb-4 sm:mb-6
      rounded-2xl
      px-4 sm:px-6
      py-3 sm:py-4
      flex flex-col sm:flex-row
      items-start sm:items-center
      justify-between gap-3
      ${isUrgent
        ? 'bg-gradient-to-r from-teacher-coral/15 via-teacher-gold/20 to-teacher-terracotta/15 border border-teacher-coral/20'
        : 'bg-gradient-to-r from-teacher-plum/10 via-teacher-sage/10 to-teacher-chalk/10 border border-teacher-ink/5'
      }
    `}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isUrgent ? 'bg-teacher-coral/20' : 'bg-teacher-plum/20'}`}>
          <Sparkles className={`w-5 h-5 ${isUrgent ? 'text-teacher-coral' : 'text-teacher-plum'}`} />
        </div>
        <div className="text-sm sm:text-base text-teacher-ink">
          {isUrgent ? (
            <span className="font-semibold">
              Your unlimited trial {urgencyText}! Upgrade now to keep creating without limits.
            </span>
          ) : (
            <span>
              You're on your <strong>7-day unlimited trial</strong> - {daysLeft} day{daysLeft !== 1 ? 's' : ''} remaining.
            </span>
          )}
        </div>
      </div>

      <Link
        to={buildPath('/teacher/billing')}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all
          ${isUrgent
            ? 'bg-teacher-coral text-white hover:bg-teacher-terracotta'
            : 'bg-teacher-plum text-white hover:bg-teacher-chalk'
          }
        `}
      >
        {isUrgent ? 'Upgrade Now' : 'View Plans'}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};

export default TrialBanner;
