import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import './LessonLimitModal.css';

/**
 * Lesson Limit Modal Component
 *
 * Shows when a user tries to create a lesson and is near/at their limit.
 * Provides options to:
 * - Continue anyway (if not at limit)
 * - Upgrade to unlimited plan
 * - Cancel
 */
const LessonLimitModal = ({
  isOpen,
  onClose,
  onContinue,
  lessonsRemaining,
  lessonsLimit,
  percentUsed,
}) => {
  const { t } = useTranslation('parent');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  if (!isOpen) return null;

  const isLimitReached = lessonsRemaining <= 0;
  const isUrgent = lessonsRemaining <= 2;

  const handleUpgrade = () => {
    onClose();
    navigate(buildPath('/parent/billing'));
  };

  return (
    <div className="lesson-limit-modal-overlay" onClick={onClose}>
      <div className="lesson-limit-modal" onClick={(e) => e.stopPropagation()}>
        {/* Icon */}
        <div className={`modal-icon ${isLimitReached ? 'limit-reached' : isUrgent ? 'urgent' : 'warning'}`}>
          {isLimitReached ? '🚫' : isUrgent ? '⚠️' : '📊'}
        </div>

        {/* Title */}
        <h2 className="modal-title">
          {isLimitReached
            ? t('lessonLimit.limitReached')
            : isUrgent
              ? t('lessonLimit.onlyLeft', { count: lessonsRemaining, plural: lessonsRemaining === 1 ? '' : 's' })
              : t('lessonLimit.runningLow')}
        </h2>

        {/* Description */}
        <p className="modal-description">
          {isLimitReached ? (
            <Trans
              i18nKey="lessonLimit.usedAll"
              ns="parent"
              values={{ limit: lessonsLimit }}
              components={{ strong: <strong /> }}
            />
          ) : (
            <>
              <Trans
                i18nKey="lessonLimit.remaining"
                ns="parent"
                values={{ remaining: lessonsRemaining, limit: lessonsLimit }}
                components={{ strong: <strong /> }}
              />
              {isUrgent ? ` ${t('lessonLimit.upgradeNow')}` : ` ${t('lessonLimit.considerUpgrade')}`}
            </>
          )}
        </p>

        {/* Progress visualization */}
        <div className="modal-progress-container">
          <div className="modal-progress-bar">
            <div
              className="modal-progress-fill"
              style={{
                width: `${Math.min(percentUsed, 100)}%`,
                background: isLimitReached || isUrgent
                  ? 'linear-gradient(90deg, #f44336, #ff5722)'
                  : 'linear-gradient(90deg, #ff9800, #ffc107)',
              }}
            />
          </div>
          <div className="modal-progress-labels">
            <span>{t('lessonLimit.used', { used: lessonsLimit - lessonsRemaining })}</span>
            <span>{t('lessonLimit.remainingLabel', { remaining: lessonsRemaining })}</span>
          </div>
        </div>

        {/* Benefits callout for upgrade */}
        <div className="upgrade-benefits">
          <h4>{t('lessonLimit.upgradeBenefits')}</h4>
          <ul>
            <li>{t('lessonLimit.benefit1')}</li>
            <li>{t('lessonLimit.benefit2')}</li>
            <li>{t('lessonLimit.benefit3')}</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="modal-actions">
          <button className="upgrade-btn" onClick={handleUpgrade}>
            {t('lessonLimit.upgradeNowBtn')}
            <span className="trial-badge">{t('lessonLimit.trialBadge')}</span>
          </button>

          {!isLimitReached && (
            <button className="continue-btn" onClick={onContinue}>
              {t('lessonLimit.continueAnyway', { remaining: lessonsRemaining })}
            </button>
          )}

          <button className="cancel-btn" onClick={onClose}>
            {isLimitReached ? t('lessonLimit.close') : t('lessonLimit.cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LessonLimitModal;
