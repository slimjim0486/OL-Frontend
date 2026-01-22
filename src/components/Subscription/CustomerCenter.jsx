/**
 * Customer Center Component
 * Self-service subscription management for users
 *
 * On native: Uses RevenueCat's Customer Center
 * On web: Links to Stripe customer portal or shows subscription details
 *
 * Use cases:
 * - View current subscription details
 * - Cancel subscription
 * - Change plan
 * - Request refund (iOS)
 * - Restore purchases
 */

import React, { useState, useCallback } from 'react';
import {
  Settings,
  CreditCard,
  RefreshCw,
  ExternalLink,
  Crown,
  Calendar,
  AlertCircle,
  CheckCircle,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { useRevenueCat, useSubscriptionInfo } from '../../context/RevenueCatContext';
import { subscriptionAPI } from '../../services/api/subscriptionAPI';
import { useAuth } from '../../context/AuthContext';
import { useParams } from 'react-router-dom';

/**
 * Subscription Status Badge
 */
function StatusBadge({ isActive, willRenew, isTrial }) {
  if (isTrial) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
        Trial
      </span>
    );
  }

  if (isActive && willRenew) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
        <CheckCircle className="w-3 h-3" />
        Active
      </span>
    );
  }

  if (isActive && !willRenew) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
        <AlertCircle className="w-3 h-3" />
        Cancelling
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
      Inactive
    </span>
  );
}

/**
 * Format date for display
 */
function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Native Customer Center Button
 * Opens RevenueCat's Customer Center UI
 */
export function CustomerCenterButton({ className, children }) {
  const { showCustomerCenter, isAvailable, isLoading } = useRevenueCat();
  const [error, setError] = useState(null);

  const handleClick = async () => {
    try {
      setError(null);
      await showCustomerCenter();
    } catch (err) {
      console.error('Customer Center error:', err);
      setError(err.message);
    }
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={className || 'flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium'}
      >
        {children || (
          <>
            <Settings className="w-4 h-4" />
            Manage Subscription
          </>
        )}
      </button>

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </>
  );
}

/**
 * Web Customer Portal Link
 * Opens Stripe's customer portal
 */
export function CustomerPortalButton({ className, children }) {
  const { lang } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleClick = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const returnUrl = `${window.location.origin}/${lang || 'en'}/parent/billing`;
      const response = await subscriptionAPI.createPortalSession(returnUrl);

      if (response.url) {
        window.location.href = response.url;
      } else {
        throw new Error('No portal URL received');
      }
    } catch (err) {
      console.error('Portal error:', err);
      setError(err.message || 'Failed to open billing portal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={className || 'flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium disabled:opacity-50'}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Opening...
          </>
        ) : (
          children || (
            <>
              <ExternalLink className="w-4 h-4" />
              Manage Billing
            </>
          )
        )}
      </button>

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </>
  );
}

/**
 * Restore Purchases Button
 */
export function RestorePurchasesButton({ className, children, onComplete }) {
  const { restore, isAvailable } = useRevenueCat();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleRestore = async () => {
    if (!isAvailable) return;

    try {
      setIsLoading(true);
      setError(null);
      setSuccess(false);

      const customerInfo = await restore();
      setSuccess(true);
      onComplete?.(customerInfo);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Restore error:', err);
      setError(err.message || 'Failed to restore purchases');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <div>
      <button
        onClick={handleRestore}
        disabled={isLoading}
        className={className || 'flex items-center gap-2 text-gray-600 hover:text-gray-700 font-medium disabled:opacity-50'}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Restoring...
          </>
        ) : (
          children || (
            <>
              <RefreshCw className="w-4 h-4" />
              Restore Purchases
            </>
          )
        )}
      </button>

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}

      {success && (
        <p className="text-green-600 text-sm mt-1">Purchases restored successfully!</p>
      )}
    </div>
  );
}

/**
 * Subscription Details Card
 * Shows current subscription information
 */
