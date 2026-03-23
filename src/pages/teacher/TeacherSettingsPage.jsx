import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentSettingsPanel from '../../components/teacher/agent/AgentSettingsPanel';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';
import {
  ArrowLeft,
  User,
  Lock,
  Bell,
  Shield,
  Trash2,
  Save,
  Loader2,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  Building2,
  GraduationCap,
  Globe,
  AlertTriangle,
  ChevronRight,
  Zap,
  Crown,
  Coffee,
  ExternalLink,
  Gift,
  Copy,
  Users,
  Clock,
  Bot,
} from 'lucide-react';

const SUBJECTS = [
  { value: '', label: 'Select your primary subject' },
  { value: 'MATH', label: 'Mathematics' },
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ENGLISH', label: 'English Language Arts' },
  { value: 'ARABIC', label: 'Arabic' },
  { value: 'ISLAMIC_STUDIES', label: 'Islamic Studies' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies' },
  { value: 'ART', label: 'Art' },
  { value: 'MUSIC', label: 'Music' },
  { value: 'OTHER', label: 'Other' },
];

const GRADE_RANGES = [
  { value: '', label: 'Select grade level range' },
  { value: 'ELEMENTARY', label: 'Elementary (K-5)' },
  { value: 'MIDDLE', label: 'Middle School (6-8)' },
  { value: 'HIGH', label: 'High School (9-12)' },
  { value: 'MIXED', label: 'Mixed Grades' },
];

const TeacherSettingsPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, updateProfile, signOut, refreshAuth, quota } = useTeacherAuth();

  // Active tab
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (!TEACHER_AGENT_ENABLED && activeTab === 'assistant') {
      setActiveTab('profile');
    }
  }, [activeTab]);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    schoolName: '',
    primarySubject: '',
    gradeRange: '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState(null);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  // Notification preferences (matches backend field names)
  const [notifications, setNotifications] = useState({
    notifyProductUpdates: true,
    notifyTipsAndTutorials: true,
    notifyUsageAlerts: true,
    notifyWeeklyDigest: false,
  });
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifSuccess, setNotifSuccess] = useState(false);

  // Delete account
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Referral state
  const [referralCode, setReferralCode] = useState(null);
  const [referralStats, setReferralStats] = useState(null);
  const [referralLoading, setReferralLoading] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);

  // Initialize form with teacher data
  useEffect(() => {
    if (teacher) {
      setProfileForm({
        firstName: teacher.firstName || '',
        lastName: teacher.lastName || '',
        schoolName: teacher.schoolName || '',
        primarySubject: teacher.primarySubject || '',
        gradeRange: teacher.gradeRange || '',
      });
      // Initialize notification preferences from teacher data
      setNotifications({
        notifyProductUpdates: teacher.notifyProductUpdates ?? true,
        notifyTipsAndTutorials: teacher.notifyTipsAndTutorials ?? true,
        notifyUsageAlerts: teacher.notifyUsageAlerts ?? true,
        notifyWeeklyDigest: teacher.notifyWeeklyDigest ?? false,
      });
    }
  }, [teacher]);

  // Load referral data when tab is active
  useEffect(() => {
    if (activeTab === 'referral' && !referralCode && !referralLoading) {
      loadReferralData();
    }
  }, [activeTab]);

  const loadReferralData = async () => {
    setReferralLoading(true);
    try {
      // Get or generate referral code
      const codeResult = await teacherAPI.getReferralCode();
      if (codeResult.success) {
        setReferralCode(codeResult.data?.code || codeResult.data?.referralCode);
      }

      // Get referral stats
      const statsResult = await teacherAPI.getReferralStats();
      if (statsResult.success) {
        setReferralStats(statsResult.data);
      }
    } catch (err) {
      console.error('Failed to load referral data:', err);
    } finally {
      setReferralLoading(false);
    }
  };

  const handleCopyReferralCode = async () => {
    if (!referralCode) return;
    try {
      await navigator.clipboard.writeText(referralCode);
      setReferralCopied(true);
      setTimeout(() => setReferralCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Handle profile update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(false);

    try {
      const result = await updateProfile(profileForm);
      if (result.success) {
        setProfileSuccess(true);
        setTimeout(() => setProfileSuccess(false), 3000);
      } else {
        throw new Error(result.error || 'Failed to update profile');
      }
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    // Validation
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordLoading(true);

    try {
      const result = await teacherAPI.changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      if (result.success) {
        setPasswordSuccess(true);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setPasswordSuccess(false), 3000);
      } else {
        throw new Error(result.error || 'Failed to change password');
      }
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  // Handle notification preferences
  const handleNotificationToggle = async (key) => {
    const newValue = !notifications[key];
    setNotifications(prev => ({ ...prev, [key]: newValue }));
    setNotifLoading(true);

    try {
      const result = await updateProfile({ [key]: newValue });
      if (result.success) {
        setNotifSuccess(true);
        setTimeout(() => setNotifSuccess(false), 2000);
      }
    } catch (err) {
      // Revert on error
      setNotifications(prev => ({ ...prev, [key]: !newValue }));
      console.error('Failed to update notification preference:', err);
    } finally {
      setNotifLoading(false);
    }
  };

  // Handle account deletion
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;

    setDeleteLoading(true);
    setDeleteError(null);

    try {
      const result = await teacherAPI.deleteAccount();
      if (result.success) {
        await signOut();
        navigate(buildPath('/teacher'));
      } else {
        throw new Error(result.error || 'Failed to delete account');
      }
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const getTierInfo = (tier) => {
    switch (tier?.toUpperCase()) {
      case 'PROFESSIONAL':
        return { icon: Crown, labelKey: 'PROFESSIONAL', color: 'text-teacher-gold', bg: 'bg-teacher-gold/10' };
      case 'BASIC':
        return { icon: Zap, labelKey: 'BASIC', color: 'text-teacher-sage', bg: 'bg-teacher-sage/10' };
      default:
        return { icon: Coffee, labelKey: 'FREE', color: 'text-teacher-inkLight', bg: 'bg-teacher-ink/5' };
    }
  };

  const tierInfo = getTierInfo(teacher?.subscriptionTier);
  const TierIcon = tierInfo.icon;
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';
  const planLabel = isDownloadPricing
    ? (teacher?.subscriptionTier === 'PROFESSIONAL'
      ? t('billing.teacherPro', 'Teacher Pro')
      : teacher?.subscriptionTier === 'BASIC'
        ? t('billing.teacher', 'Teacher')
        : t('settings.tiers.FREE', 'Free'))
    : t(`settings.tiers.${tierInfo.labelKey}`);

  const tabs = [
    { id: 'profile', labelKey: 'profile', icon: User },
    { id: 'referral', labelKey: 'referral', icon: Gift },
    ...(TEACHER_AGENT_ENABLED ? [{ id: 'assistant', labelKey: 'assistant', icon: Bot }] : []),
    { id: 'security', labelKey: 'security', icon: Lock },
    { id: 'notifications', labelKey: 'notifications', icon: Bell },
    { id: 'account', labelKey: 'account', icon: Shield },
  ];

  const headerActions = (
    <Link
      to={buildPath('/teacher/dashboard')}
      className="teacher-btn-secondary flex items-center gap-2"
    >
      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
      <span className="hidden sm:inline">{t('settings.backToDashboard')}</span>
    </Link>
  );

  return (
    <TeacherLayout
      title={t('settings.title')}
      subtitle={t('settings.subtitle')}
      headerActions={headerActions}
    >
      <div className="max-w-4xl mx-auto">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(({ id, labelKey, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'bg-teacher-chalk text-white shadow-teacher'
                  : 'bg-white text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper border border-teacher-ink/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t(`settings.tabs.${labelKey}`)}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Profile Info Card */}
              <div className="teacher-card p-6">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teacher-terracotta to-teacher-terracottaLight flex items-center justify-center text-white font-bold text-xl border-2 border-teacher-ink/10">
                    {teacher?.firstName?.[0]}{teacher?.lastName?.[0]}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-teacher-ink">
                      {teacher?.firstName} {teacher?.lastName}
                    </h2>
                    <p className="text-teacher-inkLight">{teacher?.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${tierInfo.bg} ${tierInfo.color}`}>
                        <TierIcon className="w-3.5 h-3.5" />
                        {planLabel} {t('settings.profile.plan')}
                      </span>
                      {teacher?.emailVerified && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-teacher-sage/10 text-teacher-sage">
                          <Check className="w-3 h-3" />
                          {t('settings.profile.verified')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                        {t('settings.profile.firstName')}
                      </label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                        {t('settings.profile.lastName')}
                      </label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                      <Building2 className="w-4 h-4 inline rtl:ml-1 ltr:mr-1" />
                      {t('settings.profile.school')}
                    </label>
                    <input
                      type="text"
                      value={profileForm.schoolName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, schoolName: e.target.value }))}
                      placeholder={t('settings.profile.schoolPlaceholder')}
                      className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                        <GraduationCap className="w-4 h-4 inline rtl:ml-1 ltr:mr-1" />
                        {t('settings.profile.primarySubject')}
                      </label>
                      <select
                        value={profileForm.primarySubject}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, primarySubject: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      >
                        <option value="">{t('settings.profile.subjects.select')}</option>
                        {SUBJECTS.filter(s => s.value).map(({ value }) => (
                          <option key={value} value={value}>{t(`settings.profile.subjects.${value}`)}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                        <Globe className="w-4 h-4 inline rtl:ml-1 ltr:mr-1" />
                        {t('settings.profile.gradeRange')}
                      </label>
                      <select
                        value={profileForm.gradeRange}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, gradeRange: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      >
                        <option value="">{t('settings.profile.gradeRanges.select')}</option>
                        {GRADE_RANGES.filter(g => g.value).map(({ value }) => (
                          <option key={value} value={value}>{t(`settings.profile.gradeRanges.${value}`)}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Email (Read-only) */}
                  <div>
                    <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                      <Mail className="w-4 h-4 inline rtl:ml-1 ltr:mr-1" />
                      {t('settings.profile.email')}
                    </label>
                    <input
                      type="email"
                      value={teacher?.email || ''}
                      disabled
                      className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-teacher-paper text-teacher-inkLight cursor-not-allowed"
                    />
                    <p className="text-xs text-teacher-inkLight mt-1">
                      {t('settings.profile.emailNote')}
                    </p>
                  </div>

                  {profileError && (
                    <div className="p-3 bg-teacher-coral/10 border border-teacher-coral/20 rounded-xl flex items-center gap-2 text-teacher-coral text-sm">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {profileError}
                    </div>
                  )}

                  {profileSuccess && (
                    <div className="p-3 bg-teacher-sage/10 border border-teacher-sage/20 rounded-xl flex items-center gap-2 text-teacher-sage text-sm">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      {t('settings.profile.profileUpdated')}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="w-full sm:w-auto px-6 py-2.5 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                  >
                    {profileLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t('settings.profile.saving')}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {t('settings.profile.saveChanges')}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* Referral Tab */}
          {activeTab === 'referral' && (
            <motion.div
              key="referral"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Referral Code Card */}
              <div className="teacher-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-gold to-teacher-terracotta flex items-center justify-center">
                    <Gift className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-teacher-ink">{t('settings.referral.title')}</h3>
                    <p className="text-sm text-teacher-inkLight">{t('settings.referral.subtitle')}</p>
                  </div>
                </div>

                {referralLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-teacher-gold animate-spin" />
                  </div>
                ) : referralCode ? (
                  <div className="bg-gradient-to-r from-teacher-gold/10 to-teacher-terracotta/10 rounded-xl p-4 border border-teacher-gold/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-teacher-inkLight mb-1">{t('settings.referral.uniqueCode')}</p>
                        <p className="text-2xl font-bold text-teacher-ink tracking-wider">{referralCode}</p>
                      </div>
                      <button
                        onClick={handleCopyReferralCode}
                        className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-2 transition-all ${
                          referralCopied
                            ? 'bg-teacher-sage text-white'
                            : 'bg-white border border-teacher-ink/10 text-teacher-ink hover:bg-teacher-paper'
                        }`}
                      >
                        {referralCopied ? (
                          <>
                            <Check className="w-4 h-4" />
                            {t('settings.referral.copied')}
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            {t('settings.referral.copy')}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-teacher-inkLight">
                    <p>{t('settings.referral.unableToLoad')}</p>
                  </div>
                )}
              </div>

              {/* Referral Stats */}
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-4">{t('settings.referral.stats.title')}</h3>

                {referralLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-teacher-gold animate-spin" />
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-teacher-paper rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-teacher-chalk/10 flex items-center justify-center mx-auto mb-2">
                        <Users className="w-5 h-5 text-teacher-chalk" />
                      </div>
                      <p className="text-2xl font-bold text-teacher-ink">
                        {referralStats?.totalReferrals || 0}
                      </p>
                      <p className="text-xs text-teacher-inkLight">{t('settings.referral.stats.totalReferrals')}</p>
                    </div>
                    <div className="text-center p-4 bg-teacher-paper rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-teacher-sage/10 flex items-center justify-center mx-auto mb-2">
                        <Check className="w-5 h-5 text-teacher-sage" />
                      </div>
                      <p className="text-2xl font-bold text-teacher-ink">
                        {referralStats?.successfulReferrals || 0}
                      </p>
                      <p className="text-xs text-teacher-inkLight">{t('settings.referral.stats.successful')}</p>
                    </div>
                    <div className="text-center p-4 bg-teacher-paper rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-teacher-gold/10 flex items-center justify-center mx-auto mb-2">
                        <Clock className="w-5 h-5 text-teacher-gold" />
                      </div>
                      <p className="text-2xl font-bold text-teacher-ink">
                        {referralStats?.pendingRewards || 0}
                      </p>
                      <p className="text-xs text-teacher-inkLight">{t('settings.referral.stats.pendingRewards')}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* How It Works */}
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-4">{t('settings.referral.howItWorks.title')}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-teacher-chalk">
                      1
                    </div>
                    <div>
                      <p className="font-medium text-teacher-ink">{t('settings.referral.howItWorks.step1Title')}</p>
                      <p className="text-sm text-teacher-inkLight">{t('settings.referral.howItWorks.step1Desc')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-teacher-chalk">
                      2
                    </div>
                    <div>
                      <p className="font-medium text-teacher-ink">{t('settings.referral.howItWorks.step2Title')}</p>
                      <p className="text-sm text-teacher-inkLight">{t('settings.referral.howItWorks.step2Desc')}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-teacher-chalk">
                      3
                    </div>
                    <div>
                      <p className="font-medium text-teacher-ink">{t('settings.referral.howItWorks.step3Title')}</p>
                      <p className="text-sm text-teacher-inkLight">{t('settings.referral.howItWorks.step3Desc')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* AI Assistant Tab */}
          {TEACHER_AGENT_ENABLED && activeTab === 'assistant' && (
            <motion.div
              key="assistant"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <AgentSettingsPanel />
            </motion.div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-1">{t('settings.security.changePassword')}</h3>
                <p className="text-sm text-teacher-inkLight mb-6">
                  {t('settings.security.changePasswordDesc')}
                </p>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                      {t('settings.security.currentPassword')}
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        className="w-full px-4 py-2.5 pr-10 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-teacher-inkLight hover:text-teacher-ink"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                      {t('settings.security.newPassword')}
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="w-full px-4 py-2.5 pr-10 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-teacher-inkLight hover:text-teacher-ink"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-teacher-inkLight mt-1">
                      {t('settings.security.minCharacters')}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                      {t('settings.security.confirmNewPassword')}
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                    />
                  </div>

                  {passwordError && (
                    <div className="p-3 bg-teacher-coral/10 border border-teacher-coral/20 rounded-xl flex items-center gap-2 text-teacher-coral text-sm">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {passwordError}
                    </div>
                  )}

                  {passwordSuccess && (
                    <div className="p-3 bg-teacher-sage/10 border border-teacher-sage/20 rounded-xl flex items-center gap-2 text-teacher-sage text-sm">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      {t('settings.security.passwordChanged')}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={passwordLoading || !passwordForm.currentPassword || !passwordForm.newPassword}
                    className="px-6 py-2.5 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                  >
                    {passwordLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t('settings.security.updating')}
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        {t('settings.security.updatePassword')}
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Two-Factor Authentication (Coming Soon) */}
              <div className="teacher-card p-6 opacity-60">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-teacher-ink mb-1">{t('settings.security.twoFactor')}</h3>
                    <p className="text-sm text-teacher-inkLight">
                      {t('settings.security.twoFactorDesc')}
                    </p>
                  </div>
                  <span className="px-3 py-1 text-xs font-bold uppercase rounded-full bg-teacher-gold/10 text-teacher-gold">
                    {t('settings.security.comingSoon')}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-1">{t('settings.notifications.title')}</h3>
                <p className="text-sm text-teacher-inkLight mb-6">
                  {t('settings.notifications.subtitle')}
                </p>

                <div className="space-y-4">
                  {[
                    {
                      key: 'notifyProductUpdates',
                      titleKey: 'productUpdates',
                    },
                    {
                      key: 'notifyTipsAndTutorials',
                      titleKey: 'tipsAndTutorials',
                    },
                    {
                      key: 'notifyUsageAlerts',
                      titleKey: 'usageAlerts',
                    },
                    {
                      key: 'notifyWeeklyDigest',
                      titleKey: 'weeklyDigest',
                    },
                  ].map(({ key, titleKey }) => (
                    <label
                      key={key}
                      className="flex items-center justify-between p-4 border border-teacher-ink/10 rounded-xl hover:bg-teacher-paper/50 cursor-pointer transition-colors"
                    >
                      <div>
                        <p className="font-medium text-teacher-ink">{t(`settings.notifications.options.${titleKey}.title`)}</p>
                        <p className="text-sm text-teacher-inkLight">{t(`settings.notifications.options.${titleKey}.description`)}</p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={notifications[key]}
                          onChange={() => handleNotificationToggle(key)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-teacher-ink/10 rounded-full peer peer-checked:bg-teacher-chalk transition-colors"></div>
                        <div className="absolute left-1 rtl:left-auto rtl:right-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5"></div>
                      </div>
                    </label>
                  ))}
                </div>

                {notifSuccess && (
                  <div className="mt-4 p-3 bg-teacher-sage/10 border border-teacher-sage/20 rounded-xl flex items-center gap-2 text-teacher-sage text-sm">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    {t('settings.notifications.preferencesSaved')}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <motion.div
              key="account"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Subscription Info */}
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-1">{t('settings.account.subscription.title')}</h3>
                <p className="text-sm text-teacher-inkLight mb-4">
                  {t('settings.account.subscription.subtitle')}
                </p>

                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-teacher-chalk/5 to-teacher-gold/5 rounded-xl border border-teacher-ink/5">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl ${tierInfo.bg} flex items-center justify-center`}>
                      <TierIcon className={`w-6 h-6 ${tierInfo.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-teacher-ink">{planLabel} {t('settings.profile.plan')}</p>
                      <p className="text-sm text-teacher-inkLight">
                        {isDownloadPricing
                          ? (teacher?.subscriptionTier === 'FREE'
                            ? t('settings.account.subscription.downloads.free', 'Free to create • 3 free downloads/month')
                            : teacher?.subscriptionTier === 'PROFESSIONAL'
                              ? t('settings.account.subscription.downloads.pro', 'Unlimited downloads + Pro features')
                              : t('settings.account.subscription.downloads.unlimited', 'Unlimited downloads included'))
                          : (teacher?.subscriptionTier === 'FREE'
                            ? t('settings.account.subscription.credits.free')
                            : teacher?.subscriptionTier === 'BASIC'
                              ? t('settings.account.subscription.credits.basic')
                              : t('settings.account.subscription.credits.professional'))}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={buildPath('/teacher/billing')}
                    className="px-4 py-2 bg-white border border-teacher-ink/10 rounded-xl text-sm font-medium text-teacher-ink hover:bg-teacher-paper flex items-center gap-2 transition-colors"
                  >
                    {teacher?.subscriptionTier === 'FREE' ? t('settings.account.subscription.upgrade') : t('settings.account.subscription.manage')}
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>

              {/* Export Data */}
              <div className="teacher-card p-6">
                <h3 className="text-lg font-semibold text-teacher-ink mb-1">{t('settings.account.export.title')}</h3>
                <p className="text-sm text-teacher-inkLight mb-4">
                  {t('settings.account.export.description')}
                </p>

                <button
                  className="px-4 py-2 border border-teacher-ink/10 rounded-xl text-sm font-medium text-teacher-ink hover:bg-teacher-paper flex items-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  {t('settings.account.export.request')}
                </button>
              </div>

              {/* Danger Zone */}
              <div className="teacher-card p-6 border-teacher-coral/20">
                <h3 className="text-lg font-semibold text-teacher-coral mb-1 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  {t('settings.account.dangerZone.title')}
                </h3>
                <p className="text-sm text-teacher-inkLight mb-4">
                  {t('settings.account.dangerZone.description')}
                </p>

                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 border border-teacher-coral text-teacher-coral rounded-xl text-sm font-medium hover:bg-teacher-coral/5 flex items-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    {t('settings.account.dangerZone.deleteAccount')}
                  </button>
                ) : (
                  <div className="p-4 bg-teacher-coral/5 border border-teacher-coral/20 rounded-xl">
                    <p className="text-sm text-teacher-ink mb-3">
                      {t('settings.account.dangerZone.confirmDelete')}
                    </p>
                    <p className="text-sm text-teacher-inkLight mb-3">
                      {t('settings.account.dangerZone.typeDelete')}
                    </p>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Type DELETE"
                      className="w-full px-4 py-2.5 border border-teacher-coral/30 rounded-xl text-sm mb-3 focus:outline-none focus:border-teacher-coral focus:ring-2 focus:ring-teacher-coral/10"
                    />

                    {deleteError && (
                      <div className="mb-3 p-3 bg-teacher-coral/10 border border-teacher-coral/20 rounded-xl flex items-center gap-2 text-teacher-coral text-sm">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {deleteError}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        onClick={handleDeleteAccount}
                        disabled={deleteConfirmText !== 'DELETE' || deleteLoading}
                        className="px-4 py-2 bg-teacher-coral text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                      >
                        {deleteLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {t('settings.account.dangerZone.deleting')}
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4" />
                            {t('settings.account.dangerZone.permanentlyDelete')}
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setShowDeleteConfirm(false);
                          setDeleteConfirmText('');
                          setDeleteError(null);
                        }}
                        className="px-4 py-2 border border-teacher-ink/10 rounded-xl text-sm font-medium text-teacher-ink hover:bg-teacher-paper transition-colors"
                      >
                        {t('settings.account.dangerZone.cancel')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TeacherLayout>
  );
};

export default TeacherSettingsPage;
