/**
 * CreditsPill Component
 *
 * A compact plan/usage indicator for the header.
 * Shows current export plan for teacher billing, or remaining credits for legacy models.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Zap, Crown, Coffee, Sparkles } from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const CreditsPill = ({
  creditsUsed = 0,
  creditsTotal = 30,
  tier = 'FREE',
  compact = false,
  trial = null,
  pricingModel = null,
}) => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();

  const isDownloadPricing = pricingModel === 'DOWNLOADS';
  const tierValue = tier?.toUpperCase?.() || 'FREE';
  const isUnlimitedPlan = isDownloadPricing && (tierValue === 'BASIC' || tierValue === 'PROFESSIONAL');

  const isTrialActive = Boolean(trial?.isActive);
  const trialDaysRemaining = trial?.daysRemaining ?? null;
  const downloadRemaining = Math.max(0, (creditsTotal || 0) - (creditsUsed || 0));

  if (isDownloadPricing) {
    return (
      <Link
        to={buildPath('/teacher/billing')}
        className="
          flex items-center gap-2
          px-3 py-2
          rounded-full
          bg-gradient-to-r from-teacher-plum/10 to-teacher-chalk/10
          text-teacher-ink
          border border-teacher-ink/10
          hover:border-teacher-ink/20
          hover:shadow-teacher-sm
          transition-all duration-200
        "
        title={t('header.planTooltip', 'View plans & billing')}
      >
        <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center border border-teacher-ink/10">
          {isUnlimitedPlan ? (
            <Sparkles className="w-4 h-4 text-teacher-gold" />
          ) : (
            <Coffee className="w-4 h-4 text-teacher-inkLight" />
          )}
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-bold uppercase tracking-wide">
            {isUnlimitedPlan ? t('header.teacherUnlimited', 'Teacher Unlimited') : t('header.freePlan', 'Free Plan')}
          </span>
          <span className="text-[10px] text-teacher-inkLight">
            {isUnlimitedPlan
              ? t('header.allExports', 'Unlimited downloads included')
              : `${downloadRemaining} download${downloadRemaining === 1 ? '' : 's'} left`}
          </span>
        </div>
      </Link>
    );
  }

  if (isTrialActive) {
    return (
      <Link
        to={buildPath('/teacher/billing')}
        className="
          flex items-center gap-2
          px-3 py-2
          rounded-full
          bg-gradient-to-r from-teacher-plum to-teacher-chalk
          text-white
          shadow-teacher-sm
          hover:shadow-teacher-md
          transition-all duration-200
        "
        title={t('header.trialTooltip', 'View plans & billing')}
      >
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-bold uppercase tracking-wide">
            {t('header.unlimitedTrial', 'Unlimited Trial')}
          </span>
          <span className="text-[10px] opacity-90">
            {trialDaysRemaining !== null
              ? `${trialDaysRemaining} day${trialDaysRemaining !== 1 ? 's' : ''} left`
              : t('header.trialActive', 'Active now')}
          </span>
        </div>
      </Link>
    );
  }

  const remaining = creditsTotal - creditsUsed;
  const usagePercent = Math.min(100, (creditsUsed / creditsTotal) * 100);

  // Determine color based on usage
  const getStatusColor = () => {
    if (usagePercent > 90) return { ring: '#C75B39', text: 'text-teacher-coral' };
    if (usagePercent > 70) return { ring: '#D4A853', text: 'text-teacher-gold' };
    return { ring: '#7BAE7F', text: 'text-teacher-sage' };
  };

  const { ring: ringColor, text: textColor } = getStatusColor();

  // Get tier icon
  const TierIcon = tierValue === 'PROFESSIONAL' ? Crown :
                   tierValue === 'BASIC' ? Zap : Coffee;

  // SVG circle parameters
  const size = compact ? 28 : 32;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (usagePercent / 100) * circumference;

  return (
    <Link
      to={buildPath('/teacher/billing')}
      className="
        flex items-center gap-2
        px-3 py-1.5
        rounded-full
        bg-white
        border border-teacher-ink/10
        hover:border-teacher-ink/20
        hover:shadow-teacher-sm
        transition-all duration-200
        group
      "
      title={t('header.creditsTooltip', 'View usage & billing')}
    >
      {/* Progress ring */}
      <div className="relative flex-shrink-0">
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8E4DF"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: 'stroke-dashoffset 0.5s ease-in-out',
            }}
          />
        </svg>
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <TierIcon className={`w-3.5 h-3.5 ${
            tier?.toUpperCase() === 'PROFESSIONAL' ? 'text-teacher-gold' :
            tier?.toUpperCase() === 'BASIC' ? 'text-teacher-sage' :
            'text-teacher-inkLight'
          }`} />
        </div>
      </div>

      {/* Credits text */}
      {!compact && (
        <div className="flex flex-col">
          <span className={`text-sm font-semibold ${textColor}`}>
            {remaining}
          </span>
          <span className="text-[10px] text-teacher-inkLight -mt-0.5">
            {t('header.credits', 'credits')}
          </span>
        </div>
      )}

      {/* Compact shows only number */}
      {compact && (
        <span className={`text-sm font-semibold ${textColor}`}>
          {remaining}
        </span>
      )}
    </Link>
  );
};

export default CreditsPill;