export function SubscriptionDetails() {
  const { isPro, subscription, isLoading, source } = useSubscriptionInfo();
  const { isNative, isAvailable } = useRevenueCat();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading subscription...
        </div>
      </div>
    );
  }

  if (!isPro) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <Crown className="w-5 h-5 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Free Plan</h3>
            <p className="text-sm text-gray-500">Limited features</p>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4">
          Upgrade to Pro to unlock unlimited lessons, more child profiles, and premium features.
        </p>
      </div>
    );
  }

  // Format subscription details based on source
  const details = source === 'revenuecat' ? {
    planName: subscription?.productIdentifier || 'Pro',
    status: subscription?.willRenew ? 'Active' : 'Cancelling',
    expirationDate: subscription?.expirationDate,
    store: subscription?.store,
    isTrial: subscription?.periodType === 'TRIAL',
  } : {
    planName: user?.subscriptionTier || 'Pro',
    status: user?.subscriptionStatus,
    expirationDate: user?.subscriptionEndsAt ? new Date(user.subscriptionEndsAt) : null,
    store: 'stripe',
    isTrial: user?.trialEndsAt && new Date(user.trialEndsAt) > new Date(),
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {details.planName.replace('_', ' ')}
            </h3>
            <StatusBadge
              isActive={isPro}
              willRenew={subscription?.willRenew !== false}
              isTrial={details.isTrial}
            />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-6">
        {details.expirationDate && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {subscription?.willRenew !== false ? 'Renews' : 'Expires'}
            </span>
            <span className="text-gray-900 font-medium">
              {formatDate(details.expirationDate)}
            </span>
          </div>
        )}

        {details.store && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Billed via
            </span>
            <span className="text-gray-900 font-medium capitalize">
              {details.store === 'app_store' ? 'App Store' :
               details.store === 'play_store' ? 'Google Play' :
               details.store}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-gray-100 space-y-3">
        {isNative && isAvailable ? (
          <>
            <CustomerCenterButton className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <span className="flex items-center gap-2 text-gray-700 font-medium">
                <Settings className="w-4 h-4" />
                Manage Subscription
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </CustomerCenterButton>

            <RestorePurchasesButton className="w-full flex items-center justify-center gap-2 p-3 text-gray-600 hover:text-gray-700 font-medium" />
          </>
        ) : (
          <CustomerPortalButton className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
            <span className="flex items-center gap-2 text-gray-700 font-medium">
              <ExternalLink className="w-4 h-4" />
              Manage Billing
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </CustomerPortalButton>
        )}
      </div>
    </div>
  );
}

/**
 * Full Customer Center Page Component
 * Complete subscription management interface
 */
export function CustomerCenterPage() {
  const { showPaywall, isPro, isNative, isAvailable } = useRevenueCat();
  const [showingPaywall, setShowingPaywall] = useState(false);

  const handleUpgrade = async () => {
    if (isNative && isAvailable) {
      try {
        await showPaywall();
      } catch (err) {
        console.error('Paywall error:', err);
      }
    } else {
      setShowingPaywall(true);
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Subscription</h1>

      {/* Current Subscription */}
      <SubscriptionDetails />

      {/* Upgrade CTA for free users */}
      {!isPro && (
        <div className="mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-6 text-white">
          <h3 className="font-semibold text-lg mb-2">Upgrade to Pro</h3>
          <p className="text-purple-100 text-sm mb-4">
            Unlock unlimited lessons, more child profiles, and premium features for your family.
          </p>
          <button
            onClick={handleUpgrade}
            className="w-full bg-white text-purple-600 font-semibold py-3 px-6 rounded-lg hover:bg-purple-50 transition"
          >
            View Plans
          </button>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Need help?</h4>
        <p className="text-sm text-gray-600">
          Contact us at{' '}
          <a
            href="mailto:support@orbitlearn.app"
            className="text-purple-600 hover:underline"
          >
            support@orbitlearn.app
          </a>{' '}
          for subscription assistance.
        </p>
      </div>
    </div>
  );
}

export default CustomerCenterPage;
