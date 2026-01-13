/**
 * Activity Dropdown Component
 * Shows recent teacher activities in a notification-style dropdown
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  BookOpen,
  FileQuestion,
  Layers,
  Mic,
  ClipboardList,
  Target,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { teacherAPI } from '../../services/api/teacherAPI';
import { formatTimeAgo } from '../../utils/formatTimeAgo';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const LAST_SEEN_KEY = 'teacher_activity_last_seen';

// Map activity types to icons
const getActivityIcon = (type, metadata) => {
  const iconMap = {
    CONTENT_CREATED: {
      LESSON: BookOpen,
      QUIZ: FileQuestion,
      FLASHCARD_DECK: Layers,
      STUDY_GUIDE: FileText,
      default: BookOpen,
    },
    AUDIO_READY: Mic,
    AUDIO_PUBLISHED: Mic,
    SUB_PLAN_CREATED: ClipboardList,
    IEP_GOALS_CREATED: Target,
    LOW_CREDITS: AlertTriangle,
  };

  const iconConfig = iconMap[type];
  if (!iconConfig) return BookOpen;

  if (typeof iconConfig === 'object') {
    return iconConfig[metadata?.contentType] || iconConfig.default || BookOpen;
  }
  return iconConfig;
};

// Get icon background color based on activity type
const getIconStyle = (type) => {
  const styles = {
    CONTENT_CREATED: 'bg-teacher-chalk/10 text-teacher-chalk',
    AUDIO_READY: 'bg-teacher-plum/10 text-teacher-plum',
    AUDIO_PUBLISHED: 'bg-teacher-sage/10 text-teacher-sage',
    SUB_PLAN_CREATED: 'bg-teacher-gold/10 text-teacher-gold',
    IEP_GOALS_CREATED: 'bg-blue-50 text-blue-600',
    LOW_CREDITS: 'bg-amber-50 text-amber-600',
  };
  return styles[type] || 'bg-teacher-ink/5 text-teacher-ink';
};

export default function ActivityDropdown() {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const menuRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [hasNew, setHasNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch activities when dropdown opens
  useEffect(() => {
    if (isOpen) {
      fetchActivities();
    }
  }, [isOpen]);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mark as seen when dropdown closes
  useEffect(() => {
    if (!isOpen && activities.length > 0 && hasNew) {
      try {
        localStorage.setItem(LAST_SEEN_KEY, new Date().toISOString());
      } catch (e) {
        // localStorage may not be available
      }
      setHasNew(false);
    }
  }, [isOpen, activities.length, hasNew]);

  // Check for new activities on mount
  useEffect(() => {
    checkForNewActivities();
  }, []);

  const checkForNewActivities = async () => {
    try {
      const response = await teacherAPI.getActivities(1);
      if (response.success && response.data?.newestTimestamp) {
        const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
        if (!lastSeen || new Date(response.data.newestTimestamp) > new Date(lastSeen)) {
          setHasNew(true);
        }
      }
    } catch (err) {
      // Silently fail - this is just a background check
    }
  };

  const fetchActivities = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherAPI.getActivities(10);
      if (response.success) {
        setActivities(response.data.activities || []);

        // Check if there are new activities
        const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
        if (response.data.newestTimestamp) {
          const newest = new Date(response.data.newestTimestamp);
          const hasNewItems = !lastSeen || newest > new Date(lastSeen);
          setHasNew(hasNewItems);
        }
      }
    } catch (err) {
      setError('Failed to load activities');
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleActivityClick = (activity) => {
    setIsOpen(false);
    navigate(buildPath(activity.actionUrl));
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 sm:p-2.5 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-white transition-all"
        aria-label={t('header.notifications', 'Notifications')}
      >
        <Bell className="w-5 h-5" />
        {/* Notification dot - only show when there are new activities */}
        {hasNew && (
          <span className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 w-2 h-2 bg-teacher-terracotta rounded-full animate-pulse" />
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 max-h-[400px] overflow-hidden bg-white rounded-2xl shadow-xl border border-teacher-ink/5 z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-teacher-ink/5">
            <span className="font-medium text-teacher-ink">
              {t('header.recentActivity', 'Recent Activity')}
            </span>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[340px]">
            {loading ? (
              <div className="p-6 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-teacher-chalk/30 border-t-teacher-chalk rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="p-6 text-center">
                <p className="text-sm text-teacher-inkLight">{error}</p>
                <button
                  onClick={fetchActivities}
                  className="mt-2 text-sm text-teacher-chalk hover:underline"
                >
                  {t('common.retry', 'Try again')}
                </button>
              </div>
            ) : activities.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="divide-y divide-teacher-ink/5">
                {activities.map((activity) => (
                  <ActivityItem
                    key={activity.id}
                    activity={activity}
                    onClick={() => handleActivityClick(activity)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityItem({ activity, onClick }) {
  const Icon = getActivityIcon(activity.type, activity.metadata);
  const iconStyle = getIconStyle(activity.type);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-teacher-ink/[0.02] transition-colors"
    >
      {/* Icon */}
      <div
        className={`flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${iconStyle}`}
      >
        <Icon className="w-4 h-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-teacher-ink truncate">
          {activity.title}
        </p>
        {activity.subtitle && (
          <p className="text-xs text-teacher-inkLight truncate mt-0.5">
            {activity.subtitle}
          </p>
        )}
        <p className="text-xs text-teacher-inkLight/70 mt-1">
          {formatTimeAgo(activity.timestamp)}
        </p>
      </div>
    </button>
  );
}

function EmptyState() {
  const { t } = useTranslation('teacher');

  return (
    <div className="p-8 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-teacher-ink/5 flex items-center justify-center">
        <Bell className="w-6 h-6 text-teacher-inkLight" />
      </div>
      <p className="text-sm font-medium text-teacher-inkLight">
        {t('header.noActivity', 'No recent activity')}
      </p>
      <p className="text-xs text-teacher-inkLight/60 mt-1">
        {t('header.activityWillAppear', 'Your activity will appear here')}
      </p>
    </div>
  );
}
