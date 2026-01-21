import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, BookOpen, Trophy, BookMarked, X } from 'lucide-react';
import { useLessonContext } from '../context/LessonContext';
import { useAuth } from '../context/AuthContext';
import { useGamificationContext } from '../context/GamificationContext';
import { useChildStats } from '../hooks/useChildStats';
import { useLocalizedPath } from '../hooks/useLocalizedPath';
import { useFirstTimeExperience } from '../hooks/useFirstTimeExperience';
import { api } from '../services/api/apiClient';
import { subscriptionAPI } from '../services/api/subscriptionAPI';
import UploadModal from '../components/Upload/UploadModal';
import LessonLimitModal from '../components/Parent/LessonLimitModal';
import OllieTutorial from '../components/Onboarding/OllieTutorial';
import { SuggestionBox } from '../components/SuggestionBox';
import { AnimatedStat, SampleLessonCarousel, OllieWelcome } from '../components/Dashboard';

const ChildDashboard = () => {
    const { t } = useTranslation('child');
    const navigate = useNavigate();
    const { buildPath } = useLocalizedPath();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
    const [usageData, setUsageData] = useState(null);
    const [deletingLessonId, setDeletingLessonId] = useState(null);
    const [tutorialActive, setTutorialActive] = useState(false);

    // Mobile detection - disable tutorial on mobile screens
    const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Refs for tutorial spotlight targets
    const sampleCarouselRef = useRef(null);
    const statsRowRef = useRef(null);
    const uploadButtonRef = useRef(null);

    // Get lessons directly from context - database is the source of truth
    const {
        clearCurrentLesson,
        recentLessons,
        lessons,
        deleteLesson,
        isLoadingLessons,
        lessonsLoaded,
        refreshLessons
    } = useLessonContext();

    const { stats, loading: statsLoading, refetch: refreshStats } = useChildStats();

    // Get gamification context as additional source for local stats
    let gamificationStats = null;
    try {
        gamificationStats = useGamificationContext();
    } catch (e) {
        // GamificationContext not available
    }

    // Get current child profile
    let currentProfile = null;
    try {
        const authContext = useAuth();
        currentProfile = authContext?.currentProfile;
    } catch (e) {
        // AuthProvider not available
    }

    // First-time experience tutorial
    const {
        showTutorial,
        currentStep,
        nextStep,
        skipTutorial,
        completeTutorial,
    } = useFirstTimeExperience(currentProfile?.id);

    // Trigger tutorial when conditions are met (new user with empty lessons)
    // IMPORTANT: Tutorial is disabled on mobile devices for better UX
    useEffect(() => {
        // Skip tutorial on mobile - users will see it on tablet/desktop later
        if (isMobile) {
            return;
        }
        // Only show tutorial for new users (no lessons) when data is loaded
        if (showTutorial && lessonsLoaded && !isLoadingLessons && (!recentLessons || recentLessons.length === 0)) {
            // Small delay to let the page render first
            const timer = setTimeout(() => {
                setTutorialActive(true);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [showTutorial, lessonsLoaded, isLoadingLessons, recentLessons, isMobile]);

    // Tutorial handlers
    const handleTutorialNext = () => {
        nextStep();
    };

    const handleTutorialSkip = () => {
        setTutorialActive(false);
        skipTutorial();
    };

    const handleTutorialComplete = () => {
        setTutorialActive(false);
        completeTutorial();
    };

    // Auto-refresh data when child profile changes
    useEffect(() => {
        if (currentProfile?.id) {
            // Refresh stats and lessons when switching to a different child
            if (refreshStats) {
                refreshStats(currentProfile.id);
            }
            if (refreshLessons) {
                refreshLessons();
            }
        }
    }, [currentProfile?.id, refreshStats, refreshLessons]);

    // Fetch usage data for lesson limits
    useEffect(() => {
        const fetchUsageData = async () => {
            try {
                const response = await subscriptionAPI.getSubscription();
                if (response.success && response.data?.usage) {
                    setUsageData(response.data.usage);
                }
            } catch (error) {
                // Usage data not available, user might be on unlimited plan
                console.log('Usage data not available:', error);
            }
        };
        fetchUsageData();
    }, []);

    const handleStartNewLesson = () => {
        clearCurrentLesson();

        // Check if user is approaching or at lesson limit
        if (usageData && !usageData.isUnlimited) {
            const { lessonsRemaining, percentUsed } = usageData;

            // Show warning if at 70% or more usage
            if (percentUsed >= 70) {
                setIsLimitModalOpen(true);
                return;
            }
        }

        // No limit concerns, open upload modal directly
        setIsUploadModalOpen(true);
    };

    const handleLimitModalContinue = () => {
        setIsLimitModalOpen(false);
        setIsUploadModalOpen(true);
    };

    const handleUploadSuccess = async (lessonId) => {
        // Refresh lessons from database to ensure we have the latest
        refreshLessons();

        // Refresh usage data since a lesson was created
        try {
            const response = await subscriptionAPI.getSubscription();
            if (response.success && response.data?.usage) {
                setUsageData(response.data.usage);
            }
        } catch (error) {
            // Non-critical error
        }

        // Navigate directly to the lesson
        navigate(`/learn/study/${lessonId}`);
    };

    const handleDeleteLesson = async (e, lessonId) => {
        e.stopPropagation(); // Prevent navigating to the lesson

        if (deletingLessonId) return; // Already deleting

        setDeletingLessonId(lessonId);

        try {
            // Delete from backend using unified API client (handles auth automatically)
            await api.delete(`/lessons/${lessonId}`);

            // Delete from local context
            deleteLesson(lessonId);

            // Refresh stats since lesson count changed
            if (refreshStats) {
                refreshStats();
            }
        } catch (error) {
            console.error('Error deleting lesson:', error);
        } finally {
            setDeletingLessonId(null);
        }
    };

    const childName = currentProfile?.displayName || currentProfile?.name || 'Learner';

    // Handle suggestion clicks from Ollie's welcome
    const handleOllieSuggestionClick = (suggestion) => {
        // Navigate based on the suggestion type
        const lowerSuggestion = suggestion.toLowerCase();
        if (lowerSuggestion.includes('flashcard')) {
            navigate(buildPath('/learn/flashcards'));
        } else if (lowerSuggestion.includes('achievement') || lowerSuggestion.includes('badge')) {
            navigate(buildPath('/learn/achievements'));
        } else if (lowerSuggestion.includes('continue') || lowerSuggestion.includes('lesson')) {
            // If there's a recent lesson, navigate to it
            if (recentLessons && recentLessons.length > 0) {
                navigate(buildPath(`/learn/study/${recentLessons[0].id}`));
            } else {
                handleStartNewLesson();
            }
        } else if (lowerSuggestion.includes('upload') || lowerSuggestion.includes('new')) {
            handleStartNewLesson();
        } else if (lowerSuggestion.includes('notebook')) {
            navigate(buildPath('/learn/notebook'));
        } else {
            // Default: open upload modal
            handleStartNewLesson();
        }
    };

    // Determine loading state
    const isLoading = isLoadingLessons && !lessonsLoaded;

    return (
        <div className="min-h-full p-6 relative">
            {/* Ollie's Personalized Welcome */}
            {currentProfile?.id && (
                <OllieWelcome
                    childId={currentProfile.id}
                    childName={childName}
                    ageGroup={currentProfile?.ageGroup || 'OLDER'}
                    onSuggestionClick={handleOllieSuggestionClick}
                />
            )}

            {/* Fallback Welcome Section (when OllieWelcome is dismissed or no profile) */}
            {!currentProfile?.id && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl md:text-4xl font-black font-comic mb-2">
                        {t('dashboard.greeting', { name: childName })}
                    </h1>
                    <p className="text-lg text-gray-600">
                        {t('dashboard.readyToLearn')}
                    </p>
                </motion.div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <motion.button
                    ref={uploadButtonRef}
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartNewLesson}
                    className="bg-nanobanana-green text-white p-6 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-3 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                    <Upload className="w-10 h-10" />
                    <span className="font-bold text-lg">{t('dashboard.uploadLesson')}</span>
                </motion.button>

                <Link to={buildPath('/learn/flashcards')} className="block">
                    <motion.div
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-nanobanana-yellow p-6 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-3 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all h-full"
                    >
                        <BookOpen className="w-10 h-10" />
                        <span className="font-bold text-lg">{t('dashboard.flashcards')}</span>
                    </motion.div>
                </Link>

                <Link to={buildPath('/learn/achievements')} className="block">
                    <motion.div
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-nanobanana-blue text-white p-6 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-3 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all h-full"
                    >
                        <Trophy className="w-10 h-10" />
                        <span className="font-bold text-lg">{t('dashboard.achievements')}</span>
                    </motion.div>
                </Link>

                <Link to={buildPath('/learn/notebook')} className="block">
                    <motion.div
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-pink-400 text-white p-6 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center gap-3 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all h-full"
                    >
                        <BookMarked className="w-10 h-10" />
                        <span className="font-bold text-lg">{t('dashboard.myNotebook')}</span>
                    </motion.div>
                </Link>
            </div>

            {/* Stats Row - Animated stats with count-up, progress bars, and effects */}
            <div ref={statsRowRef} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <AnimatedStat
                    value={statsLoading ? 0 : stats.lessonsCompleted}
                    label={t('dashboard.lessonsDone')}
                    color="nanobanana-blue"
                />
                <AnimatedStat
                    value={statsLoading ? 0 : stats.streak?.current || 0}
                    label={t('dashboard.dayStreak')}
                    color="nanobanana-green"
                    showFlame={true}
                    isFlameActive={stats.streak?.isActiveToday}
                />
                <Link to={buildPath('/learn/achievements')}>
                    <AnimatedStat
                        value={statsLoading ? 0 : stats.badgesEarned}
                        label={t('dashboard.badgesEarned')}
                        color="nanobanana-yellow"
                    />
                </Link>
                <AnimatedStat
                    value={statsLoading ? 0 : stats.xp}
                    label={t('dashboard.xpPoints')}
                    color="pink-500"
                    showProgress={true}
                    progressPercent={stats.percentToNextLevel || 0}
                />
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="mb-8 flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-nanobanana-blue border-t-transparent"></div>
                    <span className="ml-3 rtl:mr-3 rtl:ml-0 text-gray-600">{t('dashboard.loading')}</span>
                </div>
            )}

            {/* Recent Lessons */}
            {!isLoading && recentLessons && recentLessons.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-bold mb-4">{t('dashboard.continueLearning')}</h2>
                    <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar">
                        <AnimatePresence>
                            {recentLessons.map((lesson) => (
                                <motion.div
                                    key={lesson.id}
                                    layout
                                    initial={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                                    className="relative group flex-shrink-0 w-[300px] md:w-[350px]"
                                >
                                    <Link to={buildPath(`/learn/study/${lesson.id}`)} className="block">
                                        <motion.div
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="w-full bg-white p-4 rounded-xl border-2 border-gray-200 text-left hover:border-nanobanana-blue transition-colors"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                                                    📚
                                                </div>
                                                <div className="flex-1 min-w-0 pr-6 rtl:pr-0 rtl:pl-6">
                                                    <h3 className="font-bold text-sm truncate">{lesson.title}</h3>
                                                    <p className="text-xs text-gray-500">{lesson.subject || t('lesson.general')}</p>
                                                    <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-nanobanana-green rounded-full"
                                                            style={{ width: `${lesson.progress?.percentComplete || 0}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>

                                    {/* Delete Button */}
                                    <button
                                        onClick={(e) => handleDeleteLesson(e, lesson.id)}
                                        disabled={deletingLessonId === lesson.id}
                                        className="absolute top-2 right-2 rtl:right-auto rtl:left-2 w-7 h-7 bg-gray-100 hover:bg-red-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:text-red-500 border border-gray-200 hover:border-red-300 z-10"
                                        title={t('dashboard.deleteLesson')}
                                    >
                                        {deletingLessonId === lesson.id ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                                className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full"
                                            />
                                        ) : (
                                            <X className="w-4 h-4" />
                                        )}
                                    </button>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* Empty State - Show Sample Lessons for First-Time Users */}
            {!isLoading && lessonsLoaded && (!recentLessons || recentLessons.length === 0) && (
                <>
                    {/* Sample Lesson Carousel - Instant Learning */}
                    <SampleLessonCarousel ref={sampleCarouselRef} />

                    {/* Optional: Upload Your Own */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gradient-to-br from-nanobanana-yellow/10 to-nanobanana-green/10 rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center"
                    >
                        <div className="w-16 h-16 mx-auto mb-4 bg-nanobanana-yellow/50 rounded-full flex items-center justify-center">
                            <Upload className="w-8 h-8 text-gray-700" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">{t('dashboard.orUploadYourOwn', 'Or Upload Your Own')}</h3>
                        <p className="text-gray-600 text-sm mb-4">{t('dashboard.uploadDescription', 'Have study materials? Upload them to create personalized lessons.')}</p>
                        <button
                            onClick={handleStartNewLesson}
                            className="inline-flex items-center gap-2 bg-white text-gray-800 font-semibold px-5 py-2.5 rounded-xl border-2 border-gray-300 hover:border-nanobanana-green hover:bg-nanobanana-green/10 transition-all"
                        >
                            <Upload className="w-4 h-4" />
                            {t('dashboard.uploadLesson')}
                        </button>
                    </motion.div>
                </>
            )}

            {/* Upload Modal */}
            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onSuccess={handleUploadSuccess}
            />

            {/* Lesson Limit Warning Modal */}
            <LessonLimitModal
                isOpen={isLimitModalOpen}
                onClose={() => setIsLimitModalOpen(false)}
                onContinue={handleLimitModalContinue}
                lessonsRemaining={usageData?.lessonsRemaining ?? 0}
                lessonsLimit={usageData?.lessonsLimit ?? 10}
                percentUsed={usageData?.percentUsed ?? 0}
            />

            {/* Suggestion Box */}
            <SuggestionBox variant="student" />

            {/* Ollie Tutorial for First-Time Users */}
            <OllieTutorial
                isActive={tutorialActive}
                currentStep={currentStep}
                onNext={handleTutorialNext}
                onSkip={handleTutorialSkip}
                onComplete={handleTutorialComplete}
                targets={{
                    sampleCarousel: sampleCarouselRef,
                    statsRow: statsRowRef,
                    uploadButton: uploadButtonRef,
                }}
            />
        </div>
    );
};

export default ChildDashboard;
