/**
 * Social Auth Service
 * Shared initialization for social login providers (Google, Apple)
 * Uses @capgo/capacitor-social-login plugin
 */

import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';

// iOS client ID (from Google Cloud Console - iOS app type)
const IOS_GOOGLE_CLIENT_ID = '68364167744-uj0jvsgh46ug74710reervgchge14r3s.apps.googleusercontent.com';
// Web client ID (for web browser sign-in and as serverClientId)
const WEB_GOOGLE_CLIENT_ID = '68364167744-5ttmhcuhe9o4vb59duvqvlmhvovs56e0.apps.googleusercontent.com';

let isInitialized = false;
let initializationPromise = null;

/**
 * Initialize all social login providers (Google + Apple)
 * Should be called once before any social login attempt
 */
export const initializeSocialAuth = async () => {
  if (!Capacitor.isNativePlatform()) {
    console.log('[SocialAuth] Not native platform, skipping init');
    return false;
  }

  if (isInitialized) {
    console.log('[SocialAuth] Already initialized');
    return true;
  }

  // If initialization is in progress, wait for it
  if (initializationPromise) {
    console.log('[SocialAuth] Initialization in progress, waiting...');
    return initializationPromise;
  }

  initializationPromise = (async () => {
    try {
      const platform = Capacitor.getPlatform();
      console.log(`[SocialAuth] Initializing for ${platform}...`);

      const config = {
        // Google config (works on both iOS and Android)
        google: {
          webClientId: WEB_GOOGLE_CLIENT_ID,
          iOSClientId: IOS_GOOGLE_CLIENT_ID,
          iOSServerClientId: WEB_GOOGLE_CLIENT_ID,
          mode: 'online',
        },
      };

      // Add Apple config only on iOS
      // For native iOS, we only need the bundle ID - no redirectUrl needed
      if (platform === 'ios') {
        config.apple = {
          clientId: 'app.orbitlearn.ios', // Bundle ID (must match aud in Apple token)
        };
      }

      await SocialLogin.initialize(config);

      isInitialized = true;
      console.log('[SocialAuth] Initialized successfully with providers:', Object.keys(config).join(', '));
      return true;
    } catch (error) {
      console.error('[SocialAuth] Failed to initialize:', error);
      initializationPromise = null;
      return false;
    }
  })();

  return initializationPromise;
};

/**
 * Sign in with Google
 * @returns {Promise<{idToken: string}>}
 */
export const googleSignIn = async () => {
  const initialized = await initializeSocialAuth();
  if (!initialized) {
    throw new Error('Social auth failed to initialize');
  }

  console.log('[SocialAuth] Calling Google login...');
  const result = await SocialLogin.login({
    provider: 'google',
    options: {
      scopes: ['email', 'profile'],
    },
  });

  console.log('[SocialAuth] Google sign-in result:', JSON.stringify(result, null, 2));

  // The plugin returns idToken in result.result.idToken
  if (result?.result?.idToken) {
    return { idToken: result.result.idToken };
  } else if (result?.result?.accessToken?.token) {
    // Fallback to accessToken if idToken not available
    return { idToken: result.result.accessToken.token };
  }

  throw new Error('No token received from Google');
};

/**
 * Sign in with Apple (iOS only)
 * @returns {Promise<{identityToken: string, user: {email?: string, givenName?: string, familyName?: string}}>}
 */
export const appleSignIn = async () => {
  if (Capacitor.getPlatform() !== 'ios') {
    throw new Error('Apple Sign-In is only available on iOS');
  }

  const initialized = await initializeSocialAuth();
  if (!initialized) {
    throw new Error('Social auth failed to initialize');
  }

  console.log('[SocialAuth] Calling Apple login...');
  const result = await SocialLogin.login({
    provider: 'apple',
    options: {
      scopes: ['email', 'name'],
    },
  });

  console.log('[SocialAuth] Apple sign-in result:', JSON.stringify(result, null, 2));
  console.log('[SocialAuth] Result keys:', result ? Object.keys(result) : 'null');
  if (result?.result) {
    console.log('[SocialAuth] Result.result keys:', Object.keys(result.result));
  }
  if (result?.response) {
    console.log('[SocialAuth] Result.response keys:', Object.keys(result.response));
  }

  // Try multiple possible locations for the identity token
  const identityToken =
    result?.result?.identityToken ||
    result?.result?.credential?.identityToken ||
    result?.response?.identityToken ||
    result?.identityToken ||
    result?.credential?.identityToken ||
    result?.result?.idToken ||
    result?.idToken;

  if (identityToken) {
    console.log('[SocialAuth] Found identity token');
    return {
      identityToken,
      user: {
        email: result?.result?.email || result?.response?.email || result?.email,
        givenName: result?.result?.givenName || result?.response?.givenName || result?.givenName ||
                   result?.result?.fullName?.givenName || result?.response?.fullName?.givenName,
        familyName: result?.result?.familyName || result?.response?.familyName || result?.familyName ||
                    result?.result?.fullName?.familyName || result?.response?.fullName?.familyName,
      },
    };
  }

  // Log the full result for debugging if no token found
  console.error('[SocialAuth] Could not find identity token. Full result:', JSON.stringify(result, null, 2));
  throw new Error('No identity token received from Apple');
};

/**
 * Check if Apple Sign-In is available (iOS only)
 */
export const isAppleSignInAvailable = () => {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
};

/**
 * Check if we're on a native platform
 */
export const isNativePlatform = () => {
  return Capacitor.isNativePlatform();
};

export default {
  initializeSocialAuth,
  googleSignIn,
  appleSignIn,
  isAppleSignInAvailable,
  isNativePlatform,
};
