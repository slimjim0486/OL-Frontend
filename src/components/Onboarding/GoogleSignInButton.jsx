import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { useLocation } from 'react-router-dom';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Generate Google OAuth URL for fallback redirect flow
const getGoogleOAuthUrl = (isTeacherPortal) => {
  const redirectUri = isTeacherPortal
    ? `${window.location.origin}/teacher/auth/google/callback`
    : `${window.location.origin}/auth/google/callback`;

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};
// iOS client ID (from Google Cloud Console - iOS app type)
const IOS_CLIENT_ID = '68364167744-uj0jvsgh46ug74710reervgchge14r3s.apps.googleusercontent.com';
// Web client ID (for web browser sign-in)
const WEB_CLIENT_ID = '68364167744-5ttmhcuhe9o4vb59duvqvlmhvovs56e0.apps.googleusercontent.com';

let isInitialized = false;
let GoogleAuthModule = null;

// Dynamically load GoogleAuth module only on native platforms
const getGoogleAuth = async () => {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }
  if (!GoogleAuthModule) {
    try {
      const module = await import('@codetrix-studio/capacitor-google-auth');
      GoogleAuthModule = module.GoogleAuth;
    } catch (error) {
      console.warn('[GoogleAuth] Plugin not available:', error);
      return null;
    }
  }
  return GoogleAuthModule;
};

const initGoogleAuth = async () => {
  if (!Capacitor.isNativePlatform()) {
    console.log('[GoogleAuth] Not native platform, skipping init');
    return false;
  }

  if (isInitialized) {
    console.log('[GoogleAuth] Already initialized');
    return true;
  }

  const GoogleAuth = await getGoogleAuth();
  if (!GoogleAuth) {
    console.error('[GoogleAuth] Module not available');
    return false;
  }

  try {
    const platform = Capacitor.getPlatform();
    // Use iOS client ID for iOS, web client ID for Android
    const clientId = platform === 'ios' ? IOS_CLIENT_ID : WEB_CLIENT_ID;
    console.log(`[GoogleAuth] Initializing for ${platform} with client ID...`);

    await GoogleAuth.initialize({
      clientId: clientId,
      scopes: ['profile', 'email'],
      grantOfflineAccess: true,
    });
    isInitialized = true;
    console.log('[GoogleAuth] Initialized successfully');
    return true;
  } catch (error) {
    console.error('[GoogleAuth] Failed to initialize:', error);
    return false;
  }
};

