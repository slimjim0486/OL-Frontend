import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import GoogleSignInButton from '../../components/Onboarding/GoogleSignInButton';

const TeacherSignupPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { buildPath } = useLocalizedPath();
  const { signUp, googleSignIn, isLoading, isAuthenticated, isReady } = useTeacherAuth();
  const inviteToken = searchParams.get('invite') || '';
  const inviteEmail = searchParams.get('email') || '';
  const hasSeatInvite = Boolean(inviteToken);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Track if we just signed in to handle post-signup redirect
  const justSignedUp = useRef(false);

  // Google Sign-In handlers
  const handleGoogleSuccess = async (idToken) => {
    setIsGoogleLoading(true);
    setApiError('');

    try {
      justSignedUp.current = true;
      const result = await googleSignIn(idToken);

      // Track signup completion for analytics (only for new users)
      if (result.isNewUser) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'signup_complete',
          signup_method: 'google',
          user_type: 'teacher'
        });
        if (typeof window.fbq === 'function') {
          window.fbq('track', 'CompleteRegistration');
        }
        if (typeof window.ttq !== 'undefined') {
          window.ttq.track('CompleteRegistration');
        }
      }

      // For new users, redirect to dashboard (email is already verified via Google)
      // For existing users, also redirect to dashboard
      window.location.href = buildPath('/teacher/agent/chat');
    } catch (err) {
      justSignedUp.current = false;
      setApiError(err.message || t('login.errors.googleSignInFailed'));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleError = (error) => {
    console.error('Google Sign-In error:', error);
    setApiError(t('login.errors.googleFailed'));
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (isReady && isAuthenticated) {
      navigate(buildPath('/teacher/agent/chat'), { replace: true });
    }
  }, [isAuthenticated, isReady, navigate, buildPath]);

  useEffect(() => {
    if (!inviteEmail) return;
    setFormData(prev => ({
      ...prev,
      email: inviteEmail,
    }));
  }, [inviteEmail]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = t('signup.errors.firstNameRequired');
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = t('signup.errors.lastNameRequired');
    }

    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!formData.email) {
      newErrors.email = t('signup.errors.emailRequired');
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t('signup.errors.emailInvalid');
    }

    if (!formData.password) {
      newErrors.password = t('signup.errors.passwordRequired');
    } else if (formData.password.length < 8) {
      newErrors.password = t('signup.errors.passwordWeak');
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('signup.errors.passwordMismatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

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
      // Signup now returns tokens and logs the user in immediately
      await signUp(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        { inviteToken: inviteToken || undefined }
      );
      // Track signup completion for analytics
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'signup_complete',
        signup_method: 'email',
        user_type: 'teacher'
      });
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'CompleteRegistration');
      }
      if (typeof window.ttq !== 'undefined') {
        window.ttq.track('CompleteRegistration');
      }
      // Navigate directly to dashboard - no email verification required for teachers
      window.location.href = buildPath('/teacher/agent/chat');
    } catch (err) {
      setApiError(err.message || t('signup.errors.signUpFailed'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Teacher Sign Up | Orbit Learn - AI Tools for Educators</title>
        <meta name="description" content="Create your free Orbit Learn Teacher account. Get access to AI-powered lesson plans, quiz generators, IEP goal writers, and grading tools." />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://orbitlearn.app/teacher/signup" />
      </Helmet>

      {/* Header */}
      <header className="p-6">
        <Link to="/teacher" className="flex items-center w-fit">
          <img src="/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png" alt="Orbit Learn" className="h-16 md:h-20 w-auto rounded-xl" />
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            {/* Title */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('signup.title')}</h1>
              <p className="text-gray-600">{t('signup.subtitle')}</p>
              {hasSeatInvite && (
                <p className="mt-3 inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Invite applied
                </p>
              )}
            </div>

            {/* Error Message */}
            {apiError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {apiError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('signup.firstNameLabel')}</label>
                  <input
                    type="text"
                    name="firstName"
                    className={`w-full px-4 py-3 rounded-lg border ${errors.firstName ? 'border-red-400' : 'border-gray-300'} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors`}
                    placeholder={t('signup.firstNamePlaceholder')}
                    value={formData.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                  />
                  {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('signup.lastNameLabel')}</label>
                  <input
                    type="text"
                    name="lastName"
                    className={`w-full px-4 py-3 rounded-lg border ${errors.lastName ? 'border-red-400' : 'border-gray-300'} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors`}
                    placeholder={t('signup.lastNamePlaceholder')}
                    value={formData.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                  />
                  {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('signup.emailLabel')}</label>
                <input
                  type="email"
                  name="email"
                  className={`w-full px-4 py-3 rounded-lg border ${errors.email ? 'border-red-400' : 'border-gray-300'} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors`}
                  placeholder={t('signup.emailPlaceholder')}
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('signup.passwordLabel')}</label>
                <input
                  type="password"
                  name="password"
                  className={`w-full px-4 py-3 rounded-lg border ${errors.password ? 'border-red-400' : 'border-gray-300'} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors`}
                  placeholder={t('signup.passwordHint')}
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('signup.confirmPasswordLabel')}</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className={`w-full px-4 py-3 rounded-lg border ${errors.confirmPassword ? 'border-red-400' : 'border-gray-300'} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none transition-colors`}
                  placeholder={t('signup.confirmPasswordPlaceholder')}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {t('signup.signingUp')}
                  </span>
                ) : (
                  t('signup.signUp')
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center my-6">
              <div className="flex-1 border-t border-gray-200"></div>
              <span className="px-4 text-gray-400 text-sm">{t('signup.or')}</span>
              <div className="flex-1 border-t border-gray-200"></div>
            </div>

            {/* Google Sign-Up */}
            <div className="mb-6">
              <GoogleSignInButton
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                disabled={isLoading || isGoogleLoading}
                text="signup_with"
              />
            </div>

            {/* Sign In Link */}
            <p className="text-center text-gray-600">
              {t('signup.alreadyHaveAccount')}{' '}
              <Link to={buildPath('/teacher/login')} className="text-indigo-600 font-semibold hover:underline">
                {t('signup.signIn')}
              </Link>
            </p>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 text-sm text-gray-500">
            <p className="mb-2">
              {t('login.parentPortalLink')}{' '}
              <Link to={buildPath("/onboarding")} className="text-indigo-600 hover:underline">
                {t('signup.signUpHere')}
              </Link>
            </p>
            <p>
              {t('signup.termsAgreement')}{' '}
              <Link to={buildPath("/terms")} className="text-indigo-600 hover:underline">{t('login.termsOfService')}</Link>,{' '}
              <Link to={buildPath("/privacy-policy")} className="text-indigo-600 hover:underline">{t('login.privacyPolicy')}</Link>, and{' '}
              <Link to={buildPath("/coppa")} className="text-indigo-600 hover:underline">{t('login.coppaCompliance')}</Link>.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default TeacherSignupPage;
