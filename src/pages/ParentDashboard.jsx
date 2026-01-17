import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocalizedPath } from '../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  Plus,
  BookOpen,
  CheckCircle,
  Flame,
  TrendingUp,
  Shield,
  BarChart3,
  Settings,
  MessageCircle,
  ChevronRight,
  Sparkles,
  Star,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parentDashboardAPI } from '../services/api/parentDashboardAPI';
import { subscriptionAPI } from '../services/api/subscriptionAPI';
import UsageWarningBanner from '../components/Parent/UsageWarningBanner';

// Avatar mapping - matches CreateProfileStep
const AVATARS = {
  avatar_1: { name: 'Cool Cat', emoji: '🐱' },
  avatar_2: { name: 'Happy Dog', emoji: '🐶' },
  avatar_3: { name: 'Smart Owl', emoji: '🦉' },
  avatar_4: { name: 'Brave Lion', emoji: '🦁' },
  avatar_5: { name: 'Friendly Panda', emoji: '🐼' },
  avatar_6: { name: 'Curious Bunny', emoji: '🐰' },
  avatar_7: { name: 'Playful Penguin', emoji: '🐧' },
  avatar_8: { name: 'Mighty Elephant', emoji: '🐘' },
};

// Get avatar emoji from avatarId/avatarUrl
function getAvatarEmoji(avatarId) {
  if (avatarId && AVATARS[avatarId]) {
    return AVATARS[avatarId].emoji;
  }
  return '🧒'; // Default fallback
}

// Stat card colors matching brand (labels will be translated)
const statConfigBase = [
  { icon: BookOpen, labelKey: 'totalLessons', color: 'nanobanana-blue', bgColor: 'bg-blue-50' },
  { icon: CheckCircle, labelKey: 'completedToday', color: 'nanobanana-green', bgColor: 'bg-green-50' },
  { icon: Flame, labelKey: 'dayStreak', color: 'nanobanana-yellow', bgColor: 'bg-yellow-50' },
  { icon: TrendingUp, labelKey: 'weeklyGoal', color: 'nanobanana-blue', bgColor: 'bg-purple-50', suffix: '%' },
];

