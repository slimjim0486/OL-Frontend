/**
 * RevenueCat Service
 * Handles all RevenueCat subscription operations for Orbit Learn
 *
 * Configuration:
 * - API Key: Set in environment variable VITE_REVENUECAT_API_KEY
 * - Entitlement: "Orbit Learn Pro"
 * - Products: monthly, yearly, lifetime
 */

import { Capacitor } from '@capacitor/core';

// RevenueCat imports - will be dynamically imported for native only
let Purchases = null;
let LOG_LEVEL = null;
let PAYWALL_RESULT = null;
let PURCHASES_ERROR_CODE = null;

// Configuration
const REVENUECAT_CONFIG = {
  // Use test key for now, should come from environment in production
  apiKey: import.meta.env.VITE_REVENUECAT_API_KEY || 'test_zUExfQZrLOmaZhNcfLsfpckwqON',
  entitlementId: 'Orbit Learn Pro',
  productIds: {
    monthly: 'monthly',
    yearly: 'yearly',
    lifetime: 'lifetime',
  },
};

// Track initialization state
let isInitialized = false;
let initializationPromise = null;

/**
 * Check if we're running on a native platform (iOS/Android)
 */
const isNativePlatform = () => {
  return Capacitor.isNativePlatform();
};

/**
 * Dynamically import RevenueCat SDK (only works on native platforms)
 */
const loadRevenueCatSDK = async () => {
  if (!isNativePlatform()) {
    console.log('[RevenueCat] Not on native platform, skipping SDK load');
    return false;
  }

  try {
    const purchasesModule = await import('@revenuecat/purchases-capacitor');
    Purchases = purchasesModule.Purchases;
    LOG_LEVEL = purchasesModule.LOG_LEVEL;
    PURCHASES_ERROR_CODE = purchasesModule.PURCHASES_ERROR_CODE;

    // Try to import UI module for paywalls
    try {
      const uiModule = await import('@revenuecat/purchases-capacitor-ui');
      PAYWALL_RESULT = uiModule.PAYWALL_RESULT;
    } catch (uiError) {
      console.warn('[RevenueCat] UI module not available:', uiError.message);
    }

    return true;
  } catch (error) {
    console.error('[RevenueCat] Failed to load SDK:', error);
    return false;
  }
};

/**
 * Initialize RevenueCat SDK
 * Should be called once when the app starts
 *
 * @param {string} appUserId - Optional user ID to identify the user
 * @returns {Promise<boolean>} - Whether initialization was successful
 */
export const initializeRevenueCat = async (appUserId = null) => {
  // Return existing promise if already initializing
  if (initializationPromise) {
    return initializationPromise;
  }

  // Return true if already initialized
  if (isInitialized) {
    return true;
  }

  initializationPromise = (async () => {
    try {
      // Load SDK dynamically
      const sdkLoaded = await loadRevenueCatSDK();
      if (!sdkLoaded) {
        console.log('[RevenueCat] SDK not loaded (non-native platform)');
        return false;
      }

      // Enable debug logging in development
      if (import.meta.env.DEV) {
        await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
        console.log('[RevenueCat] Debug logging enabled');
      }

      // Configure RevenueCat
      const configOptions = {
        apiKey: REVENUECAT_CONFIG.apiKey,
      };

      // Add app user ID if provided
      if (appUserId) {
        configOptions.appUserID = appUserId;
      }

      await Purchases.configure(configOptions);

      isInitialized = true;
      console.log('[RevenueCat] Initialized successfully');

      return true;
    } catch (error) {
      console.error('[RevenueCat] Initialization failed:', error);
      isInitialized = false;
      return false;
    } finally {
      initializationPromise = null;
    }
  })();

  return initializationPromise;
};

/**
 * Check if RevenueCat is available (native platform + initialized)
 */
export const isRevenueCatAvailable = () => {
  return isNativePlatform() && isInitialized && Purchases !== null;
};

