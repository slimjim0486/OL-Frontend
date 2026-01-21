import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import ForgotPasswordModal from './ForgotPasswordModal';
import GoogleSignInButton from './GoogleSignInButton';
import AppleSignInButton from './AppleSignInButton';

const SignUpStep = ({ isSignIn = false, onComplete, onSwitchToSignIn, onSwitchToSignUp }) => {
  const { t } = useTranslation('auth');
  const { signUp, signIn, googleSignIn, appleSignIn, isLoading } = useAuth();
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!formData.email) {
      newErrors.email = t('errors.requiredField');
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t('errors.invalidEmail');
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = t('errors.requiredField');
    } else if (formData.password.length < 8) {
      newErrors.password = t('errors.weakPassword');
    } else if (!isSignIn) {
      // Additional password checks for sign up
      const hasUpperCase = /[A-Z]/.test(formData.password);
      const hasLowerCase = /[a-z]/.test(formData.password);
      const hasNumber = /[0-9]/.test(formData.password);

      if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        newErrors.password = t('errors.weakPassword');
      }
    }

    // Confirm password (sign up only)
    if (!isSignIn && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('errors.passwordMismatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear field error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setApiError('');

    try {
      if (isSignIn) {
        const result = await signIn(formData.email, formData.password);
        // Pass the sign-in result so OnboardingFlow can redirect appropriately
        // result contains { success, user, children }
        onComplete?.(result);
      } else {
        await signUp(
          formData.email,
          formData.password,
          formData.firstName,
          formData.lastName
        );
        // Track signup completion for analytics
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'signup_complete',
          signup_method: 'email',
          user_type: 'parent'
        });
        if (typeof window.fbq === 'function') {
          window.fbq('track', 'CompleteRegistration');
        }
        if (typeof window.ttq !== 'undefined') {
          window.ttq.track('CompleteRegistration');
        }
        // Pass email to the next step for verification
        onComplete?.(formData.email);
      }
    } catch (err) {
      setApiError(err.message || `Failed to ${isSignIn ? 'sign in' : 'sign up'}`);
    }
  };

  const handleGoogleSuccess = async (idToken) => {
    setGoogleLoading(true);
    setApiError('');

    try {
      const result = await googleSignIn(idToken);
      // Track signup completion for analytics (only for new users)
      if (result.isNewUser) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'signup_complete',
          signup_method: 'google',
          user_type: 'parent'
        });
        if (typeof window.fbq === 'function') {
          window.fbq('track', 'CompleteRegistration');
        }
        if (typeof window.ttq !== 'undefined') {
          window.ttq.track('CompleteRegistration');
        }
      }
      // Pass the full result with isGoogleAuth flag so OnboardingFlow can handle appropriately
      // result contains { success, user, children, isNewUser }
      // New users skip email verification (Google already verified) and go to consent
      // Returning users are redirected based on their account state
      onComplete?.({
        ...result,
        isGoogleAuth: true,
      });
    } catch (err) {
      setApiError(err.message || 'Google sign in failed');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleError = (error) => {
    setApiError(error || 'Google sign in failed');
  };

  const handleAppleSuccess = async (identityToken, user) => {
    setAppleLoading(true);
    setApiError('');

    try {
      const result = await appleSignIn(identityToken, user);
      // Track signup completion for analytics (only for new users)
      if (result.isNewUser) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'signup_complete',
          signup_method: 'apple',
          user_type: 'parent'
        });
        if (typeof window.fbq === 'function') {
          window.fbq('track', 'CompleteRegistration');
        }
        if (typeof window.ttq !== 'undefined') {
          window.ttq.track('CompleteRegistration');
        }
      }
      // Pass the full result with isAppleAuth flag so OnboardingFlow can handle appropriately
      onComplete?.({
        ...result,
        isAppleAuth: true,
      });
    } catch (err) {
      setApiError(err.message || 'Apple sign in failed');
    } finally {
      setAppleLoading(false);
    }
  };

  const handleAppleError = (error) => {
    setApiError(error || 'Apple sign in failed');
  };

  return (
    <div className="signup-step">
      <div className="step-header">
        <h2>{isSignIn ? t('login.title') : t('signup.title')}</h2>
        <p className="subtitle">
          {isSignIn ? t('login.subtitle') : t('signup.subtitle')}
        </p>
      </div>

      {apiError && <div className="error-message">{apiError}</div>}

      <form onSubmit={handleSubmit} noValidate>
        {!isSignIn && (
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{t('signup.firstName')}</label>
              <input
                type="text"
                name="firstName"
                className={`form-input ${errors.firstName ? 'error' : ''}`}
                placeholder={t('signup.firstNamePlaceholder')}
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">{t('signup.lastName')}</label>
              <input
                type="text"
                name="lastName"
                className={`form-input ${errors.lastName ? 'error' : ''}`}
                placeholder={t('signup.lastNamePlaceholder')}
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">{isSignIn ? t('login.email') : t('signup.email')}</label>
          <input
            type="email"
            name="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder={isSignIn ? t('login.emailPlaceholder') : t('signup.emailPlaceholder')}
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
          />
          {errors.email && <div className="form-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">{isSignIn ? t('login.password') : t('signup.password')}</label>
          <input
            type="password"
            name="password"
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder={isSignIn ? t('login.passwordPlaceholder') : t('signup.passwordPlaceholder')}
            value={formData.password}
            onChange={handleChange}
            autoComplete={isSignIn ? 'current-password' : 'new-password'}
          />
          {errors.password && <div className="form-error">{errors.password}</div>}
          {!isSignIn && !errors.password && (
            <div className="form-hint">
              {t('signup.passwordHint')}
            </div>
          )}
        </div>

        {!isSignIn && (
          <div className="form-group">
            <label className="form-label">{t('signup.confirmPassword')}</label>
            <input
              type="password"
              name="confirmPassword"
              className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
              placeholder={t('signup.confirmPasswordPlaceholder')}
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.confirmPassword && (
              <div className="form-error">{errors.confirmPassword}</div>
            )}
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={isLoading || googleLoading || appleLoading}>
          {isLoading ? (
            <>
              <span className="loading-spinner" />
              {isSignIn ? t('login.signingIn') : t('signup.creatingAccount')}
            </>
          ) : (
            isSignIn ? t('login.submit') : t('signup.submit')
          )}
        </button>
      </form>

      <div className="divider">
        <span>{t('login.or')}</span>
      </div>

      <div className="google-signin-wrapper">
        <GoogleSignInButton
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          disabled={isLoading || googleLoading || appleLoading}
          text={isSignIn ? 'signin_with' : 'continue_with'}
        />
        {googleLoading && (
          <div className="google-loading-overlay">
            <span className="loading-spinner" />
            <span>{t('login.signingInWithGoogle')}</span>
          </div>
        )}
      </div>

      {/* Apple Sign-In (iOS only) */}
      <div className="apple-signin-wrapper">
        <AppleSignInButton
          onSuccess={handleAppleSuccess}
          onError={handleAppleError}
          disabled={isLoading || googleLoading || appleLoading}
          text={isSignIn ? 'signin_with' : 'continue_with'}
        />
        {appleLoading && (
          <div className="apple-loading-overlay">
            <span className="loading-spinner" />
            <span>Signing in with Apple...</span>
          </div>
        )}
      </div>

      <div className="auth-switch">
        {isSignIn ? (
          <p>
            {t('login.noAccount')}{' '}
            <button type="button" className="link-btn" onClick={onSwitchToSignUp}>
              {t('login.signUp')}
            </button>
          </p>
        ) : (
          <p>
            {t('signup.haveAccount')}{' '}
            <button type="button" className="link-btn" onClick={onSwitchToSignIn}>
              {t('signup.signIn')}
            </button>
          </p>
        )}
      </div>

      {isSignIn && (
        <div className="forgot-password">
          <button
            type="button"
            className="link-btn"
            onClick={() => setShowForgotPassword(true)}
          >
            {t('login.forgotPassword')}
          </button>
        </div>
      )}

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />

      <style>{`
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .auth-switch {
          text-align: center;
          font-size: 0.9375rem;
          color: #666;
        }

        .auth-switch p {
          margin: 0;
        }

        .forgot-password {
          text-align: center;
          margin-top: 12px;
        }

        .google-signin-wrapper {
          position: relative;
          margin-bottom: 16px;
        }

        .google-loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 4px;
          font-size: 14px;
          color: #666;
        }

        .apple-signin-wrapper {
          position: relative;
          margin-bottom: 16px;
        }

        .apple-loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: rgba(0, 0, 0, 0.9);
          border-radius: 4px;
          font-size: 14px;
          color: #fff;
        }

        @media (max-width: 480px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default SignUpStep;
