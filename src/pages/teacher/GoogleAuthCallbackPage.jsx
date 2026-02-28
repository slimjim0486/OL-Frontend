/**
 * Google OAuth Callback Page for Teacher Sign-In
 * Handles the redirect from Google OAuth when the GIS script fails to load
 * and we fall back to the traditional OAuth redirect flow.
 */

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import teacherAPI from '../../services/api/teacherAPI';
import { TEACHER_DEFAULT_AUTH_PATH } from '../../constants/featureFlags';

// This must match what we use when initiating the OAuth flow
const getRedirectUri = () => {
  const origin = window.location.origin;
  return `${origin}/teacher/auth/google/callback`;
};

export default function GoogleAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshAuth } = useTeacherAuth();
  const { buildPath } = useLocalizedPath();
  const [status, setStatus] = useState('processing');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const error = searchParams.get('error');

      if (error) {
        console.error('Google OAuth error:', error);
        setStatus('error');
        setErrorMessage(
          error === 'access_denied'
            ? 'You cancelled the sign-in. Please try again.'
            : 'Google sign-in failed. Please try again.'
        );
        return;
      }

      if (!code) {
        setStatus('error');
        setErrorMessage('No authorization code received. Please try again.');
        return;
      }

      try {
        const redirectUri = getRedirectUri();
        const response = await teacherAPI.googleSignInWithCode(code, redirectUri);

        if (response.success) {
          setStatus('success');
          // Refresh auth context to pick up the new tokens
          await refreshAuth();
          // Redirect after a brief delay.
          setTimeout(() => {
            navigate(buildPath(TEACHER_DEFAULT_AUTH_PATH), { replace: true });
          }, 1500);
        } else {
          throw new Error(response.error || 'Sign-in failed');
        }
      } catch (err) {
        console.error('Google code exchange failed:', err);
        setStatus('error');
        setErrorMessage(err.message || 'Google sign-in failed. Please try again.');
      }
    };

    handleCallback();
  }, [searchParams, navigate, refreshAuth, buildPath]);

  const handleRetry = () => {
    navigate(buildPath('/teacher/login'), { replace: true });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F5F3FF',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{
        textAlign: 'center',
        padding: '40px',
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        maxWidth: '400px',
      }}>
        {status === 'processing' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              border: '3px solid #E5E7EB',
              borderTopColor: '#4F46E5',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }} />
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Signing you in...</h2>
            <p style={{ color: '#6B7280' }}>Please wait while we complete the sign-in.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              backgroundColor: '#10B981',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Welcome!</h2>
            <p style={{ color: '#6B7280' }}>Redirecting to your dashboard...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              backgroundColor: '#EF4444',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Sign-in Failed</h2>
            <p style={{ color: '#6B7280', marginBottom: '20px' }}>{errorMessage}</p>
            <button
              onClick={handleRetry}
              style={{
                backgroundColor: '#4F46E5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
              }}
            >
              Back to Login
            </button>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
