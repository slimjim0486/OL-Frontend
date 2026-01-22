/**
 * useEntitlement Hook
 * Check user entitlements for feature gating
 *
 * Combines RevenueCat (native) and backend (web) subscription checks
 * to provide a unified way to gate premium features.
 *
 * Usage:
 * const { hasAccess, isLoading } = useEntitlement('premium_feature');
 * const { isPro, showPaywallIfNeeded } = useProEntitlement();
 */

import { useMemo, useCallback, useState } from 'react';
import { useRevenueCat, useProAccess } from '../context/RevenueCatContext';
import { useAuth } from '../context/AuthContext';

/**
 * Check if user has a specific entitlement
 *
 * @param {string} entitlementId - The entitlement identifier to check
 * @returns {{hasAccess: boolean, isLoading: boolean, source: string}}
 */
export function useEntitlement(entitlementId) {
  const { customerInfo, isLoading, isAvailable } = useRevenueCat();
  const { user } = useAuth();

  const hasAccess = useMemo(() => {
    // On native, check RevenueCat entitlements
    if (isAvailable && customerInfo?.entitlements?.active) {
      const entitlement = customerInfo.entitlements.active[entitlementId];
      return entitlement?.isActive === true;
    }

    // On web, check backend subscription
    // Map entitlement IDs to subscription tiers
    const entitlementToTierMap = {
      'Orbit Learn Pro': ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'],
      'premium': ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'],
      'unlimited_lessons': ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'],
      'extra_profiles': ['FAMILY_PLUS'],
    };

    const requiredTiers = entitlementToTierMap[entitlementId] || ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'];
    const userTier = user?.subscriptionTier?.toUpperCase();

    return requiredTiers.includes(userTier);
  }, [isAvailable, customerInfo, entitlementId, user?.subscriptionTier]);

  return {
    hasAccess,
    isLoading,
    source: isAvailable ? 'revenuecat' : 'backend',
  };
}

/**
 * Hook for checking Pro access with paywall trigger
 *
 * @returns {{
 *   isPro: boolean,
 *   isLoading: boolean,
 *   showPaywallIfNeeded: () => Promise<{presented: boolean, purchased: boolean}>,
 *   triggerPaywall: () => void
 * }}
 */
export function useProEntitlement() {
  const { isPro, isLoading } = useProAccess();
  const { showPaywall, showPaywallIfNeeded, isAvailable } = useRevenueCat();
  const [showingWebPaywall, setShowingWebPaywall] = useState(false);

  /**
   * Show paywall if user doesn't have pro access
   * Returns whether paywall was presented and if purchase was made
   */
  const presentPaywallIfNeeded = useCallback(async () => {
    if (isPro) {
      return { presented: false, purchased: false };
    }

    if (isAvailable) {
      try {
        const result = await showPaywallIfNeeded();
        return {
          presented: result.presented,
          purchased: result.result?.purchased || false,
        };
      } catch (err) {
        console.error('Paywall error:', err);
        return { presented: false, purchased: false, error: err.message };
      }
    }

    // On web, we need to handle this differently
    // Return that we would present, and let the component handle the web paywall
    return { presented: false, purchased: false, needsWebPaywall: true };
  }, [isPro, isAvailable, showPaywallIfNeeded]);

  /**
   * Trigger paywall (always shows, regardless of pro status)
   */
  const triggerPaywall = useCallback(async () => {
    if (isAvailable) {
      try {
        return await showPaywall();
      } catch (err) {
        console.error('Paywall error:', err);
        return { error: err.message };
      }
    }

    // For web, set state to show web paywall
    setShowingWebPaywall(true);
    return { needsWebPaywall: true };
  }, [isAvailable, showPaywall]);

  return {
    isPro,
    isLoading,
    showPaywallIfNeeded: presentPaywallIfNeeded,
    triggerPaywall,
    showingWebPaywall,
    setShowingWebPaywall,
  };
}

/**
 * Hook for feature-specific access checks
 * Provides both access check and upgrade prompt
 */
