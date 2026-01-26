import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import teacherAPI from '../../services/api/teacherAPI';
import {
  X,
  Sparkles,
  BookOpen,
  FileQuestion,
  Layers,
  Clock,
  GraduationCap,
  ChevronRight,
  RotateCcw,
  Beaker,
  Languages,
  Globe,
  Calculator,
  Mic2,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';

// Storage keys
const DISMISSED_SAMPLES_KEY = 'orbitlearn_dismissed_teacher_samples';
const SECTION_VISIBILITY_KEY = 'orbitlearn_hide_samples_section';
const USER_INTERACTED_KEY = 'orbitlearn_samples_user_interacted';

// Minimum content count to auto-hide samples
const AUTO_HIDE_THRESHOLD = 2;

// Subject icon mapping
const subjectIcons = {
  MATH: Calculator,
  SCIENCE: Beaker,
  ENGLISH: BookOpen,
  ARABIC: Languages,
  SOCIAL_STUDIES: Globe,
};

// Subject color mapping (matching teacher portal aesthetic)
const subjectColors = {
  MATH: {
    bg: 'bg-teacher-gold/10',
    text: 'text-teacher-gold',
    gradient: 'from-teacher-gold to-teacher-goldLight',
  },
  SCIENCE: {
    bg: 'bg-teacher-sage/10',
    text: 'text-teacher-sage',
    gradient: 'from-teacher-sage to-teacher-sageLight',
  },
  ENGLISH: {
    bg: 'bg-teacher-chalk/10',
    text: 'text-teacher-chalk',
    gradient: 'from-teacher-chalk to-teacher-chalkLight',
  },
  ARABIC: {
    bg: 'bg-teacher-plum/10',
    text: 'text-teacher-plum',
    gradient: 'from-teacher-plum to-teacher-plumLight',
  },
  SOCIAL_STUDIES: {
    bg: 'bg-teacher-terracotta/10',
    text: 'text-teacher-terracotta',
    gradient: 'from-teacher-terracotta to-teacher-terracottaLight',
  },
};

// Get weekly rotation based on current week number
const getWeekNumber = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start;
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  return Math.floor(diff / oneWeek);
};

// Sample data (will be replaced with API call)
const SAMPLE_CONTENT = [
  {
    id: 'sample_math_fractions_3',
    title: 'Understanding Fractions',
    subject: 'MATH',
    gradeLevel: '3',
    estimatedDuration: 45,
    contentType: 'LESSON',
    description: 'Interactive lesson on fractions with pizza and chocolate bar examples.',
  },
  {
    id: 'sample_math_linear_eq_9',
    title: 'Linear Equations: Solving for x',
    subject: 'MATH',
    gradeLevel: '9',
    estimatedDuration: 55,
    contentType: 'LESSON',
    description: 'Master solving linear equations with step-by-step methods.',
  },
  {
    id: 'sample_science_water_cycle_4',
    title: 'The Water Cycle',
    subject: 'SCIENCE',
    gradeLevel: '4',
    estimatedDuration: 40,
    contentType: 'LESSON',
    description: 'Explore evaporation, condensation, and precipitation.',
  },
  {
    id: 'sample_science_cells_9',
    title: 'Cell Structure & Function',
    subject: 'SCIENCE',
    gradeLevel: '9',
    estimatedDuration: 60,
    contentType: 'LESSON',
    description: 'Deep dive into prokaryotic and eukaryotic cells.',
  },
  {
    id: 'sample_english_parts_speech_3',
    title: 'Parts of Speech: Nouns, Verbs & Adjectives',
    subject: 'ENGLISH',
    gradeLevel: '3',
    estimatedDuration: 45,
    contentType: 'LESSON',
    description: 'Fun activities to learn the building blocks of sentences.',
  },
  {
    id: 'sample_english_persuasive_11',
    title: 'The Art of Persuasion',
    subject: 'ENGLISH',
    gradeLevel: '11',
    estimatedDuration: 60,
    contentType: 'LESSON',
    description: 'Master argumentative essays with ethos, pathos, and logos.',
  },
  {
    id: 'sample_geography_maps_2',
    title: 'Introduction to Maps & Geography',
    subject: 'SOCIAL_STUDIES',
    gradeLevel: '2',
    estimatedDuration: 40,
    contentType: 'LESSON',
    description: 'Learn cardinal directions and map symbols.',
  },
  {
    id: 'sample_arabic_verbs_6',
    title: 'تصريف الأفعال - Verb Conjugation',
    subject: 'ARABIC',
    gradeLevel: '6',
    estimatedDuration: 50,
    contentType: 'LESSON',
    description: 'Master Arabic verb tenses with pattern recognition.',
  },
];

