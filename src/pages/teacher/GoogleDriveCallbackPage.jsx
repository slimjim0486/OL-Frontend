/**
 * Google Drive OAuth Callback Page
 * Handles the redirect from Google OAuth and sends the code back to the parent window
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function GoogleDriveCallbackPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('processing');

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      setStatus('error');
      // Send error to parent window
      if (window.opener) {
        window.opener.postMessage({ type: 'google-drive-callback', error }, window.location.origin);
        setTimeout(() => window.close(), 2000);
      }
      return;
    }

    if (code) {
      setStatus('success');
      // Send code to parent window
      if (window.opener) {
        window.opener.postMessage({ type: 'google-drive-callback', code }, window.location.origin);
        setTimeout(() => window.close(), 1500);
      } else {
        // If no opener (direct navigation), redirect to content page
        setStatus('redirect');
        setTimeout(() => {
          // Get language from localStorage for localized redirect
          const lang = localStorage.getItem('i18nextLng') || 'en';
          window.location.href = `/${lang}/teacher/content`;
        }, 2000);
      }
    } else {
      setStatus('error');
    }
  }, [searchParams]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FDF8F3',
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
              borderTopColor: '#2D5A4A',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }} />
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Connecting to Google Drive...</h2>
            <p style={{ color: '#6B7280' }}>Please wait while we complete the authorization.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              backgroundColor: '#7BAE7F',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Connected!</h2>
            <p style={{ color: '#6B7280' }}>Google Drive is now linked. This window will close automatically.</p>
          </>
        )}

        {status === 'redirect' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              backgroundColor: '#7BAE7F',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            </div>
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Connected!</h2>
            <p style={{ color: '#6B7280' }}>Redirecting you back to your content...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 20px',
              backgroundColor: '#E07B6B',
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
            <h2 style={{ color: '#1E2A3A', marginBottom: '8px' }}>Connection Failed</h2>
            <p style={{ color: '#6B7280' }}>Unable to connect to Google Drive. Please try again.</p>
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
