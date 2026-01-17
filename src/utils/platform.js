/**
 * Platform detection utilities for Capacitor/native vs web
 */
import { Capacitor } from '@capacitor/core';

/**
 * Check if the app is running as a native iOS/Android app (Capacitor)
 * @returns {boolean}
 */
export const isNativeApp = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch (e) {
    console.warn('[Platform] Capacitor not available:', e);
    return false;
  }
};

/**
 * Check if running on iOS specifically
 * @returns {boolean}
 */
export const isIOS = () => {
  return Capacitor.getPlatform() === 'ios';
};

/**
 * Check if running on Android specifically
 * @returns {boolean}
 */
export const isAndroid = () => {
  return Capacitor.getPlatform() === 'android';
};

/**
 * Check if running on web (browser)
 * @returns {boolean}
 */
export const isWeb = () => {
  return Capacitor.getPlatform() === 'web';
};

/**
 * Get the current platform name
 * @returns {'ios' | 'android' | 'web'}
 */
export const getPlatform = () => {
  return Capacitor.getPlatform();
};

/**
 * Check if we should show the marketing landing page
 * Native apps should skip the landing page entirely
 * @returns {boolean}
 */
export const shouldShowLandingPage = () => {
  return !isNativeApp();
};
