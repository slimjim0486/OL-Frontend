import React, { useState, useEffect, forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, BookOpen, Clock, ArrowRight, RefreshCw, X, ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';
import { lessonAPI } from '../../services/api/lessonAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

// LocalStorage keys for persistence
const STORAGE_KEYS = {
  HIDDEN_SAMPLES: 'orbit_hidden_sample_lessons',
  SECTION_COLLAPSED: 'orbit_sample_section_collapsed',
};

/**
 * Subject color mapping for lesson cards
 */
const subjectColors = {
  MATH: {
    bg: 'bg-nanobanana-blue/10',
    border: 'border-nanobanana-blue',
    text: 'text-nanobanana-blue',
    iconBg: 'bg-nanobanana-blue/20',
  },
  SCIENCE: {
    bg: 'bg-nanobanana-green/10',
    border: 'border-nanobanana-green',
    text: 'text-nanobanana-green',
    iconBg: 'bg-nanobanana-green/20',
  },
  ENGLISH: {
    bg: 'bg-nanobanana-yellow/10',
    border: 'border-nanobanana-yellow',
    text: 'text-yellow-600',
    iconBg: 'bg-nanobanana-yellow/20',
  },
};

/**
 * Individual sample lesson card
 */
const SampleLessonCard = ({ lesson, onStart, onDismiss, index }) => {
  const { t } = useTranslation('child');
  const colors = subjectColors[lesson.subject] || subjectColors.ENGLISH;

  const handleDismiss = (e) => {
    e.stopPropagation();
    onDismiss(lesson.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="flex-shrink-0 w-[280px] md:w-[320px] relative group"
    >
      {/* Dismiss button */}
      <button
        onClick={handleDismiss}
        className="absolute -top-2 -right-2 rtl:-left-2 rtl:right-auto z-10 w-7 h-7 bg-gray-100 hover:bg-red-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:text-red-500 border border-gray-200 hover:border-red-300 shadow-sm"
        title={t('dashboard.dismissSample', 'Dismiss this sample')}
      >
        <X className="w-4 h-4" />
      </button>

      <motion.button
        onClick={() => onStart(lesson)}
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        className={`
          w-full p-5 rounded-2xl border-3 ${colors.border}
          ${colors.bg} text-left
          shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]
          hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,0.15)]
          transition-all duration-200
        `}
      >
        {/* Header with icon and subject */}
        <div className="flex items-start justify-between mb-3">
          <div className={`w-12 h-12 ${colors.iconBg} rounded-xl flex items-center justify-center text-2xl`}>
            {lesson.icon}
          </div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${colors.bg} ${colors.text}`}>
            {lesson.subject}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
          {lesson.title}
        </h3>

        {/* Summary */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {lesson.summary}
        </p>

        {/* Meta info */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{lesson.estimatedMinutes} {t('dashboard.minutes', 'min')}</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>{lesson.gradeLevel}</span>
          </div>
        </div>

        {/* Start button */}
        <div className={`mt-4 flex items-center justify-center gap-2 py-2 px-4 rounded-xl ${colors.text} font-semibold bg-white border-2 ${colors.border}`}>
          <span>{t('dashboard.startLearning', 'Start Learning')}</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </motion.button>
    </motion.div>
  );
};

/**
 * SampleLessonCarousel - Displays sample lessons for new users
 *
 * This component shows pre-computed sample lessons in a horizontal carousel,
 * allowing children to immediately start learning without waiting for parent uploads.
 */
const SampleLessonCarousel = forwardRef(({ onLessonStart }, ref) => {
  const { t } = useTranslation('child');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for hidden samples and collapsed section (persisted in localStorage)
  const [hiddenSamples, setHiddenSamples] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.HIDDEN_SAMPLES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SECTION_COLLAPSED);
      return stored === 'true';
    } catch {
      return false;
    }
  });

  // Fetch sample lessons on mount
  useEffect(() => {
    fetchSamples();
  }, []);

  // Persist hidden samples to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HIDDEN_SAMPLES, JSON.stringify(hiddenSamples));
  }, [hiddenSamples]);

  // Persist collapsed state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SECTION_COLLAPSED, isCollapsed.toString());
  }, [isCollapsed]);

  const fetchSamples = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await lessonAPI.getSampleLessons();
      if (response.success && response.data?.lessons) {
        setSamples(response.data.lessons);
      }
    } catch (err) {
      console.error('Failed to fetch sample lessons:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartLesson = (lesson) => {
    // Navigate to study page with sample lesson
    // The study page will detect it's a sample lesson by the ID prefix
    navigate(buildPath(`/learn/study/sample/${lesson.id}`));

    // Call optional callback
    if (onLessonStart) {
      onLessonStart(lesson);
    }
  };

  const handleDismissLesson = (lessonId) => {
    setHiddenSamples(prev => [...prev, lessonId]);
  };

  const handleShowAll = () => {
    setHiddenSamples([]);
  };

  const toggleCollapsed = () => {
    setIsCollapsed(prev => !prev);
  };

  // Filter out hidden samples
  const visibleSamples = samples.filter(s => !hiddenSamples.includes(s.id));

  // Loading state
  if (loading) {
    return (
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-nanobanana-yellow" />
          <h2 className="text-xl font-bold">{t('dashboard.trySampleLessons', 'Try Sample Lessons')}</h2>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-shrink-0 w-[280px] md:w-[320px] h-[220px] bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="mb-8 p-4 bg-red-50 rounded-xl border border-red-200">
        <p className="text-red-600 text-sm">{t('dashboard.errorLoadingSamples', 'Unable to load sample lessons')}</p>
        <button
          onClick={fetchSamples}
          className="mt-2 flex items-center gap-1 text-sm text-red-700 hover:underline"
        >
          <RefreshCw className="w-4 h-4" />
          {t('dashboard.retry', 'Try again')}
        </button>
      </div>
    );
  }

  // Empty state (shouldn't happen but handle gracefully)
  if (samples.length === 0) {
    return null;
  }

  return (
    <div ref={ref} className="mb-8">
      {/* Section header with collapse toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            <Sparkles className="w-5 h-5 text-nanobanana-yellow" />
          </motion.div>
          <h2 className="text-xl font-bold">{t('dashboard.trySampleLessons', 'Try Sample Lessons')}</h2>
          {visibleSamples.length < samples.length && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              {visibleSamples.length}/{samples.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Show All button when some samples are hidden */}
          {hiddenSamples.length > 0 && (
            <button
              onClick={handleShowAll}
              className="flex items-center gap-1 text-sm text-nanobanana-blue hover:underline"
            >
              <Eye className="w-4 h-4" />
              {t('dashboard.showAllSamples', 'Show All')}
            </button>
          )}
          {/* Collapse/Expand toggle */}
          <button
            onClick={toggleCollapsed}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            {isCollapsed ? (
              <>
                <ChevronDown className="w-4 h-4" />
                {t('dashboard.expand', 'Expand')}
              </>
            ) : (
              <>
                <ChevronUp className="w-4 h-4" />
                {t('dashboard.collapse', 'Collapse')}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subtitle - only show when expanded */}
      {!isCollapsed && (
        <p className="text-gray-600 text-sm mb-4">
          {t('dashboard.sampleLessonsDescription', 'Start learning right away! Pick a lesson that interests you.')}
        </p>
      )}

      {/* Carousel - only show when expanded */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {visibleSamples.length > 0 ? (
              <>
                <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
                  <AnimatePresence mode="popLayout">
                    {visibleSamples.map((lesson, index) => (
                      <SampleLessonCard
                        key={lesson.id}
                        lesson={lesson}
                        index={index}
                        onStart={handleStartLesson}
                        onDismiss={handleDismissLesson}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Scroll indicator for touch devices */}
                <div className="mt-2 flex justify-center gap-1 md:hidden">
                  {visibleSamples.map((_, i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-gray-300" />
                  ))}
                </div>
              </>
            ) : (
              /* All samples hidden - show restore message */
              <div className="text-center py-8 text-gray-500">
                <EyeOff className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">{t('dashboard.allSamplesHidden', 'All sample lessons are hidden.')}</p>
                <button
                  onClick={handleShowAll}
                  className="mt-2 text-sm text-nanobanana-blue hover:underline"
                >
                  {t('dashboard.showAllSamples', 'Show All')}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

// Display name for debugging
SampleLessonCarousel.displayName = 'SampleLessonCarousel';

export default SampleLessonCarousel;
