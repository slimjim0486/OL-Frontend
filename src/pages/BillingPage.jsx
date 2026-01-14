import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { subscriptionAPI } from '../services/api/subscriptionAPI';
import { useCurrency } from '../hooks/useCurrency';
import './BillingPage.css';

// Plan feature icons
const FEATURE_ICONS = {
  children: '👨‍👩‍👧‍👦',
  lessons: '📚',
  tutoring: '🤖',
  analytics: '📊',
  support: '💬',
  features: '✨',
  priority: '⚡',
};

// Tier badge colors
const TIER_COLORS = {
  FREE: { bg: '#f5f5f5', text: '#666', border: '#e0e0e0' },
  FAMILY: { bg: '#e3f2fd', text: '#1565c0', border: '#90caf9' },
  FAMILY_PLUS: { bg: '#fff3e0', text: '#e65100', border: '#ffb74d' },
};

const BillingPage = () => {
  const { t } = useTranslation('parent');
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [plans, setPlans] = useState([]);
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'annual'
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  // Currency detection and conversion
  const {
    currencyCode,
    currencySymbol,
    countryName,
    formatLocalPrice,
    isLoading: currencyLoading,
    isDetected,
  } = useCurrency();

  const showingLocalCurrency = isDetected && currencyCode !== 'USD';

  // Helper to format prices in local currency
  const formatPrice = (amountUSD) => {
    if (amountUSD === 0) return t('billing.pricing.free');
    return formatLocalPrice(amountUSD);
  };

  // Fetch subscription data
  const fetchSubscriptionData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [subscriptionRes, plansRes] = await Promise.all([
        subscriptionAPI.getSubscription(),
        subscriptionAPI.getPlans(),
      ]);

      if (subscriptionRes.success) {
        setSubscriptionData(subscriptionRes.data);
      }

      if (plansRes.success) {
        setPlans(plansRes.data.plans || []);
      }
    } catch (err) {
      console.error('Failed to fetch subscription data:', err);
      setError(err.message || 'Failed to load subscription information');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  // Handle checkout
  const handleUpgrade = async (tier) => {
    try {
      setIsProcessing(true);
      setActionMessage(null);

      const isAnnual = billingCycle === 'annual';
      const baseUrl = window.location.origin;

      const response = await subscriptionAPI.createCheckoutSession(
        tier,
        isAnnual,
        `${baseUrl}/parent/billing?success=true`,
        `${baseUrl}/parent/billing?cancelled=true`
      );

      if (response.success && response.data.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setActionMessage({
        type: 'error',
        text: err.message || t('billing.errors.checkoutFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle manage subscription (portal)
  const handleManageSubscription = async () => {
    try {
      setIsProcessing(true);
      setActionMessage(null);

      const response = await subscriptionAPI.createPortalSession(
        `${window.location.origin}/parent/billing`
      );

      if (response.success && response.data.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error('Failed to open billing portal');
      }
    } catch (err) {
      console.error('Portal error:', err);
      setActionMessage({
        type: 'error',
        text: err.message || t('billing.errors.portalFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle cancel subscription
  const handleCancelSubscription = async () => {
    if (!window.confirm(t('billing.cancelConfirm'))) {
      return;
    }

    try {
      setIsProcessing(true);
      setActionMessage(null);

      const response = await subscriptionAPI.cancelSubscription();

      if (response.success) {
        setActionMessage({
          type: 'success',
          text: t('billing.cancelSuccess'),
        });
        fetchSubscriptionData();
      }
    } catch (err) {
      console.error('Cancel error:', err);
      setActionMessage({
        type: 'error',
        text: err.message || t('billing.errors.cancelFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle resume subscription
  const handleResumeSubscription = async () => {
    try {
      setIsProcessing(true);
      setActionMessage(null);

      const response = await subscriptionAPI.resumeSubscription();

      if (response.success) {
        setActionMessage({
          type: 'success',
          text: t('billing.resumeSuccess'),
        });
        fetchSubscriptionData();
      }
    } catch (err) {
      console.error('Resume error:', err);
      setActionMessage({
        type: 'error',
        text: err.message || t('billing.errors.resumeFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Check for URL params (success/cancel from Stripe)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setActionMessage({
        type: 'success',
        text: t('billing.checkoutSuccess'),
      });
      // Clear the URL params
      window.history.replaceState({}, '', '/parent/billing');
      fetchSubscriptionData();
    } else if (params.get('cancelled') === 'true') {
      setActionMessage({
        type: 'info',
        text: t('billing.checkoutCancelled'),
      });
      window.history.replaceState({}, '', '/parent/billing');
    }
  }, [fetchSubscriptionData, t]);

  // Loading state
  if (isLoading) {
    return (
      <div className="billing-page">
        <div className="billing-loading">
          <div className="loading-spinner"></div>
          <p>{t('billing.loading')}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="billing-page">
        <div className="billing-error">
          <div className="error-icon">⚠️</div>
          <h2>{t('billing.error')}</h2>
          <p>{error}</p>
          <button onClick={fetchSubscriptionData} className="retry-btn">
            {t('billing.tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  const { subscription, usage, limits } = subscriptionData || {};
  const currentTier = subscription?.tier || 'FREE';
  const isOnPaidPlan = currentTier !== 'FREE';
  const isCancelled = subscription?.cancelAtPeriodEnd;
  const isInTrial = subscription?.isInTrial;

  // Parse subscription period dates
  const trialEndsAt = subscription?.trialEndsAt ? new Date(subscription.trialEndsAt) : null;
  const currentPeriodEnd = subscription?.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null;

  // Calculate days until trial ends
  const daysUntilTrialEnd = trialEndsAt
    ? Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  // Format reset/renewal date text
  const getResetDateText = () => {
    if (isInTrial && trialEndsAt && daysUntilTrialEnd !== null) {
      if (daysUntilTrialEnd <= 0) return t('billing.trial.ended');
      if (daysUntilTrialEnd === 1) return t('billing.trial.endsTomorrow');
      return t('billing.trial.daysLeft', { days: daysUntilTrialEnd, plural: daysUntilTrialEnd !== 1 ? 's' : '' }) + ` (${trialEndsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
    }
    if (currentPeriodEnd && currentTier !== 'FREE') {
      return t('billing.usage.renewsOn', { date: currentPeriodEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) });
    }
    // Fallback for FREE tier - monthly reset
    if (usage?.resetDate) {
      return t('billing.usage.resetsOn', { date: new Date(usage.resetDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) });
    }
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    nextMonth.setDate(1);
    return t('billing.usage.resetsOn', { date: nextMonth.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) });
  };

  // Calculate usage percentage
  const usagePercent = usage?.percentUsed || 0;
  const lessonsRemaining = usage?.lessonsRemaining;
  const isUnlimited = usage?.isUnlimited;

  return (
    <div className="billing-page">
      {/* Page Header */}
      <header className="billing-header">
        <div className="header-content">
          <h1>{t('billing.title')}</h1>
          <p>{t('billing.subtitle')}</p>
        </div>
        <div className="header-decoration">
          <span className="deco-star">✨</span>
          <span className="deco-book">📚</span>
          <span className="deco-rocket">🚀</span>
        </div>
      </header>

      {/* Action Message */}
      {actionMessage && (
        <div className={`action-message ${actionMessage.type}`}>
          <span className="message-icon">
            {actionMessage.type === 'success' ? '✅' : actionMessage.type === 'error' ? '❌' : 'ℹ️'}
          </span>
          <p>{actionMessage.text}</p>
          <button onClick={() => setActionMessage(null)} className="dismiss-btn">×</button>
        </div>
      )}

      {/* Current Plan Card */}
      <section className="current-plan-section">
        <div className="current-plan-card">
          <div className="plan-status">
            <div className="plan-badge-wrapper">
              <span
                className="plan-badge"
                style={{
                  background: TIER_COLORS[currentTier]?.bg,
                  color: TIER_COLORS[currentTier]?.text,
                  borderColor: TIER_COLORS[currentTier]?.border,
                }}
              >
                {currentTier === 'FREE' ? t('billing.currentPlan.free') : currentTier === 'FAMILY' ? t('billing.currentPlan.family') : t('billing.currentPlan.familyPlus')}
              </span>
              {isInTrial && daysUntilTrialEnd > 0 && (
                <span className="trial-badge">
                  <span className="trial-icon">🎁</span>
                  {t('billing.trial.daysLeft', { days: daysUntilTrialEnd, plural: daysUntilTrialEnd !== 1 ? 's' : '' })}
                </span>
              )}
              {isCancelled && (
                <span className="cancelled-badge">
                  {t('billing.cancels', { date: new Date(subscription?.currentPeriodEnd).toLocaleDateString() })}
                </span>
              )}
            </div>
            <div className="plan-actions">
              {isOnPaidPlan && (
                <>
                  <button
                    onClick={handleManageSubscription}
                    className="manage-btn"
                    disabled={isProcessing}
                  >
                    <span className="btn-icon">⚙️</span>
                    {t('billing.manageBilling')}
                  </button>
                  {isCancelled ? (
                    <button
                      onClick={handleResumeSubscription}
                      className="resume-btn"
                      disabled={isProcessing}
                    >
                      {t('billing.resumePlan')}
                    </button>
                  ) : (
                    <button
                      onClick={handleCancelSubscription}
                      className="cancel-sub-btn"
                      disabled={isProcessing}
                    >
                      {t('billing.cancelPlan')}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="plan-details-grid">
            {/* Usage Stats */}
            <div className="usage-card">
              <div className="usage-header">
                <span className="usage-icon">📖</span>
                <h3>{t('billing.usage.title')}</h3>
              </div>
              {isUnlimited ? (
                <div className="unlimited-badge">
                  <span className="infinity">∞</span>
                  <span>{t('billing.usage.unlimited')}</span>
                </div>
              ) : (
                <>
                  <div className="usage-bar-container">
                    <div
                      className="usage-bar-fill"
                      style={{
                        width: `${Math.min(usagePercent, 100)}%`,
                        background: usagePercent >= 90 ? '#ef5350' : usagePercent >= 75 ? '#ffa726' : '#66bb6a',
                      }}
                    ></div>
                  </div>
                  <div className="usage-stats">
                    <span className="usage-count">
                      {t('billing.usage.used', { used: usage?.lessonsThisMonth || 0, limit: usage?.lessonsLimit || 10 })}
                    </span>
                    <span className="usage-remaining">
                      {t('billing.usage.remaining', { remaining: lessonsRemaining })}
                    </span>
                  </div>
                  {usagePercent >= 75 && (
                    <div className="usage-warning">
                      {usagePercent >= 90
                        ? t('billing.usage.warningHigh')
                        : t('billing.usage.warningMedium')}
                    </div>
                  )}
                </>
              )}
              <div className="reset-info">
                {getResetDateText()}
              </div>
            </div>

            {/* Child Profiles */}
            <div className="limits-card">
              <div className="limits-header">
                <span className="limits-icon">👨‍👩‍👧‍👦</span>
                <h3>{t('billing.children.title')}</h3>
              </div>
              <div className="limits-visual">
                <div className="child-slots">
                  {[...Array(limits?.childLimit || 1)].map((_, i) => (
                    <div
                      key={i}
                      className={`child-slot ${i < (limits?.childrenUsed || 0) ? 'filled' : 'empty'}`}
                    >
                      {i < (limits?.childrenUsed || 0) ? '🧒' : '+'}
                    </div>
                  ))}
                </div>
                <span className="limits-count">
                  {t('billing.children.used', { used: limits?.childrenUsed || 0, limit: limits?.childLimit || 1 })}
                </span>
              </div>
              {!limits?.canAddChild && currentTier === 'FREE' && (
                <div className="upgrade-hint">
                  {t('billing.children.upgradeHint')}
                </div>
              )}
            </div>

            {/* Next Billing */}
            {isOnPaidPlan && currentPeriodEnd && (
              <div className="billing-info-card">
                <div className="billing-info-header">
                  <span className="billing-icon">📅</span>
                  <h3>{isInTrial ? t('billing.nextBilling.trialPeriod') : t('billing.nextBilling.title')}</h3>
                </div>
                {isInTrial && trialEndsAt ? (
                  <>
                    <div className="billing-date">
                      {trialEndsAt.toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                    <div className="trial-info">
                      {daysUntilTrialEnd <= 0
                        ? t('billing.trial.ended')
                        : daysUntilTrialEnd === 1
                          ? t('billing.trial.endsTomorrow')
                          : t('billing.trial.endsIn', { days: daysUntilTrialEnd })}
                    </div>
                  </>
                ) : (
                  <div className="billing-date">
                    {currentPeriodEnd.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing Toggle */}
      <section className="pricing-section">
        <div className="pricing-header">
          <h2>{t('billing.pricing.title')}</h2>
          <p>{t('billing.pricing.subtitle')}</p>
        </div>

        <div className="billing-toggle">
          <button
            className={`toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('monthly')}
          >
            {t('billing.pricing.monthly')}
          </button>
          <button
            className={`toggle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
            onClick={() => setBillingCycle('annual')}
          >
            {t('billing.pricing.annual')}
            <span className="save-badge">{t('billing.pricing.savePercent', { percent: 20 })}</span>
          </button>
        </div>

        {/* Local Currency Notice */}
        {showingLocalCurrency && (
          <div className="currency-notice">
            <span className="currency-notice-icon">🌍</span>
            <span>
              {t('billing.pricesIn', { currency: currencyCode, country: countryName })}
            </span>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="pricing-cards">
          {plans.map((plan) => {
            const isCurrentPlan = currentTier === plan.tier;
            const price = billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
            const monthlyEquivalent = billingCycle === 'annual' ? (plan.priceAnnual / 12).toFixed(2) : null;
            const isFree = plan.tier === 'FREE';
            const isPopular = plan.tier === 'FAMILY';

            return (
              <div
                key={plan.tier}
                className={`pricing-card ${isCurrentPlan ? 'current' : ''} ${isPopular ? 'popular' : ''} ${plan.tier.toLowerCase()}`}
              >
                {isPopular && <div className="popular-tag">{t('billing.pricing.mostPopular')}</div>}
                {isCurrentPlan && <div className="current-tag">{t('billing.pricing.currentPlan')}</div>}

                <div className="card-header">
                  <h3 className="plan-name">{plan.name}</h3>
                  <div className="plan-price">
                    {isFree ? (
                      <span className="price-amount">{t('billing.pricing.free')}</span>
                    ) : (
                      <>
                        <span className={`price-amount ${currencyLoading ? 'currency-loading' : ''}`}>
                          {formatPrice(billingCycle === 'annual' ? plan.priceAnnual / 12 : price)}
                        </span>
                        <span className="price-period">{t('billing.pricing.perMonth')}</span>
                      </>
                    )}
                  </div>
                  {billingCycle === 'annual' && !isFree && (
                    <div className="annual-total">
                      {t('billing.pricing.billedAnnually', { amount: formatPrice(price) })}
                    </div>
                  )}
                </div>

                <ul className="plan-features">
                  <li>
                    <span className="feature-icon">{FEATURE_ICONS.children}</span>
                    <span>{t('billing.pricing.childProfiles', { count: plan.childLimit, plural: plan.childLimit > 1 ? 's' : '' })}</span>
                  </li>
                  <li>
                    <span className="feature-icon">{FEATURE_ICONS.lessons}</span>
                    <span>{plan.lessonsPerMonth === null ? t('billing.pricing.unlimitedLessons') : t('billing.pricing.lessonsPerMonth', { count: plan.lessonsPerMonth })}</span>
                  </li>
                  {plan.features?.slice(2).map((feature, idx) => (
                    <li key={idx}>
                      <span className="feature-icon">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="card-action">
                  {isCurrentPlan ? (
                    <button className="plan-btn current-btn" disabled>
                      <span className="check-icon">✓</span>
                      {t('billing.pricing.currentPlan')}
                    </button>
                  ) : isFree ? (
                    <button className="plan-btn free-btn" disabled>
                      {t('billing.pricing.included')}
                    </button>
                  ) : (
                    <button
                      className={`plan-btn upgrade-btn ${plan.tier.toLowerCase()}`}
                      onClick={() => handleUpgrade(plan.tier)}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <span className="btn-loading">{t('billing.pricing.processing')}</span>
                      ) : currentTier === 'FREE' ? (
                        <>
                          {t('billing.pricing.startFreeTrial')}
                          <span className="trial-note">{t('billing.pricing.trialDays')}</span>
                        </>
                      ) : (
                        t('billing.pricing.upgradeNow')
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust Signals */}
      <section className="trust-section">
        <div className="trust-items">
          <div className="trust-item">
            <span className="trust-icon">🔒</span>
            <span>{t('billing.trust.securePayment')}</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">🎁</span>
            <span>{t('billing.trust.freeTrial')}</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">❌</span>
            <span>{t('billing.trust.cancelAnytime')}</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">💳</span>
            <span>{t('billing.trust.poweredByStripe')}</span>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <h2>{t('billing.faq.title')}</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h4>{t('billing.faq.q1')}</h4>
            <p>{t('billing.faq.a1')}</p>
          </div>
          <div className="faq-item">
            <h4>{t('billing.faq.q2')}</h4>
            <p>{t('billing.faq.a2')}</p>
          </div>
          <div className="faq-item">
            <h4>{t('billing.faq.q3')}</h4>
            <p>{t('billing.faq.a3')}</p>
          </div>
          <div className="faq-item">
            <h4>{t('billing.faq.q4')}</h4>
            <p>{t('billing.faq.a4')}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BillingPage;