// Sample audio update data
const SAMPLE_AUDIO = {
  id: 'sample_audio_geography_2nd',
  title: 'Week 12: Geography Lesson',
  description: 'Listen to a sample classroom audio update for parents about maps and geography.',
  subject: 'SOCIAL_STUDIES',
  gradeLevel: '2',
  audioUrl: '/audio-sample/Week_12_Geography_Lesson___2nd_Grade_audio.mp3',
  duration: 184, // seconds
};

// Get 3 rotating samples for the current week
const getWeeklySamples = (allSamples, dismissedIds, count = 3) => {
  const availableSamples = allSamples.filter(s => !dismissedIds.includes(s.id));
  if (availableSamples.length === 0) return [];

  const weekNum = getWeekNumber();
  const startIndex = (weekNum * count) % availableSamples.length;

  const result = [];
  for (let i = 0; i < Math.min(count, availableSamples.length); i++) {
    const index = (startIndex + i) % availableSamples.length;
    result.push(availableSamples[index]);
  }
  return result;
};

// Single Sample Card Component
const SampleCard = React.forwardRef(({ sample, onDismiss, onTry, index }, ref) => {
  const SubjectIcon = subjectIcons[sample.subject] || BookOpen;
  const colors = subjectColors[sample.subject] || subjectColors.ENGLISH;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{
        delay: index * 0.1,
        type: 'spring',
        stiffness: 300,
        damping: 25
      }}
      className="group relative"
    >
      {/* Card */}
      <div className="teacher-card relative overflow-hidden h-full flex flex-col">
        {/* Sample Badge - Diagonal ribbon */}
        <div className="absolute -right-8 top-3 rotate-45 z-10">
          <div className={`
            px-8 py-1 text-[10px] font-bold uppercase tracking-wider
            bg-gradient-to-r ${colors.gradient} text-white
            shadow-md
          `}>
            Sample
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDismiss(sample.id);
          }}
          className="
            absolute top-3 left-3 z-20
            w-7 h-7 rounded-full
            bg-white/80 backdrop-blur-sm
            border border-teacher-ink/10
            flex items-center justify-center
            opacity-0 group-hover:opacity-100
            hover:bg-teacher-ink hover:text-white
            transition-all duration-200
            shadow-sm
          "
          aria-label="Dismiss sample"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Subject Icon Header */}
        <div className={`
          p-4 pb-3
          ${colors.bg}
          border-b border-teacher-ink/5
        `}>
          <div className="flex items-center gap-3">
            <div className={`
              w-10 h-10 rounded-xl
              bg-gradient-to-br ${colors.gradient}
              flex items-center justify-center
              shadow-sm
            `}>
              <SubjectIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
                {sample.subject.replace('_', ' ')}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-teacher-inkLight flex items-center gap-1">
                  <GraduationCap className="w-3 h-3" />
                  Grade {sample.gradeLevel}
                </span>
                <span className="text-teacher-ink/20">•</span>
                <span className="text-xs text-teacher-inkLight flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {sample.estimatedDuration} min
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <h4 className="font-display text-base font-semibold text-teacher-ink mb-2 line-clamp-2 leading-snug">
            {sample.title}
          </h4>
          <p className="text-sm text-teacher-inkLight line-clamp-2 mb-4 flex-1">
            {sample.description}
          </p>

          {/* Includes badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teacher-chalk/5 text-teacher-chalk text-[10px] font-medium">
              <BookOpen className="w-2.5 h-2.5" />
              Lesson
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teacher-gold/10 text-teacher-gold text-[10px] font-medium">
              <FileQuestion className="w-2.5 h-2.5" />
              Quiz
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teacher-plum/10 text-teacher-plum text-[10px] font-medium">
              <Layers className="w-2.5 h-2.5" />
              Flashcards
            </span>
          </div>

          {/* Try Button */}
          <button
            onClick={() => onTry(sample)}
            className="
              w-full py-2.5 px-4 rounded-xl
              bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight
              text-white text-sm font-semibold
              flex items-center justify-center gap-2
              shadow-[0_4px_0_#1E4035]
              hover:shadow-[0_6px_0_#1E4035]
              hover:-translate-y-0.5
              active:shadow-[0_2px_0_#1E4035]
              active:translate-y-0.5
              transition-all duration-150
            "
          >
            <Sparkles className="w-4 h-4" />
            Try This Sample
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Decorative corner accent */}
        <div className={`
          absolute bottom-0 right-0 w-24 h-24
          bg-gradient-to-tl ${colors.gradient}
          opacity-5 rounded-tl-[100%]
          pointer-events-none
        `} />
      </div>
    </motion.div>
  );
});