/**
 * Log in a user to RevenueCat
 * This links purchases to the user's account
 *
 * @param {string} appUserId - The user's unique ID from your backend
 * @returns {Promise<{customerInfo: object, created: boolean}>}
 */
export const loginUser = async (appUserId) => {
  if (!isRevenueCatAvailable()) {
    console.log('[RevenueCat] Not available, skipping login');
    return null;
  }

  try {
    const result = await Purchases.logIn({ appUserID: appUserId });
    console.log('[RevenueCat] User logged in:', appUserId);
    return result;
  } catch (error) {
    console.error('[RevenueCat] Login failed:', error);
    throw error;
  }
};

/**
 * Log out the current user from RevenueCat
 * Creates a new anonymous user
 *
 * @returns {Promise<object>} - New customer info for anonymous user
 */
export const logoutUser = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const result = await Purchases.logOut();
    console.log('[RevenueCat] User logged out');
    return result.customerInfo;
  } catch (error) {
    console.error('[RevenueCat] Logout failed:', error);
    throw error;
  }
};

/**
 * Get current customer info including entitlements
 *
 * @returns {Promise<object>} - Customer info object
 */
export const getCustomerInfo = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const result = await Purchases.getCustomerInfo();
    return result.customerInfo;
  } catch (error) {
    console.error('[RevenueCat] Failed to get customer info:', error);
    throw error;
  }
};

/**
 * Check if user has active "Orbit Learn Pro" entitlement
 *
 * @returns {Promise<boolean>} - Whether user has pro access
 */
export const hasProEntitlement = async () => {
  if (!isRevenueCatAvailable()) {
    // On web, defer to backend subscription check
    return false;
  }

  try {
    const customerInfo = await getCustomerInfo();
    if (!customerInfo) return false;

    const entitlement = customerInfo.entitlements?.active?.[REVENUECAT_CONFIG.entitlementId];
    return entitlement?.isActive === true;
  } catch (error) {
    console.error('[RevenueCat] Failed to check entitlement:', error);
    return false;
  }
};

/**
 * Get detailed entitlement info for "Orbit Learn Pro"
 *
 * @returns {Promise<object|null>} - Entitlement details or null
 */
export const getProEntitlementInfo = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const customerInfo = await getCustomerInfo();
    if (!customerInfo) return null;

    return customerInfo.entitlements?.active?.[REVENUECAT_CONFIG.entitlementId] || null;
  } catch (error) {
    console.error('[RevenueCat] Failed to get entitlement info:', error);
    return null;
  }
};

/**
 * Get available offerings (products grouped for display)
 *
 * @returns {Promise<object>} - Offerings object
 */
export const getOfferings = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const result = await Purchases.getOfferings();
    return result.offerings;
  } catch (error) {
    console.error('[RevenueCat] Failed to get offerings:', error);
    throw error;
  }
};

/**
 * Get the current (default) offering
 *
 * @returns {Promise<object|null>} - Current offering or null
 */
export const getCurrentOffering = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const offerings = await getOfferings();
    return offerings?.current || null;
  } catch (error) {
    console.error('[RevenueCat] Failed to get current offering:', error);
    return null;
  }
};

/**
 * Purchase a package from an offering
 *
 * @param {object} packageToPurchase - The package object from offerings
 * @returns {Promise<{customerInfo: object, productIdentifier: string}>}
 */
export const purchasePackage = async (packageToPurchase) => {
  if (!isRevenueCatAvailable()) {
    throw new Error('RevenueCat is not available on this platform');
  }

  try {
    const result = await Purchases.purchasePackage({
      aPackage: packageToPurchase,
    });

    console.log('[RevenueCat] Purchase successful:', result.productIdentifier);
    return result;
  } catch (error) {
    // Handle user cancellation gracefully
    if (error.code === PURCHASES_ERROR_CODE?.PURCHASE_CANCELLED_ERROR) {
      console.log('[RevenueCat] Purchase cancelled by user');
      return { cancelled: true };
    }

    console.error('[RevenueCat] Purchase failed:', error);
    throw error;
  }
};

