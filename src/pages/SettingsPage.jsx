import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { settingsAPI } from '../services/api/settingsAPI';
import { shareAPI } from '../services/api/shareAPI';
import { useAuth } from '../context/AuthContext';
import ResetKBQModal from '../components/Parent/ResetKBQModal';
import { VoiceSettings } from '../components/Voice';
import soundManager from '../utils/soundManager';
import './SettingsPage.css';

// Timezone options (common ones)
const TIMEZONES = [
  { value: 'Asia/Dubai', label: 'Dubai (GMT+4)' },
  { value: 'Asia/Riyadh', label: 'Riyadh (GMT+3)' },
  { value: 'Asia/Kolkata', label: 'India (GMT+5:30)' },
  { value: 'Europe/London', label: 'London (GMT+0)' },
  { value: 'America/New_York', label: 'New York (GMT-5)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (GMT-8)' },
  { value: 'Asia/Singapore', label: 'Singapore (GMT+8)' },
  { value: 'Australia/Sydney', label: 'Sydney (GMT+11)' },
];

// Country options
const COUNTRIES = [
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'IN', label: 'India' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
  { value: 'SG', label: 'Singapore' },
  { value: 'PK', label: 'Pakistan' },
  { value: 'EG', label: 'Egypt' },
  { value: 'JO', label: 'Jordan' },
];

