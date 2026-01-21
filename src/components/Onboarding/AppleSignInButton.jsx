import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  appleSignIn as socialAppleSignIn,
  isAppleSignInAvailable,
  initializeSocialAuth,
} from '../../services/auth/socialAuthService';

const AppleSignInButton = ({ onSuccess, onError, disabled, text = 'signin_with' }) => {
  const [isAvailable] = useState(isAppleSignInAvailable());
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Use refs to store callbacks to avoid stale closures
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  // Keep refs updated
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  // Initialize social auth on mount (shared with Google)
  useEffect(() => {
    if (isAvailable) {
      console.log('[AppleAuth] Component mounted, initializing social auth...');
      initializeSocialAuth();
    }
  }, [isAvailable]);

  // Native iOS sign-in handler
  const handleNativeSignIn = useCallback(async () => {
    console.log('[AppleAuth] Sign-in button clicked');
    if (isSigningIn || disabled) {
      console.log('[AppleAuth] Already signing in or disabled, ignoring');
      return;
    }

    setIsSigningIn(true);
    try {
      const result = await socialAppleSignIn();

      console.log('[AppleAuth] Got identity token, calling onSuccess');
      onSuccessRef.current?.(result.identityToken, result.user);
    } catch (error) {
      console.error('[AppleAuth] Sign-in error:', error);
      // User cancelled is not really an error
      if (
        error.message?.includes('canceled') ||
        error.message?.includes('cancelled') ||
        error.message?.includes('user_cancelled') ||
        error.message?.includes('1001') // Apple's error code for user cancelled
      ) {
        console.log('[AppleAuth] User cancelled sign-in');
      } else {
        onErrorRef.current?.(error.message || 'Apple Sign-In failed');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [disabled, isSigningIn]);

  // Only show on native iOS - Apple Sign In on web requires domain verification
  if (!isAvailable) {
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
        gap: '10px',
        width: '100%',
        padding: '12px 24px',
        border: 'none',
        borderRadius: '4px',
        background: '#000000',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif',
        fontSize: '14px',
        fontWeight: 500,
        color: '#ffffff',
        cursor: disabled || isSigningIn ? 'not-allowed' : 'pointer',
        opacity: disabled || isSigningIn ? 0.6 : 1,
        minHeight: '44px',
        transition: 'opacity 0.2s',
      }}
    >
      {/* Apple Logo SVG */}
      <svg
        width="16"
        height="20"
        viewBox="0 0 16 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15.2069 15.6626C14.9236 16.3396 14.5869 16.9626 14.1969 17.5356C13.6569 18.3226 13.2169 18.8696 12.8836 19.1756C12.3636 19.6696 11.8036 19.9226 11.2003 19.9396C10.7636 19.9396 10.2336 19.8156 9.61694 19.5626C8.99694 19.3126 8.42694 19.1886 7.90361 19.1886C7.35361 19.1886 6.76694 19.3126 6.14028 19.5626C5.51361 19.8156 5.00694 19.9456 4.61694 19.9556C4.04028 19.9726 3.46694 19.7126 2.89694 19.1756C2.53694 18.8456 2.07694 18.2796 1.52028 17.4756C0.920277 16.6156 0.427611 15.6156 0.0409436 14.4726C-0.372389 13.2426 -0.579056 12.0526 -0.579056 10.8996C-0.579056 9.57961 -0.312389 8.43628 0.224277 7.47294C0.637611 6.70961 1.19761 6.10628 1.90694 5.66294C2.61361 5.21961 3.38028 4.99294 4.20694 4.97961C4.67028 4.97961 5.28028 5.12294 6.04028 5.40628C6.79694 5.68961 7.28028 5.83294 7.48694 5.83294C7.64028 5.83294 8.17694 5.66294 9.08028 5.32628C9.93361 5.01628 10.6503 4.88628 11.2336 4.93294C12.8269 5.06294 14.0103 5.68294 14.7769 6.79961C13.3569 7.67961 12.6536 8.89294 12.6703 10.4329C12.6836 11.6396 13.1236 12.6496 13.9869 13.4596C14.3769 13.8396 14.8136 14.1296 15.3003 14.3326C15.2103 14.5896 15.1136 14.8396 15.0103 15.0826L15.2069 15.6626ZM11.3403 0.386279C11.3403 1.33628 11.0003 2.22294 10.3203 3.04294C9.50028 3.99628 8.50694 4.54961 7.42694 4.45961C7.41361 4.33961 7.40694 4.21294 7.40694 4.07961C7.40694 3.16628 7.79361 2.18628 8.48694 1.39294C8.83361 0.992946 9.27694 0.659613 9.81694 0.392946C10.3536 0.129613 10.8603 -0.00705421 11.3336 -0.0203876C11.3469 0.119612 11.3536 0.259612 11.3536 0.386279H11.3403Z"
          fill="white"
        />
      </svg>
      <span>{buttonText}</span>
    </button>
  );
};

export default AppleSignInButton;
