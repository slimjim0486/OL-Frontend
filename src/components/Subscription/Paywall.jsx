/**
 * Paywall Component
 * Shows subscription options to users
 *
 * - On native: Presents RevenueCat's native paywall UI
 * - On web: Shows custom paywall UI with Stripe checkout
 *
 * Usage:
 * <Paywall
 *   isOpen={showPaywall}
 *   onClose={() => setShowPaywall(false)}
 *   onPurchaseComplete={(result) => handlePurchase(result)}
 * />
 */

import React, { useState, useCallback } from 'react';
import { X, Check, Sparkles, Crown, Loader2 } from 'lucide-react';
import { useRevenueCat } from '../../context/RevenueCatContext';
import { subscriptionAPI } from '../../services/api/subscriptionAPI';
import { useNavigate, useParams } from 'react-router-dom';

// Features list for display
const PRO_FEATURES = [
  'Unlimited lessons per month',
  'Up to 4 child profiles',
  'Priority AI processing',
  'Advanced progress reports',
  'Offline access',
  'Ad-free experience',
];

/**
 * Package Card Component
 */
function PackageCard({ pkg, isSelected, onSelect, isLoading }) {
  const isPopular = pkg.identifier === '$rc_annual' || pkg.packageType === 'ANNUAL';
  const isLifetime = pkg.identifier === '$rc_lifetime' || pkg.packageType === 'LIFETIME';

  // Calculate savings for annual
  const monthlyEquivalent = isPopular && pkg.product?.price
    ? (pkg.product.price / 12).toFixed(2)
    : null;

  return (
    <button
      onClick={() => onSelect(pkg)}
      disabled={isLoading}
      className={`
        relative w-full p-4 rounded-xl border-2 text-left transition-all
        ${isSelected
          ? 'border-purple-500 bg-purple-50'
          : 'border-gray-200 bg-white hover:border-purple-300'
        }
        ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {/* Popular badge */}
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-purple-500 text-white text-xs font-medium px-3 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}

      {/* Lifetime badge */}
      {isLifetime && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium px-3 py-1 rounded-full">
            Best Value
          </span>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-gray-900">
            {pkg.product?.title || pkg.identifier}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {pkg.product?.description}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-gray-900">
            {pkg.product?.priceString || 'Loading...'}
          </p>
          {monthlyEquivalent && (
            <p className="text-xs text-gray-500">
              ~${monthlyEquivalent}/mo
            </p>
          )}
        </div>
      </div>

      {/* Selection indicator */}
      <div
        className={`
          absolute top-4 right-4 w-5 h-5 rounded-full border-2 flex items-center justify-center
          ${isSelected
            ? 'border-purple-500 bg-purple-500'
            : 'border-gray-300'
          }
        `}
      >
        {isSelected && <Check className="w-3 h-3 text-white" />}
      </div>
    </button>
  );
}

/**
 * Web Paywall Component
 * Custom UI for web platform using Stripe checkout
 */
function WebPaywall({ isOpen, onClose, onPurchaseComplete }) {
  const navigate = useNavigate();
  const { lang } = useParams();
  const [selectedPlan, setSelectedPlan] = useState('FAMILY');
  const [isAnnual, setIsAnnual] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const plans = [
    {
      id: 'FAMILY',
      name: 'Family',
      monthlyPrice: '$7.99',
      annualPrice: '$57.99',
      children: 2,
    },
    {
      id: 'FAMILY_PLUS',
      name: 'Family Plus',
      monthlyPrice: '$14.99',
      annualPrice: '$107.99',
      children: 4,
    },
  ];

  const handleCheckout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const currentUrl = window.location.origin;
      const successUrl = `${currentUrl}/${lang || 'en'}/parent/billing?success=true&tier=${selectedPlan}&plan=${isAnnual ? 'annual' : 'monthly'}`;
      const cancelUrl = `${currentUrl}/${lang || 'en'}/parent/billing?cancelled=true`;

      const response = await subscriptionAPI.createCheckoutSession(
        selectedPlan,
        isAnnual,
        successUrl,
        cancelUrl
      );

      if (response.url) {
        window.location.href = response.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'Failed to start checkout');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-8 h-8 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Upgrade to Pro</h2>
          </div>
          <p className="text-purple-100">
            Unlock unlimited learning for your whole family
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                !isAnnual
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                isAnnual
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Annual
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                Save 40%
              </span>
            </button>
          </div>

          {/* Plans */}
          <div className="space-y-3 mb-6">
            {plans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`
                  w-full p-4 rounded-xl border-2 text-left transition-all
                  ${selectedPlan === plan.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                  }
                `}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                    <p className="text-sm text-gray-500">
                      Up to {plan.children} children
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900">
                      {isAnnual ? plan.annualPrice : plan.monthlyPrice}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isAnnual ? '/year' : '/month'}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Features */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">What's included:</h4>
            <ul className="space-y-2">
              {PRO_FEATURES.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* CTA */}
          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Start 7-Day Free Trial
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            Cancel anytime. No commitment required.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Native Paywall Component
 * Uses RevenueCat's native paywall UI
 */
function NativePaywall({ isOpen, onClose, onPurchaseComplete }) {
  const {
    showPaywall,
    availablePackages,
    purchase,
    restore,
    isLoading,
  } = useRevenueCat();

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [error, setError] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Show native paywall
  const handleShowNativePaywall = useCallback(async () => {
    try {
      setError(null);
      const result = await showPaywall();

      if (result.purchased || result.restored) {
        onPurchaseComplete?.(result);
        onClose?.();
      }
    } catch (err) {
      console.error('Paywall error:', err);
      setError(err.message);
    }
  }, [showPaywall, onPurchaseComplete, onClose]);

  // Purchase selected package
  const handlePurchase = useCallback(async () => {
    if (!selectedPackage) return;

    try {
      setError(null);
      const result = await purchase(selectedPackage);

      if (result.success) {
        onPurchaseComplete?.(result);
        onClose?.();
      }
    } catch (err) {
      console.error('Purchase error:', err);
      setError(err.message);
    }
  }, [selectedPackage, purchase, onPurchaseComplete, onClose]);

  // Restore purchases
  const handleRestore = useCallback(async () => {
    try {
      setIsRestoring(true);
      setError(null);
      await restore();
      onClose?.();
    } catch (err) {
      console.error('Restore error:', err);
      setError(err.message);
    } finally {
      setIsRestoring(false);
    }
  }, [restore, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-8 h-8 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Orbit Learn Pro</h2>
          </div>
          <p className="text-purple-100">
            Unlock unlimited learning potential
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Use Native Paywall Button */}
          <button
            onClick={handleShowNativePaywall}
            className="w-full mb-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5" />
            View Subscription Options
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or select below</span>
            </div>
          </div>

          {/* Packages */}
          <div className="space-y-3 mb-6">
            {availablePackages.map((pkg) => (
              <PackageCard
                key={pkg.identifier}
                pkg={pkg}
                isSelected={selectedPackage?.identifier === pkg.identifier}
                onSelect={setSelectedPackage}
                isLoading={isLoading}
              />
            ))}
          </div>

          {/* Features */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Pro Features:</h4>
            <ul className="space-y-2">
              {PRO_FEATURES.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Purchase Button */}
          {selectedPackage && (
            <button
              onClick={handlePurchase}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Subscribe - {selectedPackage.product?.priceString}
                </>
              )}
            </button>
          )}

          {/* Restore */}
          <button
            onClick={handleRestore}
            disabled={isRestoring}
            className="w-full mt-3 text-purple-600 font-medium py-2 hover:underline disabled:opacity-50"
          >
            {isRestoring ? 'Restoring...' : 'Restore Purchases'}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            Payment will be charged to your App Store account.
            Subscription automatically renews unless cancelled.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Main Paywall Component
 * Automatically uses native or web paywall based on platform
 */
export function Paywall({ isOpen, onClose, onPurchaseComplete }) {
  const { isNative, isAvailable } = useRevenueCat();

  // Use native paywall on native platforms, web paywall otherwise
  if (isNative && isAvailable) {
    return (
      <NativePaywall
        isOpen={isOpen}
        onClose={onClose}
        onPurchaseComplete={onPurchaseComplete}
      />
    );
  }

  return (
    <WebPaywall
      isOpen={isOpen}
      onClose={onClose}
      onPurchaseComplete={onPurchaseComplete}
    />
  );
}

/**
 * Paywall Trigger Button
 * Shows upgrade button for non-pro users
 */
export function PaywallTrigger({ children, className }) {
  const [showPaywall, setShowPaywall] = useState(false);
  const { isPro } = useRevenueCat();

  if (isPro) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setShowPaywall(true)}
        className={className}
      >
        {children || (
          <>
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Pro
          </>
        )}
      </button>

      <Paywall
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
      />
    </>
  );
}

export default Paywall;