const SettingsPage = () => {
  const { t } = useTranslation('parent');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState(null);
  const [children, setChildren] = useState([]);

  // Form states
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    country: '',
    timezone: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pinForm, setPinForm] = useState({
    childId: '',
    newPin: '',
  });

  // UI states
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [showKBQModal, setShowKBQModal] = useState(false);

  // Delete account states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Sharing states
  const [sharingPrefs, setSharingPrefs] = useState({
    enableSharing: true,
    childSettings: {},
    children: [],
  });
  const [referralCode, setReferralCode] = useState(null);
  const [referralStats, setReferralStats] = useState(null);
  const [isLoadingSharing, setIsLoadingSharing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Notification preferences state
  const [notificationPrefs, setNotificationPrefs] = useState({
    pushEnabled: true,
    emailEnabled: false,
    achievementAlerts: true,
    streakAlerts: true,
    lessonAlerts: true,
    weeklyDigest: true,
    quietHoursEnabled: false,
    quietHoursStart: null,
    quietHoursEnd: null,
  });
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

  // Sound effects state (initialized from localStorage)
  const [soundsEnabled, setSoundsEnabled] = useState(() => soundManager.initPreference());

  // Auth context for updating user data and logout
  let updateUser = null;
  let logout = null;
  try {
    const authContext = useAuth();
    updateUser = authContext?.updateUser;
    logout = authContext?.logout;
  } catch (e) {
    // AuthProvider not available
  }

  // Fetch settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [settingsResponse, childrenResponse] = await Promise.all([
          settingsAPI.getSettings(),
          settingsAPI.getChildrenPins(),
        ]);

        if (settingsResponse.success) {
          setSettings(settingsResponse.data);
          setProfileForm({
            firstName: settingsResponse.data.profile.firstName || '',
            lastName: settingsResponse.data.profile.lastName || '',
            phone: settingsResponse.data.profile.phone || '',
            country: settingsResponse.data.profile.country || 'AE',
            timezone: settingsResponse.data.profile.timezone || 'Asia/Dubai',
          });
        }

        if (childrenResponse.success) {
          setChildren(childrenResponse.data);
        }
      } catch (err) {
        console.error('Settings fetch error:', err);
        setError(err.message || 'Failed to load settings');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Handle profile form change
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle password form change
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Save profile
  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      setFormErrors({});

      const response = await settingsAPI.updateProfile(profileForm);
      if (response.success) {
        setSuccessMessage(t('settings.profile.success'));
        // Update settings state
        setSettings(prev => ({
          ...prev,
          profile: { ...prev.profile, ...response.data },
        }));
        // Update auth context if available
        if (updateUser) {
          updateUser(response.data);
        }
      }
    } catch (err) {
      setFormErrors({ profile: err.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  // Change password
  const handleChangePassword = async () => {
    // Validate
    const errors = {};
    if (!passwordForm.currentPassword) {
      errors.currentPassword = t('settings.security.changePassword.errors.currentRequired');
    }
    if (!passwordForm.newPassword) {
      errors.newPassword = t('settings.security.changePassword.errors.newRequired');
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = t('settings.security.changePassword.errors.minLength');
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = t('settings.security.changePassword.errors.mismatch');
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsSaving(true);
      setFormErrors({});

      const response = await settingsAPI.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );

      if (response.success) {
        setSuccessMessage(t('settings.security.changePassword.success'));
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      setFormErrors({ password: err.message || t('settings.security.changePassword.errors.failed') });
    } finally {
      setIsSaving(false);
    }
  };

  // Logout all devices
  const handleLogoutAll = async () => {
    if (!window.confirm(t('settings.security.session.confirm'))) {
      return;
    }

    try {
      setIsSaving(true);
      const response = await settingsAPI.logoutAll();
      if (response.success) {
        setSuccessMessage(t('settings.security.session.success'));
        // In production, would redirect to login
      }
    } catch (err) {
      setFormErrors({ logout: err.message || 'Failed to logout' });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset child PIN
  const handleResetPin = async () => {
    if (!pinForm.childId || !pinForm.newPin) {
      setFormErrors({ pin: t('settings.security.pinManagement.errors.selectChild') });
      return;
    }
    if (!/^\d{4}$/.test(pinForm.newPin)) {
      setFormErrors({ pin: t('settings.security.pinManagement.errors.pinFormat') });
      return;
    }

    try {
      setIsSaving(true);
      setFormErrors({});

      const response = await settingsAPI.resetChildPin(pinForm.childId, pinForm.newPin);
      if (response.success) {
        setSuccessMessage(t('settings.security.pinManagement.success'));
        setPinForm({ childId: '', newPin: '' });
        // Refresh children list
        const childrenResponse = await settingsAPI.getChildrenPins();
        if (childrenResponse.success) {
          setChildren(childrenResponse.data);
        }
      }
    } catch (err) {
      setFormErrors({ pin: err.message || 'Failed to reset PIN' });
    } finally {
      setIsSaving(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Fetch sharing preferences when tab changes to sharing
  useEffect(() => {
    if (activeTab === 'sharing') {
      fetchSharingData();
    }
  }, [activeTab]);

  // Fetch notification preferences when tab changes to notifications
  useEffect(() => {
    if (activeTab === 'notifications') {
      fetchNotificationPreferences();
    }
  }, [activeTab]);

  // Fetch notification preferences
  const fetchNotificationPreferences = async () => {
    setIsLoadingNotifications(true);
    try {
      const response = await settingsAPI.getNotificationPreferences();
      if (response.success && response.data) {
        setNotificationPrefs({
          pushEnabled: response.data.pushEnabled ?? true,
          emailEnabled: response.data.emailEnabled ?? false,
          achievementAlerts: response.data.achievementAlerts ?? true,
          streakAlerts: response.data.streakAlerts ?? true,
          lessonAlerts: response.data.lessonAlerts ?? true,
          weeklyDigest: response.data.weeklyDigest ?? true,
          quietHoursEnabled: response.data.quietHoursEnabled ?? false,
          quietHoursStart: response.data.quietHoursStart,
          quietHoursEnd: response.data.quietHoursEnd,
        });
      }
    } catch (err) {
      console.error('Error fetching notification preferences:', err);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  // Toggle a notification preference
  const handleToggleNotificationPref = async (key) => {
    try {
      setIsSaving(true);
      const newValue = !notificationPrefs[key];

      const response = await settingsAPI.updateNotificationPreferences({
        [key]: newValue,
      });

      if (response.success) {
        setNotificationPrefs(prev => ({ ...prev, [key]: newValue }));
        setSuccessMessage(t('settings.notifications.saved', 'Notification preferences saved'));
      }
    } catch (err) {
      setFormErrors({ notifications: err.message || t('settings.notifications.error', 'Failed to update preferences') });
    } finally {
      setIsSaving(false);
    }
  };

  // Update quiet hours
  const handleQuietHoursChange = async (field, value) => {
    try {
      setIsSaving(true);
      const numValue = value === '' ? null : parseInt(value, 10);

      const response = await settingsAPI.updateNotificationPreferences({
        [field]: numValue,
      });

      if (response.success) {
        setNotificationPrefs(prev => ({ ...prev, [field]: numValue }));
      }
    } catch (err) {
      setFormErrors({ notifications: err.message || t('settings.notifications.error', 'Failed to update preferences') });
    } finally {
      setIsSaving(false);
    }
  };

  // Fetch sharing preferences and referral data
  const fetchSharingData = async () => {
    setIsLoadingSharing(true);
    try {
      const [prefsResponse, codeResponse, statsResponse] = await Promise.all([
        settingsAPI.getSharingPreferences(),
        shareAPI.getReferralCode().catch(() => null),
        shareAPI.getReferralStats().catch(() => null),
      ]);

      if (prefsResponse.success) {
        setSharingPrefs(prefsResponse.data);
      }

      if (codeResponse?.data) {
        setReferralCode(codeResponse.data);
      }

      if (statsResponse?.data) {
        setReferralStats(statsResponse.data);
      }
    } catch (err) {
      console.error('Error fetching sharing data:', err);
    } finally {
      setIsLoadingSharing(false);
    }
  };

  // Toggle global sharing
  const handleToggleSharing = async () => {
    try {
      setIsSaving(true);
      const newValue = !sharingPrefs.enableSharing;
      const response = await settingsAPI.updateSharingPreferences({
        enableSharing: newValue,
      });

      if (response.success) {
        setSharingPrefs(prev => ({ ...prev, enableSharing: newValue }));
        setSuccessMessage(t('settings.sharing.preferences.success'));
      }
    } catch (err) {
      setFormErrors({ sharing: err.message || t('settings.sharing.preferences.error') });
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle per-child sharing setting
  const handleToggleChildSetting = async (childId, settingKey) => {
    try {
      setIsSaving(true);
      const currentSettings = sharingPrefs.childSettings[childId] || {};
      const newValue = !currentSettings[settingKey];

      const response = await settingsAPI.updateChildSharingSettings(childId, {
        [settingKey]: newValue,
      });

      if (response.success) {
        setSharingPrefs(prev => ({
          ...prev,
          childSettings: {
            ...prev.childSettings,
            [childId]: {
              ...prev.childSettings[childId],
              [settingKey]: newValue,
            },
          },
        }));
        setSuccessMessage(t('settings.sharing.childSettings.success'));
      }
    } catch (err) {
      setFormErrors({ sharing: err.message || t('settings.sharing.preferences.error') });
    } finally {
      setIsSaving(false);
    }
  };

  // Copy referral code
  const handleCopyReferralCode = async () => {
    if (!referralCode?.code) return;

    try {
      await navigator.clipboard.writeText(referralCode.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Copy referral link
  const handleCopyReferralLink = async () => {
    if (!referralCode?.code) return;

    try {
      const link = `https://orbitlearn.com/signup?ref=${referralCode.code}`;
      await navigator.clipboard.writeText(link);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Toggle sound effects
  const handleToggleSounds = () => {
    const newValue = !soundsEnabled;
    setSoundsEnabled(newValue);
    soundManager.setEnabled(newValue);
    // Play a sample sound if enabling to confirm it works
    if (newValue) {
      soundManager.handleInteraction();
      setTimeout(() => soundManager.playXP(), 100);
    }
  };

  // Delete account
  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setDeleteError(t('settings.account.delete.errors.passwordRequired'));
      return;
    }

    setDeleteLoading(true);
    setDeleteError(null);

    try {
      const response = await settingsAPI.deleteAccount(deletePassword);
      if (response.success) {
        // Logout and redirect to home
        if (logout) {
          await logout();
        }
        window.location.href = '/';
      }
    } catch (err) {
      setDeleteError(err.message || t('settings.account.delete.errors.failed'));
    } finally {
      setDeleteLoading(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="settings-page">
        <div className="page-loading">
          <div className="loading-spinner"></div>
          <p>{t('settings.loading')}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="settings-page">
        <div className="page-error">
          <p>{t('settings.error')}</p>
          <p className="error-message">{error}</p>
          <button onClick={() => window.location.reload()}>{t('dashboard.tryAgain')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      {/* Page header */}
      <div className="page-header">
        <h1>{t('settings.title')}</h1>
        <p>{t('settings.subtitle')}</p>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="success-toast">
          <span className="success-icon">✓</span>
          {successMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="settings-tabs">
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          {t('settings.tabs.profile')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          {t('settings.tabs.security')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'sharing' ? 'active' : ''}`}
          onClick={() => setActiveTab('sharing')}
        >
          {t('settings.tabs.sharing')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          {t('settings.tabs.notifications')}
        </button>
        <button
          className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`}
          onClick={() => setActiveTab('account')}
        >
          {t('settings.tabs.account', 'Account')}
        </button>
      </div>

      {/* Tab content */}
      <div className="settings-content">
        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="settings-section">
            <div className="section-card">
              <h2>{t('settings.profile.title')}</h2>
              <p className="section-desc">{t('settings.profile.subtitle')}</p>

              {formErrors.profile && (
                <div className="form-error-banner">{formErrors.profile}</div>
              )}

              <div className="form-grid">
                <div className="form-group">
                  <label>{t('settings.profile.email')}</label>
                  <input
                    type="email"
                    value={settings?.profile?.email || ''}
                    disabled
                    className="disabled"
                  />
                  <span className="field-hint">{t('settings.profile.emailHint')}</span>
                </div>

                <div className="form-group">
                  <label>{t('settings.profile.memberSince')}</label>
                  <input
                    type="text"
                    value={formatDate(settings?.profile?.memberSince)}
                    disabled
                    className="disabled"
                  />
                </div>

                <div className="form-group">
                  <label>{t('settings.profile.firstName')}</label>
                  <input
                    type="text"
                    name="firstName"
                    value={profileForm.firstName}
                    onChange={handleProfileChange}
                    placeholder={t('settings.profile.firstNamePlaceholder')}
                  />
                </div>

                <div className="form-group">
                  <label>{t('settings.profile.lastName')}</label>
                  <input
                    type="text"
                    name="lastName"
                    value={profileForm.lastName}
                    onChange={handleProfileChange}
                    placeholder={t('settings.profile.lastNamePlaceholder')}
                  />
                </div>

                <div className="form-group">
                  <label>{t('settings.profile.phone')}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                    placeholder={t('settings.profile.phonePlaceholder')}
                  />
                </div>

                <div className="form-group">
                  <label>{t('settings.profile.country')}</label>
                  <select
                    name="country"
                    value={profileForm.country}
                    onChange={handleProfileChange}
                  >
                    {COUNTRIES.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>{t('settings.profile.timezone')}</label>
                  <select
                    name="timezone"
                    value={profileForm.timezone}
                    onChange={handleProfileChange}
                  >
                    {TIMEZONES.map(tz => (
                      <option key={tz.value} value={tz.value}>{tz.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="section-actions">
                <button
                  className="btn-primary"
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                >
                  {isSaving ? t('settings.profile.saving') : t('settings.profile.saveChanges')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="settings-section">
            {/* Change Password */}
            <div className="section-card">
              <h2>{t('settings.security.changePassword.title')}</h2>
              <p className="section-desc">{t('settings.security.changePassword.subtitle')}</p>

              {formErrors.password && (
                <div className="form-error-banner">{formErrors.password}</div>
              )}

              <div className="form-stack">
                <div className="form-group">
                  <label>{t('settings.security.changePassword.currentPassword')}</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder={t('settings.security.changePassword.currentPasswordPlaceholder')}
                  />
                  {formErrors.currentPassword && (
                    <span className="field-error">{formErrors.currentPassword}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>{t('settings.security.changePassword.newPassword')}</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder={t('settings.security.changePassword.newPasswordPlaceholder')}
                  />
                  {formErrors.newPassword && (
                    <span className="field-error">{formErrors.newPassword}</span>
                  )}
                  <span className="field-hint">{t('settings.security.changePassword.minLength')}</span>
                </div>

                <div className="form-group">
                  <label>{t('settings.security.changePassword.confirmPassword')}</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder={t('settings.security.changePassword.confirmPasswordPlaceholder')}
                  />
                  {formErrors.confirmPassword && (
                    <span className="field-error">{formErrors.confirmPassword}</span>
                  )}
                </div>
              </div>

              <div className="section-actions">
                <button
                  className="btn-primary"
                  onClick={handleChangePassword}
                  disabled={isSaving}
                >
                  {isSaving ? t('settings.security.changePassword.changing') : t('settings.security.changePassword.submit')}
                </button>
              </div>
            </div>

            {/* Child PIN Management */}
            {children.length > 0 && (
              <div className="section-card">
                <h2>{t('settings.security.pinManagement.title')}</h2>
                <p className="section-desc">{t('settings.security.pinManagement.subtitle')}</p>

                {formErrors.pin && (
                  <div className="form-error-banner">{formErrors.pin}</div>
                )}

                <div className="pin-list">
                  {children.map(child => (
                    <div key={child.id} className="pin-item">
                      <span className="pin-child-name">{child.displayName}</span>
                      <span className="pin-current">{t('settings.security.pinManagement.currentPin', { pin: child.pin })}</span>
                    </div>
                  ))}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>{t('settings.security.pinManagement.selectChild')}</label>
                    <select
                      value={pinForm.childId}
                      onChange={(e) => setPinForm(prev => ({ ...prev, childId: e.target.value }))}
                    >
                      <option value="">{t('settings.security.pinManagement.chooseChild')}</option>
                      {children.map(child => (
                        <option key={child.id} value={child.id}>{child.displayName}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>{t('settings.security.pinManagement.newPin')}</label>
                    <input
                      type="text"
                      value={pinForm.newPin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPinForm(prev => ({ ...prev, newPin: val }));
                      }}
                      placeholder={t('settings.security.pinManagement.newPinPlaceholder')}
                      maxLength={4}
                    />
                  </div>
                </div>

                <div className="section-actions">
                  <button
                    className="btn-secondary"
                    onClick={handleResetPin}
                    disabled={isSaving || !pinForm.childId || !pinForm.newPin}
                  >
                    {t('settings.security.pinManagement.resetPin')}
                  </button>
                </div>
              </div>
            )}

            {/* Security Questions */}
            <div className="section-card">
              <h2>{t('settings.security.securityQuestions.title')}</h2>
              <p className="section-desc">{t('settings.security.securityQuestions.subtitle')}</p>

              <div className="security-questions-info">
                <div className="info-box">
                  <span className="info-icon">🔐</span>
                  <p>{t('settings.security.securityQuestions.info')}</p>
                </div>
              </div>

              <div className="section-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setShowKBQModal(true)}
                >
                  {t('settings.security.securityQuestions.reset')}
                </button>
              </div>
            </div>

            {/* Session Management */}
            <div className="section-card">
              <h2>{t('settings.security.session.title')}</h2>
              <p className="section-desc">{t('settings.security.session.subtitle')}</p>

              {formErrors.logout && (
                <div className="form-error-banner">{formErrors.logout}</div>
              )}

              <div className="session-info">
                <p>{t('settings.security.session.info')}</p>
              </div>

              <div className="section-actions">
                <button
                  className="btn-danger"
                  onClick={handleLogoutAll}
                  disabled={isSaving}
                >
                  {t('settings.security.session.logoutAll')}
                </button>
              </div>
            </div>

            {/* Voice Features */}
            {children.length > 0 && (
              <VoiceSettings
                children={children}
                onSuccess={(msg) => setSuccessMessage(msg)}
                onError={(msg) => setFormErrors(prev => ({ ...prev, voice: msg }))}
              />
            )}
          </div>
        )}

        {/* Sharing Tab */}
        {activeTab === 'sharing' && (
          <div className="settings-section">
            {/* Loading State */}
            {isLoadingSharing ? (
              <div className="section-card">
                <div className="loading-spinner" style={{ margin: '2rem auto' }}></div>
                <p style={{ textAlign: 'center', color: '#666' }}>{t('settings.loading')}</p>
              </div>
            ) : (
              <>
                {/* Referral Code */}
                <div className="section-card">
                  <h2>{t('settings.sharing.referral.title')}</h2>
                  <p className="section-desc">{t('settings.sharing.referral.subtitle')}</p>

                  {referralCode ? (
                    <div className="referral-code-display">
                      <div className="code-box">
                        <span className="code-text">{referralCode.code}</span>
                        <button
                          className="btn-copy"
                          onClick={handleCopyReferralCode}
                        >
                          {copiedCode ? t('settings.sharing.referral.copied') : t('settings.sharing.referral.copy')}
                        </button>
                      </div>

                      <div className="referral-link-box">
                        <span className="link-label">{t('settings.sharing.referral.referralLink')}</span>
                        <div className="link-row">
                          <span className="link-text">orbitlearn.com/signup?ref={referralCode.code}</span>
                          <button
                            className="btn-copy-small"
                            onClick={handleCopyReferralLink}
                          >
                            {t('settings.sharing.referral.copyLink')}
                          </button>
                        </div>
                      </div>

                      <div className="referral-reward-info">
                        <div className="reward-item">
                          <span className="reward-icon">🎁</span>
                          <div>
                            <strong>{t('settings.sharing.referral.youGet')}</strong> {t('settings.sharing.referral.youGetReward')}
                          </div>
                        </div>
                        <div className="reward-item">
                          <span className="reward-icon">💝</span>
                          <div>
                            <strong>{t('settings.sharing.referral.friendGets')}</strong> {t('settings.sharing.referral.friendGetsReward')}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="no-code-message">{t('settings.sharing.referral.noCode')}</p>
                  )}

                  {/* Referral Stats */}
                  {referralStats && (
                    <div className="referral-stats">
                      <div className="stat-item">
                        <span className="stat-value">{referralStats.totalReferrals || 0}</span>
                        <span className="stat-label">{t('settings.sharing.referral.stats.totalReferrals')}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-value">{referralStats.successfulReferrals || 0}</span>
                        <span className="stat-label">{t('settings.sharing.referral.stats.successful')}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-value">{referralStats.pendingRewards || 0}</span>
                        <span className="stat-label">{t('settings.sharing.referral.stats.pendingRewards')}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Global Sharing Toggle */}
                <div className="section-card">
                  <h2>{t('settings.sharing.preferences.title')}</h2>
                  <p className="section-desc">{t('settings.sharing.preferences.subtitle')}</p>

                  {formErrors.sharing && (
                    <div className="form-error-banner">{formErrors.sharing}</div>
                  )}

                  <div className="notification-list">
                    <div className="notification-item">
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.sharing.preferences.enableSharing')}</span>
                        <span className="notification-desc">{t('settings.sharing.preferences.enableSharingDesc')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={sharingPrefs.enableSharing}
                          onChange={handleToggleSharing}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Per-Child Settings */}
                {sharingPrefs.children && sharingPrefs.children.length > 0 && (
                  <div className="section-card">
                    <h2>{t('settings.sharing.childSettings.title')}</h2>
                    <p className="section-desc">{t('settings.sharing.childSettings.subtitle')}</p>

                    {sharingPrefs.children.map(child => (
                      <div key={child.id} className="child-sharing-card">
                        <div className="child-header">
                          {child.avatarUrl ? (
                            <img src={child.avatarUrl} alt="" className="child-avatar" />
                          ) : (
                            <div className="child-avatar-placeholder">
                              {child.displayName?.charAt(0) || '?'}
                            </div>
                          )}
                          <span className="child-name">{child.displayName}</span>
                        </div>

                        <div className="notification-list child-settings">
                          <div className="notification-item">
                            <div className="notification-info">
                              <span className="notification-title">{t('settings.sharing.childSettings.showName')}</span>
                              <span className="notification-desc">{t('settings.sharing.childSettings.showNameDesc')}</span>
                            </div>
                            <label className="toggle">
                              <input
                                type="checkbox"
                                checked={sharingPrefs.childSettings[child.id]?.showName ?? true}
                                onChange={() => handleToggleChildSetting(child.id, 'showName')}
                                disabled={isSaving || !sharingPrefs.enableSharing}
                              />
                              <span className="toggle-slider"></span>
                            </label>
                          </div>

                          <div className="notification-item">
                            <div className="notification-info">
                              <span className="notification-title">{t('settings.sharing.childSettings.showAvatar')}</span>
                              <span className="notification-desc">{t('settings.sharing.childSettings.showAvatarDesc')}</span>
                            </div>
                            <label className="toggle">
                              <input
                                type="checkbox"
                                checked={sharingPrefs.childSettings[child.id]?.showAvatar ?? true}
                                onChange={() => handleToggleChildSetting(child.id, 'showAvatar')}
                                disabled={isSaving || !sharingPrefs.enableSharing}
                              />
                              <span className="toggle-slider"></span>
                            </label>
                          </div>

                          <div className="notification-item">
                            <div className="notification-info">
                              <span className="notification-title">{t('settings.sharing.childSettings.sharePrompts')}</span>
                              <span className="notification-desc">{t('settings.sharing.childSettings.sharePromptsDesc')}</span>
                            </div>
                            <label className="toggle">
                              <input
                                type="checkbox"
                                checked={sharingPrefs.childSettings[child.id]?.enablePrompts ?? true}
                                onChange={() => handleToggleChildSetting(child.id, 'enablePrompts')}
                                disabled={isSaving || !sharingPrefs.enableSharing}
                              />
                              <span className="toggle-slider"></span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Privacy Note */}
                <div className="info-box" style={{ marginTop: '1rem' }}>
                  <span className="info-icon">🔒</span>
                  <p>{t('settings.sharing.privacy')}</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="settings-section">
            {/* Loading State */}
            {isLoadingNotifications ? (
              <div className="section-card">
                <div className="loading-spinner" style={{ margin: '2rem auto' }}></div>
                <p style={{ textAlign: 'center', color: '#666' }}>{t('settings.loading')}</p>
              </div>
            ) : (
              <>
                {/* Delivery Methods */}
                <div className="section-card notification-section">
                  <div className="notification-section-header">
                    <div className="notification-section-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                      <span>📬</span>
                    </div>
                    <div>
                      <h2>{t('settings.notifications.delivery.title', 'Notification Delivery')}</h2>
                      <p className="section-desc">{t('settings.notifications.delivery.subtitle', 'Choose how you want to receive notifications')}</p>
                    </div>
                  </div>

                  {formErrors.notifications && (
                    <div className="form-error-banner">{formErrors.notifications}</div>
                  )}

                  <div className="notification-list">
                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#e8f5e9', color: '#43a047' }}>
                        📱
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.delivery.push', 'Push Notifications')}</span>
                        <span className="notification-desc">{t('settings.notifications.delivery.pushDesc', 'Receive instant notifications on your device')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.pushEnabled}
                          onChange={() => handleToggleNotificationPref('pushEnabled')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>

                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#e3f2fd', color: '#1976d2' }}>
                        ✉️
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.delivery.email', 'Email Notifications')}</span>
                        <span className="notification-desc">{t('settings.notifications.delivery.emailDesc', 'Receive notifications via email')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.emailEnabled}
                          onChange={() => handleToggleNotificationPref('emailEnabled')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Alert Types */}
                <div className="section-card notification-section">
                  <div className="notification-section-header">
                    <div className="notification-section-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                      <span>🏆</span>
                    </div>
                    <div>
                      <h2>{t('settings.notifications.alerts.title', 'Achievement Alerts')}</h2>
                      <p className="section-desc">{t('settings.notifications.alerts.subtitle', 'Get notified when your child reaches milestones')}</p>
                    </div>
                  </div>

                  <div className="notification-list">
                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#fff3e0', color: '#fb8c00' }}>
                        🏅
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.alerts.achievements', 'Badges & Level Ups')}</span>
                        <span className="notification-desc">{t('settings.notifications.alerts.achievementsDesc', 'When your child earns a badge or levels up')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.achievementAlerts}
                          onChange={() => handleToggleNotificationPref('achievementAlerts')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>

                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#fce4ec', color: '#e91e63' }}>
                        🔥
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.alerts.streaks', 'Streak Milestones')}</span>
                        <span className="notification-desc">{t('settings.notifications.alerts.streaksDesc', 'When your child reaches streak milestones (3, 7, 14, 30 days)')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.streakAlerts}
                          onChange={() => handleToggleNotificationPref('streakAlerts')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>

                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#e8f5e9', color: '#43a047' }}>
                        📚
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.alerts.lessons', 'Lesson Completions')}</span>
                        <span className="notification-desc">{t('settings.notifications.alerts.lessonsDesc', 'When your child completes a lesson')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.lessonAlerts}
                          onChange={() => handleToggleNotificationPref('lessonAlerts')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>

                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#ede7f6', color: '#7c4dff' }}>
                        📊
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.weeklyDigest')}</span>
                        <span className="notification-desc">{t('settings.notifications.weeklyDigestDesc')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.weeklyDigest}
                          onChange={() => handleToggleNotificationPref('weeklyDigest')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Quiet Hours */}
                <div className="section-card notification-section">
                  <div className="notification-section-header">
                    <div className="notification-section-icon" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                      <span>🌙</span>
                    </div>
                    <div>
                      <h2>{t('settings.notifications.quietHours.title', 'Quiet Hours')}</h2>
                      <p className="section-desc">{t('settings.notifications.quietHours.subtitle', 'Pause notifications during specific hours')}</p>
                    </div>
                  </div>

                  <div className="notification-list">
                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#e1f5fe', color: '#0288d1' }}>
                        🔕
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.quietHours.enable', 'Enable Quiet Hours')}</span>
                        <span className="notification-desc">{t('settings.notifications.quietHours.enableDesc', 'No notifications during the specified time window')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={notificationPrefs.quietHoursEnabled}
                          onChange={() => handleToggleNotificationPref('quietHoursEnabled')}
                          disabled={isSaving}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>

                  {notificationPrefs.quietHoursEnabled && (
                    <div className="quiet-hours-picker">
                      <div className="quiet-hours-visual">
                        <div className="quiet-hours-time-block">
                          <span className="quiet-hours-label">{t('settings.notifications.quietHours.start', 'Start Time')}</span>
                          <select
                            value={notificationPrefs.quietHoursStart ?? ''}
                            onChange={(e) => handleQuietHoursChange('quietHoursStart', e.target.value)}
                            disabled={isSaving}
                            className="quiet-hours-select"
                          >
                            <option value="">{t('settings.notifications.quietHours.select', 'Select...')}</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i}>
                                {i === 0 ? '12:00 AM' : i < 12 ? `${i}:00 AM` : i === 12 ? '12:00 PM' : `${i - 12}:00 PM`}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="quiet-hours-arrow">→</div>
                        <div className="quiet-hours-time-block">
                          <span className="quiet-hours-label">{t('settings.notifications.quietHours.end', 'End Time')}</span>
                          <select
                            value={notificationPrefs.quietHoursEnd ?? ''}
                            onChange={(e) => handleQuietHoursChange('quietHoursEnd', e.target.value)}
                            disabled={isSaving}
                            className="quiet-hours-select"
                          >
                            <option value="">{t('settings.notifications.quietHours.select', 'Select...')}</option>
                            {Array.from({ length: 24 }, (_, i) => (
                              <option key={i} value={i}>
                                {i === 0 ? '12:00 AM' : i < 12 ? `${i}:00 AM` : i === 12 ? '12:00 PM' : `${i - 12}:00 PM`}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {notificationPrefs.quietHoursStart !== null && notificationPrefs.quietHoursEnd !== null && (
                        <div className="quiet-hours-summary">
                          <span>🌙</span>
                          <span>
                            {t('settings.notifications.quietHours.summary', 'Notifications paused from {{start}} to {{end}}', {
                              start: notificationPrefs.quietHoursStart === 0 ? '12:00 AM' : notificationPrefs.quietHoursStart < 12 ? `${notificationPrefs.quietHoursStart}:00 AM` : notificationPrefs.quietHoursStart === 12 ? '12:00 PM' : `${notificationPrefs.quietHoursStart - 12}:00 PM`,
                              end: notificationPrefs.quietHoursEnd === 0 ? '12:00 AM' : notificationPrefs.quietHoursEnd < 12 ? `${notificationPrefs.quietHoursEnd}:00 AM` : notificationPrefs.quietHoursEnd === 12 ? '12:00 PM' : `${notificationPrefs.quietHoursEnd - 12}:00 PM`
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Sound Effects */}
                <div className="section-card notification-section">
                  <div className="notification-section-header">
                    <div className="notification-section-icon" style={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
                      <span>🔊</span>
                    </div>
                    <div>
                      <h2>{t('settings.notifications.sounds.title', 'App Sounds')}</h2>
                      <p className="section-desc">{t('settings.notifications.sounds.subtitle', 'Sound effects in the app')}</p>
                    </div>
                  </div>

                  <div className="notification-list">
                    <div className="notification-item notification-item-enhanced">
                      <div className="notification-item-icon" style={{ background: '#fff8e1', color: '#ffa000' }}>
                        🎵
                      </div>
                      <div className="notification-info">
                        <span className="notification-title">{t('settings.notifications.soundEffects', 'Sound Effects')}</span>
                        <span className="notification-desc">{t('settings.notifications.soundEffectsDesc', 'Play sounds when your child earns XP, badges, or levels up')}</span>
                      </div>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={soundsEnabled}
                          onChange={handleToggleSounds}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="info-box">
                  <span className="info-icon">ℹ️</span>
                  <p>{t('settings.notifications.info')}</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="settings-section">
            {/* Delete Account */}
            <div className="section-card danger-zone">
              <h2 className="danger-title">
                <span className="danger-icon">⚠️</span>
                {t('settings.account.delete.title', 'Delete Account')}
              </h2>
              <p className="section-desc">
                {t('settings.account.delete.subtitle', 'Permanently delete your account and all associated data. This action cannot be undone.')}
              </p>

              {!showDeleteConfirm ? (
                <div className="section-actions">
                  <button
                    className="btn-danger"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    {t('settings.account.delete.button', 'Delete My Account')}
                  </button>
                </div>
              ) : (
                <div className="delete-confirm-box">
                  <p className="delete-warning">
                    {t('settings.account.delete.warning', 'This will permanently delete your account, all children profiles, lessons, and progress data. This cannot be undone.')}
                  </p>

                  <div className="form-group">
                    <label>{t('settings.account.delete.passwordLabel', 'Enter your password to confirm')}</label>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder={t('settings.account.delete.passwordPlaceholder', 'Your password')}
                    />
                  </div>

                  {deleteError && (
                    <div className="form-error-banner">{deleteError}</div>
                  )}

                  <div className="delete-actions">
                    <button
                      className="btn-danger"
                      onClick={handleDeleteAccount}
                      disabled={deleteLoading || !deletePassword}
                    >
                      {deleteLoading
                        ? t('settings.account.delete.deleting', 'Deleting...')
                        : t('settings.account.delete.confirmButton', 'Permanently Delete Account')}
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeletePassword('');
                        setDeleteError(null);
                      }}
                    >
                      {t('settings.account.delete.cancel', 'Cancel')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* KBQ Reset Modal */}
      {showKBQModal && (
        <ResetKBQModal
          onClose={() => setShowKBQModal(false)}
          onSuccess={() => {
            setSuccessMessage(t('settings.security.securityQuestions.success'));
          }}
        />
      )}
    </div>
  );
};

export default SettingsPage;