SampleCard.displayName = 'SampleCard';

// Audio Sample Card Component with built-in player
const AudioSampleCard = React.forwardRef(({ audio, onDismiss, index }, ref) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const colors = subjectColors[audio.subject] || subjectColors.SOCIAL_STUDIES;
  const SubjectIcon = subjectIcons[audio.subject] || Globe;

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle play/pause toggle
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Handle mute toggle
  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Handle time update
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Handle seeking
  const handleSeek = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audioRef.current.currentTime = percentage * audio.duration;
  };

  // Handle audio ended
  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Progress percentage
  const progressPercent = (currentTime / audio.duration) * 100;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{
        delay: index * 0.1,
        type: 'spring',
        stiffness: 300,
        damping: 25
      }}
      className="group relative"
    >
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={audio.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onLoadedData={() => setIsLoaded(true)}
        preload="metadata"
      />

      <div className="teacher-card relative overflow-hidden h-full flex flex-col">
        {/* Audio Sample Badge - Diagonal ribbon */}
        <div className="absolute -right-8 top-3 rotate-45 z-10">
          <div className="
            px-8 py-1 text-[10px] font-bold uppercase tracking-wider
            bg-gradient-to-r from-teacher-plum to-teacher-plumLight text-white
            shadow-md
          ">
            Audio
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDismiss(audio.id);
          }}
          className="
            absolute top-3 left-3 z-20
            w-7 h-7 rounded-full
            bg-white/80 backdrop-blur-sm
            border border-teacher-ink/10
            flex items-center justify-center
            opacity-0 group-hover:opacity-100
            hover:bg-teacher-ink hover:text-white
            transition-all duration-200
            shadow-sm
          "
          aria-label="Dismiss audio sample"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Header with audio icon */}
        <div className="p-4 pb-3 bg-gradient-to-r from-teacher-plum/10 to-teacher-terracotta/5 border-b border-teacher-ink/5">
          <div className="flex items-center gap-3">
            <div className="
              w-12 h-12 rounded-xl
              bg-gradient-to-br from-teacher-plum to-teacher-terracotta
              flex items-center justify-center
              shadow-lg
              relative
            ">
              <Mic2 className="w-6 h-6 text-white" />
              {/* Sound wave animation when playing */}
              {isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex gap-0.5">
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-white/50 rounded-full"
                        animate={{
                          height: [8, 16, 8],
                        }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.15,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-teacher-plum">
                Audio Update
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-teacher-inkLight flex items-center gap-1">
                  <GraduationCap className="w-3 h-3" />
                  Grade {audio.gradeLevel}
                </span>
                <span className="text-teacher-ink/20">·</span>
                <span className="text-xs text-teacher-inkLight flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTime(audio.duration)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <h4 className="font-display text-base font-semibold text-teacher-ink mb-2 line-clamp-2 leading-snug">
            {audio.title}
          </h4>
          <p className="text-sm text-teacher-inkLight line-clamp-2 mb-4 flex-1">
            {audio.description}
          </p>

          {/* Feature badge */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teacher-plum/10 text-teacher-plum text-[10px] font-medium">
              <Mic2 className="w-2.5 h-2.5" />
              Classroom Update
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teacher-terracotta/10 text-teacher-terracotta text-[10px] font-medium">
              <SubjectIcon className="w-2.5 h-2.5" />
              Geography
            </span>
          </div>

          {/* Audio Player */}
          <div className="bg-teacher-ink/5 rounded-xl p-3 space-y-2">
            {/* Progress bar */}
            <div
              className="h-2 bg-teacher-ink/10 rounded-full cursor-pointer relative overflow-hidden"
              onClick={handleSeek}
            >
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-teacher-plum to-teacher-terracotta rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md border-2 border-teacher-plum"
                style={{ left: `calc(${progressPercent}% - 6px)` }}
              />
            </div>

            {/* Time display */}
            <div className="flex justify-between text-[10px] text-teacher-inkLight font-medium">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(audio.duration)}</span>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              {/* Mute button */}
              <button
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-teacher-inkLight hover:text-teacher-ink transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Play/Pause button */}
              <button
                onClick={togglePlay}
                disabled={!isLoaded}
                className="
                  w-12 h-12 rounded-full
                  bg-gradient-to-r from-teacher-plum to-teacher-terracotta
                  text-white
                  flex items-center justify-center
                  shadow-lg
                  hover:shadow-xl hover:scale-105
                  active:scale-95
                  transition-all duration-150
                  disabled:opacity-50 disabled:cursor-not-allowed
                "
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>

              {/* Spacer for symmetry */}
              <div className="w-8" />
            </div>
          </div>
        </div>

        {/* Decorative corner accent */}
        <div className="
          absolute bottom-0 right-0 w-24 h-24
          bg-gradient-to-tl from-teacher-plum to-teacher-terracotta
          opacity-5 rounded-tl-[100%]
          pointer-events-none
        " />
      </div>
    </motion.div>
  );
});