export function useFeatureAccess(featureName) {
  const { isPro, isLoading, showPaywallIfNeeded, triggerPaywall } = useProEntitlement();

  // Define feature requirements
  const featureRequirements = useMemo(() => ({
    unlimited_lessons: { requiresPro: true, description: 'Unlimited lessons' },
    extra_profiles: { requiresPro: true, minTier: 'FAMILY_PLUS', description: 'Up to 4 child profiles' },
    offline_access: { requiresPro: true, description: 'Offline access' },
    priority_processing: { requiresPro: true, description: 'Priority AI processing' },
    advanced_reports: { requiresPro: true, description: 'Advanced progress reports' },
  }), []);

  const requirement = featureRequirements[featureName];

  const hasAccess = useMemo(() => {
    if (!requirement) return true; // Unknown feature = allow access
    if (!requirement.requiresPro) return true;
    return isPro;
  }, [requirement, isPro]);

  /**
   * Check access and prompt upgrade if needed
   * Returns true if user has access, false if blocked
   */
  const checkAccessOrPrompt = useCallback(async () => {
    if (hasAccess) return true;

    const result = await showPaywallIfNeeded();

    // If purchase was made, they now have access
    if (result.purchased) return true;

    return false;
  }, [hasAccess, showPaywallIfNeeded]);

  return {
    hasAccess,
    isLoading,
    requirement,
    checkAccessOrPrompt,
    triggerPaywall,
  };
}

/**
 * Hook for checking lesson limits (FREE tier specific)
 */
export function useLessonLimit() {
  const { user } = useAuth();
  const { isPro, triggerPaywall, showingWebPaywall, setShowingWebPaywall } = useProEntitlement();

  const lessonInfo = useMemo(() => {
    // Pro users have unlimited lessons
    if (isPro) {
      return {
        limit: Infinity,
        used: 0,
        remaining: Infinity,
        isUnlimited: true,
        canCreateLesson: true,
      };
    }

    // FREE tier: 10 lessons per month
    const limit = 10;
    const used = user?.lessonsThisMonth || 0;
    const remaining = Math.max(0, limit - used);

    return {
      limit,
      used,
      remaining,
      isUnlimited: false,
      canCreateLesson: remaining > 0,
    };
  }, [isPro, user?.lessonsThisMonth]);

  /**
   * Check if user can create a lesson, prompt upgrade if not
   */
  const checkLessonLimitOrPrompt = useCallback(async () => {
    if (lessonInfo.canCreateLesson) return true;

    await triggerPaywall();
    return false;
  }, [lessonInfo.canCreateLesson, triggerPaywall]);

  return {
    ...lessonInfo,
    checkLessonLimitOrPrompt,
    showingWebPaywall,
    setShowingWebPaywall,
  };
}

/**
 * Hook for checking child profile limits
 */
export function useChildProfileLimit() {
  const { user, children } = useAuth();
  const { isPro, triggerPaywall } = useProEntitlement();

  const profileInfo = useMemo(() => {
    const tier = user?.subscriptionTier?.toUpperCase();

    let limit;
    switch (tier) {
      case 'FAMILY_PLUS':
        limit = 4;
        break;
      case 'FAMILY':
      case 'ANNUAL':
        limit = 2;
        break;
      default:
        limit = 1;
    }

    const used = children?.length || 0;
    const remaining = Math.max(0, limit - used);

    return {
      limit,
      used,
      remaining,
      canAddProfile: remaining > 0,
      tier: tier || 'FREE',
    };
  }, [user?.subscriptionTier, children?.length]);

  /**
   * Check if user can add a profile, prompt upgrade if not
   */
  const checkProfileLimitOrPrompt = useCallback(async () => {
    if (profileInfo.canAddProfile) return true;

    await triggerPaywall();
    return false;
  }, [profileInfo.canAddProfile, triggerPaywall]);

  return {
    ...profileInfo,
    checkProfileLimitOrPrompt,
  };
}

// Default export
export default useEntitlement;