const ParentDashboard = () => {
  const { t } = useTranslation('parent');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [usageData, setUsageData] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Try to get auth context
  let currentUser = null;
  try {
    const authContext = useAuth();
    currentUser = authContext?.user;
  } catch (e) {
    // AuthProvider not available
  }

  // Fetch dashboard data and usage info
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [dashboardRes, subscriptionRes] = await Promise.all([
          parentDashboardAPI.getDashboard(),
          subscriptionAPI.getSubscription().catch(() => null),
        ]);

        if (dashboardRes.success) {
          setDashboardData(dashboardRes.data);
        } else {
          setError('Failed to load dashboard data');
        }

        if (subscriptionRes?.success && subscriptionRes.data?.usage) {
          setUsageData(subscriptionRes.data.usage);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-gray-200 border-t-nanobanana-blue rounded-full"
          />
          <p className="text-gray-600 font-medium">{t('dashboard.loading')}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-3xl">😕</span>
          </div>
          <p className="text-gray-900 font-bold text-lg">{t('dashboard.error')}</p>
          <p className="text-red-600 text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-6 py-3 bg-nanobanana-blue text-white font-bold rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            {t('dashboard.tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  // Extract data from API response
  const stats = dashboardData?.stats || {
    totalLessons: 0,
    completedToday: 0,
    streakDays: 0,
    weeklyProgress: 0,
  };

  const childrenData = dashboardData?.children || [];
  const recentActivity = dashboardData?.recentActivity || [];
  const hasChildren = childrenData.length > 0;

  const statValues = [
    stats.totalLessons,
    stats.completedToday,
    stats.streakDays,
    stats.weeklyProgress,
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
      {/* Welcome Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-black font-comic text-gray-900">
            {currentUser?.firstName
              ? t('dashboard.welcome', { name: currentUser.firstName })
              : t('dashboard.welcomeGeneric')}
            <motion.span
              animate={{ rotate: [0, 14, -8, 14, 0] }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="inline-block ltr:ml-2 rtl:mr-2"
            >
              👋
            </motion.span>
          </h1>
          <p className="text-gray-600 mt-1">
            {hasChildren
              ? t('dashboard.subtitle')
              : t('dashboard.subtitleNoChildren')}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate(buildPath('/parent/children'))}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-nanobanana-blue text-white font-bold rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
        >
          <Plus className="w-5 h-5" />
          {t('children.addChild')}
        </motion.button>
      </motion.section>

      {/* Usage warning banner */}
      {!bannerDismissed && usageData && (
        <UsageWarningBanner
          usage={usageData}
          onDismiss={() => setBannerDismissed(true)}
        />
      )}

      {/* Stats Grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8"
      >
        {statConfigBase.map((stat, index) => (
          <motion.div
            key={stat.labelKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            whileHover={{ y: -4 }}
            className="bg-white p-3 sm:p-4 md:p-5 rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 shrink-0 ${stat.bgColor} rounded-xl border-2 border-black flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 sm:w-6 sm:h-6 text-${stat.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-black text-gray-900">
                  {statValues[index]}{stat.suffix || ''}
                </p>
                <p className="text-[10px] sm:text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
                  {t(`dashboard.stats.${stat.labelKey}`)}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.section>

      {/* Children Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black font-comic text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-nanobanana-yellow" />
            {t('dashboard.yourChildren')}
          </h2>
          <button
            onClick={() => navigate(buildPath('/parent/children'))}
            className="text-sm font-bold text-nanobanana-blue hover:text-blue-700 flex items-center gap-1 transition-colors"
          >
            {t('dashboard.viewAll')}
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        {hasChildren ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {childrenData.map((child, index) => (
              <motion.div
                key={child.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + index * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all overflow-hidden"
              >
                {/* Card header with gradient */}
                <div className="bg-gradient-to-r from-nanobanana-yellow/30 to-nanobanana-blue/20 p-3 sm:p-4 border-b-3 border-black">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 bg-white rounded-full border-3 border-black flex items-center justify-center text-2xl sm:text-3xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {getAvatarEmoji(child.avatarUrl)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base sm:text-lg text-gray-900 truncate">{child.displayName}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{t('dashboard.yearsOld', { age: child.age })}</p>
                    </div>
                    <span className={`shrink-0 text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border-2 border-black ${
                      child.wasActiveToday
                        ? 'bg-nanobanana-green text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {child.lastActive}
                    </span>
                  </div>
                </div>

                {/* Stats row */}
                <div className="p-3 sm:p-4">
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-blue-50 rounded-xl p-2 sm:p-3 text-center border-2 border-blue-200">
                      <p className="text-lg sm:text-xl font-black text-nanobanana-blue">{child.lessonsCompleted}</p>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600">{t('dashboard.lessons')}</p>
                    </div>
                    <div className="bg-orange-50 rounded-xl p-2 sm:p-3 text-center border-2 border-orange-200">
                      <p className="text-lg sm:text-xl font-black text-orange-500">{child.currentStreak}</p>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600">{t('dashboard.streak')}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-xl p-2 sm:p-3 text-center border-2 border-yellow-200">
                      <p className="text-lg sm:text-xl font-black text-nanobanana-yellow">{child.level}</p>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600">{t('dashboard.level')}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/parent/children/${child.id}`)}
                    className="w-full py-3 bg-nanobanana-yellow text-black font-bold rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-2"
                  >
                    {t('dashboard.viewDetails')}
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-nanobanana-yellow/20 to-nanobanana-blue/10 rounded-2xl border-3 border-black p-8 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="w-20 h-20 bg-white rounded-full border-3 border-black flex items-center justify-center text-4xl mx-auto mb-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              🎒
            </div>
            <p className="text-gray-700 font-medium mb-4">{t('dashboard.noChildren')}</p>
            <button
              onClick={() => navigate(buildPath('/parent/children'))}
              className="inline-flex items-center gap-2 px-6 py-3 bg-nanobanana-blue text-white font-bold rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
            >
              <Plus className="w-5 h-5" />
              {t('dashboard.addFirstChild')}
            </button>
          </motion.div>
        )}
      </motion.section>

      {/* Recent Activity Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black font-comic text-gray-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-nanobanana-green" />
            {t('dashboard.recentActivity')}
          </h2>
          <button
            onClick={() => navigate(buildPath('/parent/reports'))}
            className="text-sm font-bold text-nanobanana-blue hover:text-blue-700 flex items-center gap-1 transition-colors"
          >
            {t('dashboard.viewReports')}
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        {recentActivity.length > 0 ? (
          <div className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            {recentActivity.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + index * 0.05 }}
                className={`flex items-center gap-2 sm:gap-4 p-3 sm:p-4 ${
                  index !== recentActivity.length - 1 ? 'border-b-2 border-gray-100' : ''
                } hover:bg-gray-50 transition-colors`}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 bg-gradient-to-br from-nanobanana-yellow/30 to-nanobanana-blue/20 rounded-xl border-2 border-black flex items-center justify-center text-lg sm:text-xl">
                  {activity.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-xs sm:text-sm">{activity.child}</p>
                  <p className="text-gray-600 text-xs sm:text-sm truncate">{activity.action}</p>
                </div>
                <span className="text-[10px] sm:text-xs font-medium text-gray-400 whitespace-nowrap shrink-0">
                  {activity.time}
                </span>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-3 border-black p-8 text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
              📝
            </div>
            <p className="text-gray-600">{t('dashboard.noActivity')}</p>
          </div>
        )}
      </motion.section>

      {/* Quick Actions Grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-xl font-black font-comic text-gray-900 mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-purple-500" />
          {t('dashboard.quickActions')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { icon: Shield, labelKey: 'safetySettings', path: '/parent/safety', color: 'bg-green-50', borderColor: 'border-green-200', iconColor: 'text-nanobanana-green' },
            { icon: BarChart3, labelKey: 'progressReports', path: '/parent/reports', color: 'bg-blue-50', borderColor: 'border-blue-200', iconColor: 'text-nanobanana-blue' },
            { icon: Settings, labelKey: 'accountSettings', path: '/parent/settings', color: 'bg-purple-50', borderColor: 'border-purple-200', iconColor: 'text-purple-500' },
            { icon: MessageCircle, labelKey: 'getSupport', path: '/parent/support', color: 'bg-yellow-50', borderColor: 'border-yellow-200', iconColor: 'text-nanobanana-yellow' },
          ].map((action, index) => (
            <motion.button
              key={action.labelKey}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 + index * 0.05 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(action.path)}
              className={`${action.color} p-3 sm:p-5 rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all flex flex-col items-center gap-2 sm:gap-3`}
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-xl ${action.borderColor} border-2 flex items-center justify-center`}>
                <action.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${action.iconColor}`} />
              </div>
              <span className="text-xs sm:text-sm font-bold text-gray-800 text-center leading-tight">
                {t(`dashboard.actions.${action.labelKey}`)}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.section>
    </div>
  );
};

export default ParentDashboard;