/**
 * Purchase a product by its identifier
 *
 * @param {string} productId - Product identifier (monthly, yearly, lifetime)
 * @returns {Promise<{customerInfo: object, productIdentifier: string}>}
 */
export const purchaseProduct = async (productId) => {
  if (!isRevenueCatAvailable()) {
    throw new Error('RevenueCat is not available on this platform');
  }

  try {
    // Get current offering to find the package
    const offering = await getCurrentOffering();
    if (!offering) {
      throw new Error('No offerings available');
    }

    // Find the package with matching product
    const targetPackage = offering.availablePackages?.find(
      (pkg) => pkg.product?.identifier === productId ||
               pkg.identifier?.toLowerCase() === productId.toLowerCase()
    );

    if (!targetPackage) {
      throw new Error(`Product ${productId} not found in current offering`);
    }

    return await purchasePackage(targetPackage);
  } catch (error) {
    console.error('[RevenueCat] Purchase by product ID failed:', error);
    throw error;
  }
};

/**
 * Restore previous purchases
 * Useful when user reinstalls app or switches devices
 *
 * @returns {Promise<object>} - Customer info with restored purchases
 */
export const restorePurchases = async () => {
  if (!isRevenueCatAvailable()) {
    throw new Error('RevenueCat is not available on this platform');
  }

  try {
    const result = await Purchases.restorePurchases();
    console.log('[RevenueCat] Purchases restored');
    return result.customerInfo;
  } catch (error) {
    console.error('[RevenueCat] Restore failed:', error);
    throw error;
  }
};

/**
 * Present the RevenueCat paywall UI
 * Returns when paywall is dismissed
 *
 * @param {object} options - Paywall options
 * @param {string} options.offeringIdentifier - Optional specific offering to show
 * @returns {Promise<{result: string, customerInfo: object}>}
 */
export const presentPaywall = async (options = {}) => {
  if (!isRevenueCatAvailable()) {
    throw new Error('RevenueCat is not available on this platform');
  }

  try {
    // Import UI module dynamically
    const { RevenueCatUI } = await import('@revenuecat/purchases-capacitor-ui');

    const paywallOptions = {};

    if (options.offeringIdentifier) {
      paywallOptions.offering = await getOfferingById(options.offeringIdentifier);
    }

    const result = await RevenueCatUI.presentPaywall(paywallOptions);

    console.log('[RevenueCat] Paywall result:', result.paywallResult);

    return {
      result: result.paywallResult,
      customerInfo: result.customerInfo,
      purchased: result.paywallResult === 'PURCHASED',
      restored: result.paywallResult === 'RESTORED',
      cancelled: result.paywallResult === 'CANCELLED' || result.paywallResult === 'NOT_PRESENTED',
    };
  } catch (error) {
    console.error('[RevenueCat] Paywall presentation failed:', error);
    throw error;
  }
};

/**
 * Present the paywall if user doesn't have pro access
 * Convenience method that checks entitlement first
 *
 * @returns {Promise<{presented: boolean, result: object|null}>}
 */
export const presentPaywallIfNeeded = async () => {
  if (!isRevenueCatAvailable()) {
    return { presented: false, result: null };
  }

  try {
    const hasPro = await hasProEntitlement();

    if (hasPro) {
      console.log('[RevenueCat] User already has pro, skipping paywall');
      return { presented: false, result: null };
    }

    const result = await presentPaywall();
    return { presented: true, result };
  } catch (error) {
    console.error('[RevenueCat] Present paywall if needed failed:', error);
    throw error;
  }
};

/**
 * Get a specific offering by identifier
 *
 * @param {string} identifier - Offering identifier
 * @returns {Promise<object|null>}
 */
