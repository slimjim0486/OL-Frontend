/**
 * RevenueCat Context
 * Provides subscription state and methods throughout the app
 *
 * Features:
 * - Automatic initialization on native platforms
 * - User login/logout sync with AuthContext
 * - Real-time entitlement checking
 * - Offering caching
 * - Customer info updates
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { Capacitor } from '@capacitor/core';
import revenueCatService, {
  initializeRevenueCat,
  isRevenueCatAvailable,
  loginUser,
  logoutUser,
  getCustomerInfo,
  hasProEntitlement,
  getProEntitlementInfo,
  getCurrentOffering,
  purchasePackage,
  purchaseProduct,
  restorePurchases,
  presentPaywall,
  presentPaywallIfNeeded,
  setUserAttributes,
  addCustomerInfoUpdateListener,
  showManageSubscriptions,
  presentCustomerCenter,
  REVENUECAT_CONFIG,
} from '../services/revenueCat/revenueCatService';
import { useAuth } from './AuthContext';

// Create context
const RevenueCatContext = createContext(null);

/**
 * RevenueCat Provider Component
 */
export function RevenueCatProvider({ children }) {
  // Get auth context for user sync
  const { user, isAuthenticated } = useAuth();

  // State
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [customerInfo, setCustomerInfo] = useState(null);
  const [offerings, setOfferings] = useState(null);
  const [currentOffering, setCurrentOffering] = useState(null);
  const [error, setError] = useState(null);

  // Derived state
  const isNative = useMemo(() => Capacitor.isNativePlatform(), []);
  const isAvailable = useMemo(
    () => isNative && isInitialized,
    [isNative, isInitialized]
  );

  // Check if user has pro entitlement
  const isPro = useMemo(() => {
    if (!customerInfo?.entitlements?.active) return false;
    const entitlement = customerInfo.entitlements.active[REVENUECAT_CONFIG.entitlementId];
    return entitlement?.isActive === true;
  }, [customerInfo]);

  // Get active subscription details
  const activeSubscription = useMemo(() => {
    if (!customerInfo?.entitlements?.active) return null;
    const entitlement = customerInfo.entitlements.active[REVENUECAT_CONFIG.entitlementId];
    if (!entitlement?.isActive) return null;

    return {
      identifier: entitlement.identifier,
      productIdentifier: entitlement.productIdentifier,
      expirationDate: entitlement.expirationDate
        ? new Date(entitlement.expirationDate)
        : null,
      willRenew: entitlement.willRenew,
      periodType: entitlement.periodType,
      latestPurchaseDate: entitlement.latestPurchaseDate
        ? new Date(entitlement.latestPurchaseDate)
        : null,
      originalPurchaseDate: entitlement.originalPurchaseDate
        ? new Date(entitlement.originalPurchaseDate)
        : null,
      isSandbox: entitlement.isSandbox,
      store: entitlement.store,
    };
  }, [customerInfo]);

  // Get available packages from current offering
  const availablePackages = useMemo(() => {
    if (!currentOffering?.availablePackages) return [];
    return currentOffering.availablePackages.map((pkg) => ({
      identifier: pkg.identifier,
      packageType: pkg.packageType,
      product: {
        identifier: pkg.product?.identifier,
        title: pkg.product?.title,
        description: pkg.product?.description,
        price: pkg.product?.price,
        priceString: pkg.product?.priceString,
        currencyCode: pkg.product?.currencyCode,
      },
      // Keep original for purchasing
      _original: pkg,
    }));
  }, [currentOffering]);

  /**
   * Initialize RevenueCat SDK
   */
  const initialize = useCallback(async () => {
    if (!isNative) {
      console.log('[RevenueCatContext] Not on native platform, skipping init');
      setIsLoading(false);
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      const success = await initializeRevenueCat();

      if (success) {
        setIsInitialized(true);

        // Fetch initial data
        const [info, offering] = await Promise.all([
          getCustomerInfo(),
          getCurrentOffering(),
        ]);

        setCustomerInfo(info);
        setCurrentOffering(offering);

        console.log('[RevenueCatContext] Initialized successfully');
      }

      return success;
    } catch (err) {
      console.error('[RevenueCatContext] Initialization failed:', err);
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isNative]);

  /**
   * Refresh customer info and offerings
   */
  const refresh = useCallback(async () => {
    if (!isAvailable) return;

    try {
      setIsLoading(true);

      const [info, offering] = await Promise.all([
        getCustomerInfo(),
        getCurrentOffering(),
      ]);

      setCustomerInfo(info);
      setCurrentOffering(offering);
    } catch (err) {
      console.error('[RevenueCatContext] Refresh failed:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);

  /**
   * Login user to RevenueCat (sync with your backend user)
   */
  const login = useCallback(
    async (userId) => {
      if (!isAvailable) return null;

      try {
        setError(null);
        const result = await loginUser(userId);

        if (result?.customerInfo) {
          setCustomerInfo(result.customerInfo);
        }

        return result;
      } catch (err) {
        console.error('[RevenueCatContext] Login failed:', err);
        setError(err.message);
        throw err;
      }
    },
    [isAvailable]
  );

  /**
   * Logout user from RevenueCat
   */
  const logout = useCallback(async () => {
    if (!isAvailable) return null;

    try {
      setError(null);
      const info = await logoutUser();
      setCustomerInfo(info);
      return info;
    } catch (err) {
      console.error('[RevenueCatContext] Logout failed:', err);
      setError(err.message);
      throw err;
    }
  }, [isAvailable]);

  /**
   * Purchase a package
   */
  const purchase = useCallback(
    async (packageOrId) => {
      if (!isAvailable) {
        throw new Error('RevenueCat is not available');
      }

      try {
        setIsLoading(true);
        setError(null);

        let result;

        if (typeof packageOrId === 'string') {
          // Purchase by product ID
          result = await purchaseProduct(packageOrId);
        } else if (packageOrId._original) {
          // Purchase from our wrapped package
          result = await purchasePackage(packageOrId._original);
        } else {
          // Purchase raw package
          result = await purchasePackage(packageOrId);
        }

        if (result.cancelled) {
          return { success: false, cancelled: true };
        }

        // Update customer info
        if (result.customerInfo) {
          setCustomerInfo(result.customerInfo);
        } else {
          // Refresh to get latest
          await refresh();
        }

        return { success: true, ...result };
      } catch (err) {
        console.error('[RevenueCatContext] Purchase failed:', err);
        setError(err.message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [isAvailable, refresh]
  );

  /**
   * Restore purchases
   */
  const restore = useCallback(async () => {
    if (!isAvailable) {
      throw new Error('RevenueCat is not available');
    }

    try {
      setIsLoading(true);
      setError(null);

      const info = await restorePurchases();
      setCustomerInfo(info);

      return info;
    } catch (err) {
      console.error('[RevenueCatContext] Restore failed:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);

  /**
   * Show paywall
   */
  const showPaywall = useCallback(
    async (options = {}) => {
      if (!isAvailable) {
        throw new Error('Paywall is only available on native platforms');
      }

      try {
        setError(null);
        const result = await presentPaywall(options);

        // Update customer info if purchase/restore happened
        if (result.purchased || result.restored) {
          if (result.customerInfo) {
            setCustomerInfo(result.customerInfo);
          } else {
            await refresh();
          }
        }

        return result;
      } catch (err) {
        console.error('[RevenueCatContext] Paywall failed:', err);
        setError(err.message);
        throw err;
      }
    },
    [isAvailable, refresh]
  );

  /**
   * Show paywall only if user doesn't have pro access
   */
  const showPaywallIfNeeded = useCallback(async () => {
    if (!isAvailable) {
      return { presented: false, result: null };
    }

    if (isPro) {
      return { presented: false, result: null };
    }

    try {
      const result = await showPaywall();
      return { presented: true, result };
    } catch (err) {
      console.error('[RevenueCatContext] Paywall if needed failed:', err);
      throw err;
    }
  }, [isAvailable, isPro, showPaywall]);

  /**
   * Show subscription management
   */
  const showSubscriptionManagement = useCallback(async () => {
    try {
      await showManageSubscriptions();
    } catch (err) {
      console.error('[RevenueCatContext] Manage subscriptions failed:', err);
      setError(err.message);
      throw err;
    }
  }, []);

  /**
   * Show Customer Center for self-service
   */
  const showCustomerCenter = useCallback(async () => {
    if (!isAvailable) {
      throw new Error('Customer Center is only available on native platforms');
    }

    try {
      await presentCustomerCenter();
    } catch (err) {
      console.error('[RevenueCatContext] Customer Center failed:', err);
      setError(err.message);
      throw err;
    }
  }, [isAvailable]);

  // Initialize on mount (native only)
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Sync user login/logout with RevenueCat
  useEffect(() => {
    if (!isAvailable) return;

    const syncUser = async () => {
      try {
        if (isAuthenticated && user?.id) {
          // Login to RevenueCat with user ID
          await login(user.id);

          // Set user attributes for analytics
          await setUserAttributes({
            email: user.email,
            displayName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
            subscriptionTier: user.subscriptionTier,
          });
        } else {
          // Logout when user signs out
          await logout();
        }
      } catch (err) {
        console.error('[RevenueCatContext] User sync failed:', err);
      }
    };

    syncUser();
  }, [isAvailable, isAuthenticated, user?.id, user?.email, user?.firstName, user?.lastName, user?.subscriptionTier, login, logout]);

  // Listen for customer info updates
  useEffect(() => {
    if (!isAvailable) return;

    let unsubscribe = () => {};

    const setupListener = async () => {
      unsubscribe = await addCustomerInfoUpdateListener((info) => {
        console.log('[RevenueCatContext] Customer info updated');
        setCustomerInfo(info.customerInfo);
      });
    };

    setupListener();

    return () => {
      unsubscribe();
    };
  }, [isAvailable]);

  // Context value
  const value = useMemo(
    () => ({
      // State
      isInitialized,
      isLoading,
      isAvailable,
      isNative,
      customerInfo,
      offerings,
      currentOffering,
      error,

      // Derived state
      isPro,
      activeSubscription,
      availablePackages,

      // Actions
      initialize,
      refresh,
      login,
      logout,
      purchase,
      restore,
      showPaywall,
      showPaywallIfNeeded,
      showSubscriptionManagement,
      showCustomerCenter,

      // Config reference
      entitlementId: REVENUECAT_CONFIG.entitlementId,
      productIds: REVENUECAT_CONFIG.productIds,
    }),
    [
      isInitialized,
      isLoading,
      isAvailable,
      isNative,
      customerInfo,
      offerings,
      currentOffering,
      error,
      isPro,
      activeSubscription,
      availablePackages,
      initialize,
      refresh,
      login,
      logout,
      purchase,
      restore,
      showPaywall,
      showPaywallIfNeeded,
      showSubscriptionManagement,
      showCustomerCenter,
    ]
  );

  return (
    <RevenueCatContext.Provider value={value}>
      {children}
    </RevenueCatContext.Provider>
  );
}

/**
 * Hook to access RevenueCat context
 */
export function useRevenueCat() {
  const context = useContext(RevenueCatContext);
  if (!context) {
    throw new Error('useRevenueCat must be used within RevenueCatProvider');
  }
  return context;
}

/**
 * Hook to check if user has pro access
 * Combines RevenueCat (native) and backend subscription (web) checks
 */
export function useProAccess() {
  const { isPro, isAvailable, isLoading } = useRevenueCat();
  const { user } = useAuth();

  // On native, use RevenueCat entitlement
  if (isAvailable) {
    return {
      isPro,
      isLoading,
      source: 'revenuecat',
    };
  }

  // On web, check backend subscription tier
  const webIsPro = ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'].includes(
    user?.subscriptionTier?.toUpperCase()
  );

  return {
    isPro: webIsPro,
    isLoading: false,
    source: 'backend',
  };
}

/**
 * Hook to get subscription info regardless of platform
 */
export function useSubscriptionInfo() {
  const {
    isAvailable,
    isPro,
    activeSubscription,
    availablePackages,
    isLoading,
  } = useRevenueCat();
  const { user } = useAuth();

  if (isAvailable) {
    return {
      isPro,
      subscription: activeSubscription,
      availablePackages,
      isLoading,
      source: 'revenuecat',
    };
  }

  // Web fallback - use backend subscription info
  return {
    isPro: ['FAMILY', 'FAMILY_PLUS', 'ANNUAL'].includes(
      user?.subscriptionTier?.toUpperCase()
    ),
    subscription: user?.subscriptionTier
      ? {
          tier: user.subscriptionTier,
          status: user.subscriptionStatus,
          expirationDate: user.subscriptionEndsAt
            ? new Date(user.subscriptionEndsAt)
            : null,
        }
      : null,
    availablePackages: [],
    isLoading: false,
    source: 'backend',
  };
}

// Export context
export { RevenueCatContext };
export default RevenueCatContext;
