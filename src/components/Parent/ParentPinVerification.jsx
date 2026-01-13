import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMode } from '../../context/ModeContext';
import { useAuth } from '../../context/AuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import './ParentPinVerification.css';

const ParentPinVerification = () => {
  const { t } = useTranslation('parent');
  const navigate = useNavigate();
  const location = useLocation();
  const { switchToParentMode } = useMode();
  const { user, isAuthenticated } = useAuth();
  const { buildPath } = useLocalizedPath();

  // Registered users who completed onboarding have a PIN
  // Check user.hasPin if available, otherwise assume authenticated users have a PIN
  const hasParentPin = user?.hasPin ?? isAuthenticated;

  // Lockout state from API responses
  const [isLocked, setIsLocked] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [timeUntilUnlock, setTimeUntilUnlock] = useState(0);

  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    // Focus first input on mount
    inputRefs.current[0]?.focus();
  }, []);

  const handlePinChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    setError('');

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 4 digits entered
    if (index === 3 && value) {
      const fullPin = newPin.join('');
      handleVerify(fullPin);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pastedData.length === 4) {
      const newPin = pastedData.split('');
      setPin(newPin);
      handleVerify(pastedData);
    }
  };

  const handleVerify = async (pinToVerify) => {
    if (isLocked) {
      setError(t('pinVerification.tooManyAttempts', { minutes: timeUntilUnlock }));
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const result = await switchToParentMode(pinToVerify);

      if (result.success) {
        // Navigate to intended destination or default to dashboard
        const from = location.state?.from?.pathname || buildPath('/parent/dashboard');
        navigate(from);
      } else {
        // Update lockout state from response if available
        if (result.isLocked) {
          setIsLocked(true);
          setTimeUntilUnlock(result.timeUntilUnlock || 15);
          setError(t('pinVerification.tooManyAttempts', { minutes: result.timeUntilUnlock || 15 }));
        } else {
          // Update remaining attempts if provided
          if (result.remainingAttempts !== undefined) {
            setRemainingAttempts(result.remainingAttempts);
          }
          const attempts = result.remainingAttempts ?? remainingAttempts;
          setError(
            hasParentPin
              ? t('pinVerification.incorrectPin', { attempts, plural: attempts !== 1 ? 's' : '' })
              : t('pinVerification.pinFormat')
          );
        }
        setPin(['', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      setError(t('pinVerification.verifyFailed'));
      setPin(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCancel = () => {
    navigate(buildPath('/learn'));
  };

  return (
    <div className="pin-verification-screen">
      <div className="pin-verification-container">
        <div className="pin-header">
          <div className="parent-icon">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="32" cy="32" r="32" fill="#E3F2FD" />
              <circle cx="32" cy="24" r="10" fill="#2196F3" />
              <path d="M16 52C16 43.16 23.16 36 32 36C40.84 36 48 43.16 48 52" stroke="#2196F3" strokeWidth="4" fill="none" />
            </svg>
          </div>
          <h2>{hasParentPin ? t('pinVerification.enterPin') : t('pinVerification.setPin')}</h2>
          <p className="pin-description">
            {hasParentPin
              ? t('pinVerification.enterDescription')
              : t('pinVerification.setDescription')
            }
          </p>
        </div>

        {isLocked ? (
          <div className="lockout-message">
            <span className="lockout-icon">🔒</span>
            <p>{t('pinVerification.lockout.title')}</p>
            <p className="lockout-time">{t('pinVerification.lockout.message', { minutes: timeUntilUnlock })}</p>
          </div>
        ) : (
          <>
            <div className="pin-input-group" onPaste={handlePaste}>
              {pin.map((digit, index) => (
                <input
                  key={index}
                  ref={el => inputRefs.current[index] = el}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handlePinChange(index, e.target.value)}
                  onKeyDown={e => handleKeyDown(index, e)}
                  className={`pin-input ${error ? 'error' : ''}`}
                  disabled={isVerifying}
                  aria-label={`PIN digit ${index + 1}`}
                />
              ))}
            </div>

            {error && (
              <div className="pin-error">
                <span className="error-icon">!</span>
                {error}
              </div>
            )}

            {isVerifying && (
              <div className="pin-verifying">
                <span className="verifying-spinner" />
                {t('pinVerification.verifying')}
              </div>
            )}
          </>
        )}

        <div className="pin-actions">
          <button
            className="cancel-button"
            onClick={handleCancel}
            disabled={isVerifying}
          >
            <span className="back-icon rtl:rotate-180">←</span>
            {t('pinVerification.backToLearning')}
          </button>
        </div>

        {!hasParentPin && !isLocked && (
          <div className="pin-setup-notice">
            <div className="notice-icon">💡</div>
            <div className="notice-content">
              <p><strong>{t('pinVerification.setupNotice.title')}</strong></p>
              <p>{t('pinVerification.setupNotice.description')}</p>
            </div>
          </div>
        )}

        <div className="pin-security-notice">
          <span className="lock-icon">🔒</span>
          <span>{t('pinVerification.securityNotice')}</span>
        </div>
      </div>
    </div>
  );
};

export default ParentPinVerification;