export const getOfferingById = async (identifier) => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const offerings = await getOfferings();
    return offerings?.all?.[identifier] || null;
  } catch (error) {
    console.error('[RevenueCat] Failed to get offering by ID:', error);
    return null;
  }
};

/**
 * Set user attributes for analytics
 *
 * @param {object} attributes - Key-value pairs of attributes
 */
export const setUserAttributes = async (attributes) => {
  if (!isRevenueCatAvailable()) {
    return;
  }

  try {
    // Set common attributes
    if (attributes.email) {
      await Purchases.setEmail({ email: attributes.email });
    }
    if (attributes.displayName) {
      await Purchases.setDisplayName({ displayName: attributes.displayName });
    }

    // Set custom attributes
    const customAttributes = { ...attributes };
    delete customAttributes.email;
    delete customAttributes.displayName;

    for (const [key, value] of Object.entries(customAttributes)) {
      await Purchases.setAttributes({
        attributes: { [key]: String(value) },
      });
    }

    console.log('[RevenueCat] User attributes set');
  } catch (error) {
    console.error('[RevenueCat] Failed to set attributes:', error);
  }
};

/**
 * Add listener for customer info updates
 *
 * @param {function} callback - Function to call when customer info updates
 * @returns {Promise<function>} - Unsubscribe function
 */
export const addCustomerInfoUpdateListener = async (callback) => {
  if (!isRevenueCatAvailable()) {
    return () => {};
  }

  try {
    const listener = await Purchases.addCustomerInfoUpdateListener(callback);
    return () => listener.remove();
  } catch (error) {
    console.error('[RevenueCat] Failed to add listener:', error);
    return () => {};
  }
};

/**
 * Sync purchases with RevenueCat
 * Call this if you suspect purchases are out of sync
 */
export const syncPurchases = async () => {
  if (!isRevenueCatAvailable()) {
    return null;
  }

  try {
    const result = await Purchases.syncPurchases();
    console.log('[RevenueCat] Purchases synced');
    return result;
  } catch (error) {
    console.error('[RevenueCat] Sync failed:', error);
    throw error;
  }
};

/**
 * Get subscription management URL
 * Opens native subscription management on iOS/Android
 */
export const showManageSubscriptions = async () => {
  if (!isRevenueCatAvailable()) {
    // On web, redirect to appropriate store
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      window.open('https://apps.apple.com/account/subscriptions', '_blank');
    } else {
      window.open('https://play.google.com/store/account/subscriptions', '_blank');
    }
    return;
  }

  try {
    await Purchases.showManageSubscriptions();
  } catch (error) {
    console.error('[RevenueCat] Failed to show manage subscriptions:', error);
    throw error;
  }
};

/**
 * Present Customer Center for self-service subscription management
 * Available on Pro and Enterprise plans
 */
export const presentCustomerCenter = async () => {
  if (!isRevenueCatAvailable()) {
    throw new Error('Customer Center is only available on native platforms');
  }

  try {
    const { RevenueCatUI } = await import('@revenuecat/purchases-capacitor-ui');
    await RevenueCatUI.presentCustomerCenter();
    console.log('[RevenueCat] Customer Center presented');
  } catch (error) {
    console.error('[RevenueCat] Customer Center failed:', error);
    throw error;
  }
};

// Export configuration for reference
export { REVENUECAT_CONFIG };

// Default export
export default {
  initialize: initializeRevenueCat,
  isAvailable: isRevenueCatAvailable,
  loginUser,
  logoutUser,
  getCustomerInfo,
  hasProEntitlement,
  getProEntitlementInfo,
  getOfferings,
  getCurrentOffering,
  purchasePackage,
  purchaseProduct,
  restorePurchases,
  presentPaywall,
  presentPaywallIfNeeded,
  setUserAttributes,
  addCustomerInfoUpdateListener,
  syncPurchases,
  showManageSubscriptions,
  presentCustomerCenter,
};
