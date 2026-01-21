import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flame, Trophy, Star, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChatContext } from '../../context/ChatContext';
import { useEncouragementSafe } from '../../context/EncouragementContext';
import { chatAPI } from '../../services/api/chatAPI';

// Mobile breakpoint for stacked layout
const MOBILE_BREAKPOINT = 768;

/**
 * OllieWelcome
 *
 * A personalized welcome component that shows Ollie's greeting on the dashboard.
 * Fetches personalized context from the memory system and displays:
 * - Personalized greeting based on child's history
 * - Suggested activities
 * - Streak celebrations
 * - Milestone notifications
 */
const OllieWelcome = ({ childId, childName, ageGroup = 'OLDER', onSuggestionClick }) => {
  const [greeting, setGreeting] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [sessionContext, setSessionContext] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [showStreakCelebration, setShowStreakCelebration] = useState(false);
  const [streakCount, setStreakCount] = useState(0);
  const hasFetched = useRef(false);

  // Mobile detection for stacked layout
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const encouragementContext = useEncouragementSafe();

  // Fetch personalized greeting on mount
  useEffect(() => {
    if (!childId || hasFetched.current) return;

    const fetchGreeting = async () => {
      hasFetched.current = true;
      setIsLoading(true);

      try {
        const response = await chatAPI.startSession({ childId });
        const data = response?.data || response;

        if (data?.greeting) {
          setGreeting(data.greeting);
        }
        if (data?.suggestions) {
          setSuggestions(data.suggestions);
        }
        if (data?.context) {
          setSessionContext(data.context);

          // Check for streak celebration
          // If child just extended their streak (isActiveToday is true and streak > 1)
          if (data.context.isActiveToday && data.context.currentStreak > 1) {
            // Check if this is a milestone streak (3, 7, 14, 30, etc.)
            const milestones = [3, 7, 14, 21, 30, 60, 100];
            if (milestones.includes(data.context.currentStreak)) {
              setStreakCount(data.context.currentStreak);
              setShowStreakCelebration(true);

              // Also show the full encouragement overlay for major milestones
              if (encouragementContext?.showStreakEncouragement && data.context.currentStreak >= 7) {
                setTimeout(() => {
                  encouragementContext.showStreakEncouragement({
                    message: `Amazing! You've learned for ${data.context.currentStreak} days in a row! Keep it up!`,
                    streakCount: data.context.currentStreak,
                    ageGroup,
                  });
                }, 1000);
              }
            }
          }
        }
      } catch (error) {
        console.warn('[OllieWelcome] Failed to fetch personalized greeting:', error);
        // Fall back to default greeting
        setGreeting(`Hi ${childName || 'there'}! Ready to learn something amazing today?`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGreeting();
  }, [childId, childName, ageGroup, encouragementContext]);

  // Don't render if dismissed
  if (!isVisible) return null;

  const isYoung = ageGroup === 'YOUNG';

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative mb-6"
    >
      {/* Main Greeting Card */}
      <div
        className={`
          relative overflow-hidden rounded-2xl border-4 border-black
          shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
          ${isYoung
            ? 'bg-gradient-to-br from-yellow-200 via-orange-100 to-pink-200'
            : 'bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100'
          }
        `}
      >
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Floating shapes */}
          <motion.div
            animate={{
              y: [0, -10, 0],
              rotate: [0, 5, 0],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-4 right-8 w-16 h-16 bg-yellow-300/30 rounded-full blur-xl"
          />
          <motion.div
            animate={{
              y: [0, 10, 0],
              rotate: [0, -5, 0],
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute bottom-4 left-12 w-20 h-20 bg-blue-300/30 rounded-full blur-xl"
          />

          {/* Sparkle decorations */}
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeInOut"
              }}
              className="absolute"
              style={{
                top: `${15 + Math.random() * 70}%`,
                left: `${10 + Math.random() * 80}%`,
              }}
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </motion.div>
          ))}
        </div>

        {/* Content - Stacked on mobile, side-by-side on desktop */}
        <div className={`relative p-4 md:p-5 flex gap-3 md:gap-4 ${isMobile ? 'flex-col items-center' : 'flex-row items-start'}`}>
          {/* Ollie Avatar */}
          <motion.div
            animate={{
              y: [0, -5, 0],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex-shrink-0"
          >
            <div className={`
              rounded-full border-4 border-black
              bg-gradient-to-br from-yellow-300 to-yellow-400
              shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
              flex items-center justify-center
              ${isMobile ? 'w-16 h-16' : 'w-20 h-20'}
              ${isYoung ? 'text-4xl' : isMobile ? 'text-2xl' : 'text-3xl'}
            `}>
              <span role="img" aria-label="Ollie">🦉</span>
            </div>
          </motion.div>

          {/* Speech Bubble */}
          <div className={`min-w-0 ${isMobile ? 'w-full' : 'flex-1'}`}>
            {/* Speech bubble arrow - only show on desktop */}
            {!isMobile && (
              <div
                className="absolute left-[88px] top-8 w-0 h-0
                  border-t-[12px] border-t-transparent
                  border-r-[16px] border-r-white
                  border-b-[12px] border-b-transparent"
              />
            )}

            <div className={`bg-white rounded-xl border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${isMobile ? 'p-3' : 'p-4'}`}>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-gray-300 border-t-indigo-500 rounded-full"
                  />
                  <span className="text-gray-500">Ollie is thinking...</span>
                </div>
              ) : (
                <>
                  {/* Greeting Text */}
                  <p className={`
                    font-medium leading-relaxed
                    ${isYoung ? 'text-lg' : 'text-base'}
                  `}>
                    {greeting}
                  </p>

                  {/* Streak Badge (if active) */}
                  {sessionContext?.currentStreak > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                      className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 bg-gradient-to-r from-orange-400 to-red-500 text-white rounded-full text-sm font-bold"
                    >
                      <Flame className="w-4 h-4" />
                      <span>{sessionContext.currentStreak} day streak!</span>
                    </motion.div>
                  )}

                  {/* Suggestions */}
                  {suggestions.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
                        Try this:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {suggestions.slice(0, 3).map((suggestion, index) => (
                          <motion.button
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                            onClick={() => onSuggestionClick?.(suggestion)}
                            className={`
                              inline-flex items-center gap-1 px-3 py-1.5 rounded-lg
                              text-sm font-medium transition-all
                              border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                              hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5
                              ${index === 0
                                ? 'bg-yellow-300 text-black'
                                : 'bg-white text-gray-700 hover:bg-gray-50'
                              }
                            `}
                          >
                            <span>{suggestion}</span>
                            <ChevronRight className="w-3 h-3" />
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Close Button - Absolute on mobile, inline on desktop */}
          <button
            onClick={() => setIsVisible(false)}
            className={`flex-shrink-0 w-8 h-8 rounded-full bg-white/80 hover:bg-white border-2 border-black flex items-center justify-center transition-colors ${isMobile ? 'absolute top-3 right-3' : ''}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Streak Celebration Banner */}
        <AnimatePresence>
          {showStreakCelebration && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 text-white">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                  >
                    <Flame className="w-6 h-6" />
                  </motion.div>
                  <div>
                    <p className="font-bold">
                      {streakCount} Day Streak!
                    </p>
                    <p className="text-sm text-white/80">
                      You're on fire! Keep learning every day!
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowStreakCelebration(false)}
                  className="text-white/80 hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Milestone Notification (shows below main card if applicable) */}
      {sessionContext?.upcomingMilestone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-3 flex items-center gap-3 px-4 py-3 bg-white rounded-xl border-2 border-gray-200"
        >
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
            {sessionContext.upcomingMilestone.type === 'streak' && <Flame className="w-5 h-5 text-orange-500" />}
            {sessionContext.upcomingMilestone.type === 'level' && <Star className="w-5 h-5 text-yellow-500" />}
            {sessionContext.upcomingMilestone.type === 'badge' && <Trophy className="w-5 h-5 text-indigo-500" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {sessionContext.upcomingMilestone.name}
            </p>
            <p className="text-xs text-gray-500">
              {sessionContext.upcomingMilestone.description}
            </p>
          </div>
          {/* Progress indicator */}
          {sessionContext.upcomingMilestone.target > 1 && (
            <div className="flex items-center gap-2">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(sessionContext.upcomingMilestone.current / sessionContext.upcomingMilestone.target) * 100}%`
                  }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                />
              </div>
              <span className="text-xs font-medium text-gray-600">
                {sessionContext.upcomingMilestone.current}/{sessionContext.upcomingMilestone.target}
              </span>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

export default OllieWelcome;