AudioSampleCard.displayName = 'AudioSampleCard';

// Empty State when all samples dismissed
const EmptyState = ({ onRestore }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="teacher-card p-8 text-center"
  >
    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-teacher-gold/10 flex items-center justify-center">
      <Sparkles className="w-10 h-10 text-teacher-gold" />
    </div>
    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-2">
      No Samples to Show
    </h3>
    <p className="text-teacher-inkLight text-sm mb-6 max-w-md mx-auto">
      You've dismissed all sample content. Want to see them again?
    </p>
    <button
      onClick={onRestore}
      className="
        inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
        bg-white border-2 border-teacher-ink/10
        text-teacher-ink font-medium text-sm
        hover:border-teacher-chalk hover:text-teacher-chalk
        transition-colors duration-200
      "
    >
      <RotateCcw className="w-4 h-4" />
      Restore Samples
    </button>
  </motion.div>
);

// Main Section Component
const SampleContentSection = ({ onTrySample }) => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, isAuthenticated } = useTeacherAuth();
  const [dismissedIds, setDismissedIds] = useState([]);
  const [isVisible, setIsVisible] = useState(true);
  const [contentCount, setContentCount] = useState(0);
  const [hasCheckedAutoHide, setHasCheckedAutoHide] = useState(false);

  // Load dismissed samples from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(DISMISSED_SAMPLES_KEY);
      if (stored) {
        setDismissedIds(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load dismissed samples:', e);
    }
  }, []);

  // Fetch content count and check for auto-hide
  useEffect(() => {
    const checkAutoHide = async () => {
      if (!isAuthenticated || hasCheckedAutoHide) return;

      try {
        // Check if user has manually interacted with section visibility
        const userInteracted = localStorage.getItem(USER_INTERACTED_KEY) === 'true';

        if (userInteracted) {
          // User has interacted, respect their choice from SECTION_VISIBILITY_KEY
          const hidden = localStorage.getItem(SECTION_VISIBILITY_KEY) === 'true';
          setIsVisible(!hidden);
          setHasCheckedAutoHide(true);
          return;
        }

        // User hasn't interacted, check content count
        const response = await teacherAPI.getTotalContentCount();
        if (response.success && response.data) {
          const count = response.data.totalCount;
          setContentCount(count);

          // Auto-hide if teacher has 2+ pieces of content
          if (count >= AUTO_HIDE_THRESHOLD) {
            setIsVisible(false);
          }
        }
      } catch (error) {
        console.error('Failed to check content count:', error);
      } finally {
        setHasCheckedAutoHide(true);
      }
    };

    checkAutoHide();
  }, [isAuthenticated, hasCheckedAutoHide]);

  // Check if section should be hidden from localStorage (for non-authenticated or manual hide)
  useEffect(() => {
    if (hasCheckedAutoHide) return; // Skip if already checked via auto-hide logic

    try {
      const hidden = localStorage.getItem(SECTION_VISIBILITY_KEY);
      if (hidden === 'true') {
        setIsVisible(false);
      }
    } catch (e) {
      console.error('Failed to load section visibility:', e);
    }
  }, [hasCheckedAutoHide]);

  // Get current week's samples (excluding dismissed) - show 2 lesson samples to make room for audio
  const visibleSamples = useMemo(() => {
    return getWeeklySamples(SAMPLE_CONTENT, dismissedIds, 2);
  }, [dismissedIds]);

  // Check if audio sample is dismissed
  const isAudioDismissed = dismissedIds.includes(SAMPLE_AUDIO.id);

  // Dismiss a sample
  const handleDismiss = (sampleId) => {
    const newDismissed = [...dismissedIds, sampleId];
    setDismissedIds(newDismissed);
    try {
      localStorage.setItem(DISMISSED_SAMPLES_KEY, JSON.stringify(newDismissed));
    } catch (e) {
      console.error('Failed to save dismissed samples:', e);
    }
  };

  // Restore all samples
  const handleRestore = () => {
    setDismissedIds([]);
    try {
      localStorage.removeItem(DISMISSED_SAMPLES_KEY);
    } catch (e) {
      console.error('Failed to clear dismissed samples:', e);
    }
  };

  // Handle try sample click
  const handleTrySample = (sample) => {
    if (onTrySample) {
      onTrySample(sample);
    } else {
      // Default behavior: navigate to a preview page
      navigate(buildPath(`/teacher/samples/${sample.id}`));
    }
  };

  // Hide entire section toggle (manual user action)
  const handleHideSection = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(SECTION_VISIBILITY_KEY, 'true');
      localStorage.setItem(USER_INTERACTED_KEY, 'true'); // Mark that user manually interacted
    } catch (e) {
      console.error('Failed to save section visibility:', e);
    }
  };

  // Show section again (manual user action)
  const handleShowSection = () => {
    setIsVisible(true);
    try {
      localStorage.removeItem(SECTION_VISIBILITY_KEY);
      localStorage.setItem(USER_INTERACTED_KEY, 'true'); // Mark that user manually interacted
    } catch (e) {
      console.error('Failed to clear section visibility:', e);
    }
  };

  // Show collapsed state when hidden
  if (!isVisible) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-6"
      >
        <button
          onClick={handleShowSection}
          className="
            flex items-center gap-2 px-4 py-2.5 rounded-xl
            bg-teacher-gold/5 border border-teacher-gold/20
            text-teacher-inkLight text-sm
            hover:bg-teacher-gold/10 hover:text-teacher-ink hover:border-teacher-gold/30
            transition-all duration-200
          "
        >
          <Sparkles className="w-4 h-4 text-teacher-gold" />
          <span>Show sample content</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="mb-8"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-teacher-gold/10">
            <Sparkles className="w-5 h-5 text-teacher-gold" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-teacher-ink">
              Try Sample Content
            </h2>
            <p className="text-sm text-teacher-inkLight">
              Explore what you can create — no credits required
            </p>
          </div>
        </div>

        {/* Section dismiss */}
        {(visibleSamples.length > 0 || !isAudioDismissed) && (
          <button
            onClick={handleHideSection}
            className="text-xs text-teacher-inkLight hover:text-teacher-ink transition-colors"
          >
            Hide samples
          </button>
        )}
      </div>

      {/* Samples Grid or Empty State */}
      <AnimatePresence mode="popLayout">
        {visibleSamples.length > 0 || !isAudioDismissed ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {/* Audio sample card - shown first for visibility */}
              {!isAudioDismissed && (
                <AudioSampleCard
                  key={SAMPLE_AUDIO.id}
                  audio={SAMPLE_AUDIO}
                  index={0}
                  onDismiss={handleDismiss}
                />
              )}
              {/* Lesson sample cards */}
              {visibleSamples.map((sample, index) => (
                <SampleCard
                  key={sample.id}
                  sample={sample}
                  index={isAudioDismissed ? index : index + 1}
                  onDismiss={handleDismiss}
                  onTry={handleTrySample}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState onRestore={handleRestore} />
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default SampleContentSection;
