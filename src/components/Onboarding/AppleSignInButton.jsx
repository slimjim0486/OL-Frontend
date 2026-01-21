import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';

let isAppleInitialized = false;

const initAppleAuth = async () => {
  if (!Capacitor.isNativePlatform()) {
    return false;
  }

  if (isAppleInitialized) {
    return true;
  }

  try {
    console.log('[AppleAuth] Initializing...');
    await SocialLogin.initialize({
      apple: {
        clientId: 'com.orbitlearn.app',
      },
    });
    isAppleInitialized = true;
    console.log('[AppleAuth] Initialized successfully');
    return true;
  } catch (error) {
    console.error('[AppleAuth] Failed to initialize:', error);
    return false;
  }
};

const AppleSignInButton = ({ onSuccess, onError, disabled, text = 'continue_with' }) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isNative] = useState(Capacitor.isNativePlatform());
  const [isIOS] = useState(Capacitor.getPlatform() === 'ios');

  // Use refs to store callbacks to avoid stale closures
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  // Keep refs updated
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  // Initialize on mount
  useEffect(() => {
    if (isNative && isIOS) {
      console.log('[AppleAuth] Component mounted, initializing plugin...');
      initAppleAuth();
    }
  }, [isNative, isIOS]);

  // Native iOS sign-in handler
  const handleNativeSignIn = useCallback(async () => {
    console.log('[AppleAuth] Sign-in button clicked');
    if (isSigningIn || disabled) {
      console.log('[AppleAuth] Already signing in or disabled, ignoring');
      return;
    }

    setIsSigningIn(true);
    try {
      const initialized = await initAppleAuth();
      if (!initialized) {
        throw new Error('Apple Sign-In failed to initialize');
      }

      console.log('[AppleAuth] Calling login()...');
      const result = await SocialLogin.login({
        provider: 'apple',
        options: {
          scopes: ['email', 'name'],
        },
      });

      console.log('[AppleAuth] Sign-in result:', JSON.stringify(result, null, 2));

      // The new plugin returns the token in result.result
      if (result && result.result && result.result.idToken) {
        // Extract user info from the profile
        const user = {
          email: result.result.profile?.email,
          firstName: result.result.profile?.givenName,
          lastName: result.result.profile?.familyName,
        };

        console.log('[AppleAuth] Got identity token, calling onSuccess');
        onSuccessRef.current?.(result.result.idToken, user);
      } else {
        throw new Error('No identity token received from Apple');
      }
    } catch (error) {
      console.error('[AppleAuth] Sign-in error:', error);
      // User cancelled is not really an error
      if (
        error.message?.includes('canceled') ||
        error.message?.includes('cancelled') ||
        error.message?.includes('user_cancelled') ||
        error.code === 1001
      ) {
        console.log('[AppleAuth] User cancelled sign-in');
      } else {
        onErrorRef.current?.(error.message || 'Apple Sign-In failed');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [disabled, isSigningIn]);

  // Only show on iOS native platform
  if (!isNative || !isIOS) {
    return null;
  }

  const buttonText = isSigningIn
    ? 'Signing in...'
    : text === 'signup_with'
      ? 'Sign up with Apple'
      : 'Continue with Apple';

  return (
    <button
      type="button"
      onClick={handleNativeSignIn}
      disabled={disabled || isSigningIn}
      className="apple-signin-native"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        width: '100%',
        padding: '12px 24px',
        border: 'none',
        borderRadius: '4px',
        background: 'black',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif",
        fontSize: '14px',
        fontWeight: 500,
        color: 'white',
        cursor: disabled || isSigningIn ? 'not-allowed' : 'pointer',
        opacity: disabled || isSigningIn ? 0.6 : 1,
        minHeight: '44px',
        transition: 'opacity 0.2s ease',
      }}
    >
      {/* Apple Logo */}
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M14.5 14.75C13.8 15.7 13.05 16.6 11.95 16.62C10.85 16.64 10.5 15.95 9.25 15.95C8 15.95 7.6 16.6 6.55 16.64C5.5 16.68 4.65 15.65 3.95 14.7C2.5 12.75 1.4 9.2 2.9 6.85C3.65 5.7 4.85 4.95 6.15 4.93C7.2 4.91 8.2 5.65 8.85 5.65C9.5 5.65 10.7 4.75 12 4.9C12.55 4.92 14 5.12 14.95 6.5C14.88 6.55 13.2 7.55 13.22 9.6C13.24 12.05 15.35 12.85 15.38 12.87C15.35 12.92 15.05 13.95 14.5 14.75ZM10.65 1.5C11.25 0.75 12.1 0.25 13 0.15C13.12 1.2 12.72 2.25 12.15 3.05C11.58 3.85 10.75 4.4 9.85 4.32C9.7 3.3 10.15 2.25 10.65 1.5Z"
          fill="white"
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default AppleSignInButton;