const GoogleSignInButton = ({ onSuccess, onError, disabled, text = 'continue_with' }) => {
  const buttonRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [scriptError, setScriptError] = useState(false);
  const [isNative] = useState(Capacitor.isNativePlatform());
  const [isSigningIn, setIsSigningIn] = useState(false);
  const location = useLocation();

  // Detect if we're on the teacher portal
  const isTeacherPortal = location.pathname.includes('/teacher');

  // Use refs to store callbacks to avoid stale closures
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  // Keep refs updated
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  // Initialize on mount for native platforms
  useEffect(() => {
    if (isNative) {
      console.log('[GoogleAuth] Component mounted, initializing plugin...');
      initGoogleAuth();
    }
  }, [isNative]);

  // Native iOS/Android sign-in handler
  const handleNativeSignIn = useCallback(async () => {
    console.log('[GoogleAuth] Sign-in button clicked');
    if (isSigningIn || disabled) {
      console.log('[GoogleAuth] Already signing in or disabled, ignoring');
      return;
    }

    setIsSigningIn(true);
    try {
      // Make sure initialized
      const initialized = await initGoogleAuth();
      if (!initialized) {
        throw new Error('Google Auth failed to initialize');
      }

      // Get the dynamically loaded module
      const GoogleAuth = await getGoogleAuth();
      if (!GoogleAuth) {
        throw new Error('Google Auth module not available');
      }

      console.log('[GoogleAuth] Calling signIn()...');
      const result = await GoogleAuth.signIn();
      console.log('[GoogleAuth] Sign-in result:', JSON.stringify(result, null, 2));

      if (result && result.authentication && result.authentication.idToken) {
        console.log('[GoogleAuth] Got ID token, calling onSuccess');
        onSuccessRef.current?.(result.authentication.idToken);
      } else {
        throw new Error('No ID token received from Google');
      }
    } catch (error) {
      console.error('[GoogleAuth] Sign-in error:', error);
      // User cancelled is not really an error
      if (error.message?.includes('canceled') || error.message?.includes('cancelled')) {
        console.log('[GoogleAuth] User cancelled sign-in');
      } else {
        onErrorRef.current?.(error.message || 'Google Sign-In failed');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, [disabled, isSigningIn]);

  // Web credential response handler
  const handleCredentialResponse = useCallback((response) => {
    if (response.credential) {
      onSuccessRef.current?.(response.credential);
    } else {
      onErrorRef.current?.('No credential received from Google');
    }
  }, []);

  // Web-based Google Identity Services initialization
  useEffect(() => {
    // Skip web initialization on native platforms
    if (isNative) {
      setIsLoaded(true);
      return;
    }

    if (!GOOGLE_CLIENT_ID) {
      console.warn('Google Client ID not configured');
      return;
    }

    let isMounted = true;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current || !isMounted) {
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        // Clear the container before rendering
        if (buttonRef.current) {
          buttonRef.current.innerHTML = '';

          window.google.accounts.id.renderButton(buttonRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: text,
            shape: 'rectangular',
            logo_alignment: 'left',
            width: Math.max(buttonRef.current.offsetWidth, 280),
          });
        }

        if (isMounted) {
          setIsLoaded(true);
          setScriptError(false);
        }
      } catch (error) {
        console.error('Failed to initialize Google Sign-In:', error);
        if (isMounted) {
          setScriptError(true);
        }
        onErrorRef.current?.('Failed to initialize Google Sign-In');
      }
    };

    const loadGoogleScript = () => {
      // Check if already loaded
      if (window.google?.accounts?.id) {
        initializeGoogle();
        return;
      }

      // Check if script is already in DOM
      const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existingScript) {
        // Wait for it to load
        existingScript.addEventListener('load', initializeGoogle);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        // Initialize immediately - script is ready
        initializeGoogle();
      };
      script.onerror = () => {
        console.error('Failed to load Google Identity Services - likely blocked by ad blocker or network issue');
        if (isMounted) {
          setScriptError(true);
        }
        onErrorRef.current?.('Failed to load Google Sign-In');
      };
      document.head.appendChild(script);

      // Timeout fallback - if script doesn't load in 30 seconds, show fallback button
      // Extended timeout for regions with slower Google CDN access (e.g., Middle East, Saudi Arabia)
      setTimeout(() => {
        if (isMounted && !window.google?.accounts?.id) {
          console.warn('Google Sign-In script load timeout - may be blocked or slow network');
          setScriptError(true);
        }
      }, 30000);
    };

    loadGoogleScript();

    return () => {
      isMounted = false;
    };
  }, [text, handleCredentialResponse, isNative]);

  // Re-render web button when text prop changes
  useEffect(() => {
    if (!isNative && isLoaded && window.google?.accounts?.id && buttonRef.current) {
      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: text,
        shape: 'rectangular',
        logo_alignment: 'left',
        width: Math.max(buttonRef.current.offsetWidth, 280),
      });
    }
  }, [text, isLoaded, isNative]);

  if (!GOOGLE_CLIENT_ID) {
    return null;
  }

  // Native iOS/Android button
  if (isNative) {
    return (
      <button
        type="button"
        onClick={handleNativeSignIn}
        disabled={disabled || isSigningIn}
        className="google-signin-native"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          width: '100%',
          padding: '12px 24px',
          border: '1px solid #dadce0',
          borderRadius: '4px',
          background: 'white',
          fontFamily: "'Google Sans', Roboto, arial, sans-serif",
          fontSize: '14px',
          fontWeight: 500,
          color: '#1f1f1f',
          cursor: disabled || isSigningIn ? 'not-allowed' : 'pointer',
          opacity: disabled || isSigningIn ? 0.6 : 1,
          minHeight: '44px',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
          <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.26c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009.003 18z" fill="#34A853"/>
          <path d="M3.964 10.712A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.33z" fill="#FBBC05"/>
          <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.002 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9.002 3.58z" fill="#EA4335"/>
        </svg>
        <span>
          {isSigningIn
            ? 'Signing in...'
            : text === 'signup_with'
              ? 'Sign up with Google'
              : 'Continue with Google'}
        </span>
      </button>
    );
  }

  // Handle fallback OAuth redirect
  const handleFallbackSignIn = useCallback(() => {
    const oauthUrl = getGoogleOAuthUrl(isTeacherPortal);
    window.location.href = oauthUrl;
  }, [isTeacherPortal]);

  // Show error state with fallback OAuth redirect (web only)
  if (scriptError) {
    return (
      <div className="google-signin-error" style={{ width: '100%' }}>
        <button
          type="button"
          onClick={handleFallbackSignIn}
          disabled={disabled}
          className="google-signin-fallback"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            width: '100%',
            padding: '12px 24px',
            border: '1px solid #dadce0',
            borderRadius: '4px',
            background: 'white',
            fontFamily: "'Google Sans', Roboto, arial, sans-serif",
            fontSize: '14px',
            fontWeight: 500,
            color: '#1f1f1f',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
            minHeight: '44px',
            transition: 'background-color 0.2s, border-color 0.2s',
          }}
          onMouseOver={(e) => {
            if (!disabled) {
              e.currentTarget.style.backgroundColor = '#f8faff';
              e.currentTarget.style.borderColor = '#d2e3fc';
            }
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.borderColor = '#dadce0';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
            <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.26c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009.003 18z" fill="#34A853"/>
            <path d="M3.964 10.712A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.33z" fill="#FBBC05"/>
            <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.002 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9.002 3.58z" fill="#EA4335"/>
          </svg>
          <span>
            {text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google'}
          </span>
        </button>
        <p style={{
          fontSize: '11px',
          color: '#888',
          marginTop: '6px',
          textAlign: 'center',
          lineHeight: '1.4',
        }}>
          Using alternative sign-in method
        </p>
      </div>
    );
  }

  // Web Google Identity Services button
  return (
    <div className="google-signin-container">
      <div
        ref={buttonRef}
        className={`google-signin-button ${disabled ? 'disabled' : ''}`}
        style={{
          opacity: disabled ? 0.6 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
          minHeight: '40px',
        }}
      />
      {!isLoaded && (
        <div className="google-signin-loading">
          <div className="loading-placeholder">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
              <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.26c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009.003 18z" fill="#34A853"/>
              <path d="M3.964 10.712A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.33z" fill="#FBBC05"/>
              <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.002 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9.002 3.58z" fill="#EA4335"/>
            </svg>
            <span>{text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google'}</span>
          </div>
        </div>
      )}
      <style>{`
        .google-signin-container {
          width: 100%;
          min-height: 44px;
          position: relative;
        }
        .google-signin-button {
          width: 100%;
          display: flex;
          justify-content: center;
        }
        .google-signin-button.disabled {
          pointer-events: none;
        }
        .google-signin-button iframe {
          margin: 0 auto;
        }
        .google-signin-loading {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .loading-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 10px 12px;
          border: 1px solid #dadce0;
          border-radius: 4px;
          background: white;
          font-family: 'Google Sans', Roboto, arial, sans-serif;
          font-size: 14px;
          font-weight: 500;
          color: #1f1f1f;
          width: 100%;
          height: 40px;
          cursor: pointer;
          transition: background-color 0.2s, border-color 0.2s;
        }
        .loading-placeholder:hover {
          background: #f8faff;
          border-color: #d2e3fc;
        }
      `}</style>
    </div>
  );
};

export default GoogleSignInButton;
