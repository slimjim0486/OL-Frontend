import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  HelpCircle,
  Layers,
  Image,
  Check,
  Sparkles,
  Lightbulb,
  Clock,
  Pencil,
  Star,
  Heart,
  Zap,
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';

// Encouraging messages that rotate during generation
const ENCOURAGING_MESSAGES = [
  { text: "Ollie is building your lesson with care...", emoji: "🦉" },
  { text: "Great teachers are worth the wait!", emoji: "⭐" },
  { text: "Crafting engaging content just for you...", emoji: "✨" },
  { text: "Adding a sprinkle of learning magic...", emoji: "🪄" },
  { text: "Polishing every detail to perfection...", emoji: "💎" },
  { text: "Your students are going to love this!", emoji: "❤️" },
  { text: "Almost there, hang tight...", emoji: "🎯" },
  { text: "Quality takes time, and you deserve the best!", emoji: "🌟" },
];

// Messages shown during reconnection
const RECONNECTING_MESSAGES = [
  { text: "Connection hiccup — no worries, reconnecting now!", emoji: "🔄" },
  { text: "Whoops! Let me try that again...", emoji: "🔁" },
  { text: "Brief interruption — picking up where we left off!", emoji: "🌐" },
];

// Fun teaching tips that rotate
const TEACHING_TIPS = [
  { tip: "Students retain 90% of what they teach others. Consider adding peer teaching moments!", icon: Lightbulb },
  { tip: "Brain breaks every 20 minutes boost focus by 40%. Your lesson includes natural pause points.", icon: Zap },
  { tip: "Visual learners make up 65% of the population. That's why Ollie adds engaging visuals!", icon: Star },
  { tip: "Questions at the start of a lesson increase engagement by 78%.", icon: HelpCircle },
  { tip: "Color-coding information helps students organize and remember content better.", icon: Pencil },
  { tip: "The average attention span is 10-15 minutes. Ollie structures lessons with this in mind!", icon: Clock },
  { tip: "Storytelling increases information retention by up to 22 times!", icon: BookOpen },
  { tip: "Positive reinforcement leads to 3x better learning outcomes.", icon: Heart },
];

// Step configuration
const STEPS_CONFIG = {
  generating_lesson: { label: 'Lesson', icon: BookOpen, color: 'teacher-chalk' },
  generating_quiz: { label: 'Quiz', icon: HelpCircle, color: 'teacher-gold' },
  generating_flashcards: { label: 'Flashcards', icon: Layers, color: 'teacher-sage' },
  generating_infographic: { label: 'Infographic', icon: Image, color: 'teacher-coral' },
};

// Floating particle component
const FloatingParticle = ({ delay, duration, icon: Icon, color }) => (
  <motion.div
    className={`absolute ${color}`}
    initial={{ opacity: 0, scale: 0 }}
    animate={{
      opacity: [0, 0.7, 0.7, 0],
      scale: [0.5, 1, 1, 0.5],
      y: [-20, -80],
      x: [0, Math.random() * 40 - 20],
      rotate: [0, Math.random() * 360],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  >
    <Icon className="w-4 h-4" />
  </motion.div>
);

// Orbiting element component
const OrbitingElement = ({ delay, radius, duration, children }) => (
  <motion.div
    className="absolute"
    style={{ width: radius * 2, height: radius * 2, left: `calc(50% - ${radius}px)`, top: `calc(50% - ${radius}px)` }}
    animate={{ rotate: 360 }}
    transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
  >
    <div className="absolute" style={{ top: 0, left: '50%', transform: 'translateX(-50%)' }}>
      {children}
    </div>
  </motion.div>
);

// Pulse ring effect
const PulseRing = ({ delay }) => (
  <motion.div
    className="absolute inset-0 rounded-full border-2 border-teacher-gold/30"
    initial={{ scale: 1, opacity: 0.5 }}
    animate={{ scale: 1.8, opacity: 0 }}
    transition={{ duration: 2, delay, repeat: Infinity, ease: "easeOut" }}
  />
);

const GenerationLoadingModal = ({
  isOpen,
  progress = 0,
  currentStep = 'starting',
  message = '',
  completedSteps = [],
  contentType = 'full_lesson',
  includeQuiz = false,
  includeFlashcards = false,
  includeInfographic = false,
  isRetrying = false,
}) => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [simulatedProgress, setSimulatedProgress] = useState(0);
  const [reconnectMessageIndex, setReconnectMessageIndex] = useState(0);

  // Pick a random reconnecting message when retry starts
  useEffect(() => {
    if (isRetrying) {
      setReconnectMessageIndex(Math.floor(Math.random() * RECONNECTING_MESSAGES.length));
    }
  }, [isRetrying]);

  // Calculate time estimate based on content type and options (capped at 3 minutes)
  const timeEstimate = useMemo(() => {
    let minMinutes = contentType === 'full_lesson' ? 2 : 1;
    let maxMinutes = contentType === 'full_lesson' ? 3 : 2;

    // Add a bit more for extras but cap at 3
    if (includeQuiz || includeFlashcards || includeInfographic) {
      maxMinutes = 3;
    }

    return { min: minMinutes, max: Math.min(maxMinutes, 3) };
  }, [contentType, includeQuiz, includeFlashcards, includeInfographic]);

  // Total estimated seconds (use midpoint of estimate)
  const totalEstimatedSeconds = useMemo(() => {
    return ((timeEstimate.min + timeEstimate.max) / 2) * 60;
  }, [timeEstimate]);

  // Track elapsed time when modal opens
  useEffect(() => {
    if (isOpen) {
      setStartTime(Date.now());
      setElapsedSeconds(0);
      setSimulatedProgress(0);
    } else {
      setStartTime(null);
      setElapsedSeconds(0);
      setSimulatedProgress(0);
    }
  }, [isOpen]);

  // Update elapsed time every second
  useEffect(() => {
    if (!isOpen || !startTime) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, startTime]);

  // Calculate simulated progress based on elapsed time
  // Uses an easing curve that slows down as it approaches 95%
  useEffect(() => {
    if (!isOpen || currentStep === 'completed' || currentStep === 'failed') return;

    // Calculate progress based on elapsed time with diminishing returns
    // This creates a smooth curve that approaches but never quite reaches 95%
    const progressRatio = elapsedSeconds / totalEstimatedSeconds;

    // Use a logarithmic curve that slows down as it approaches completion
    // This ensures progress feels natural - fast at first, then slowing
    let targetProgress;
    if (progressRatio <= 0) {
      targetProgress = 5; // Start at 5%
    } else if (progressRatio < 1) {
      // Logarithmic ease-out: fast start, slow finish
      // Maps 0-1 to 5%-85%
      targetProgress = 5 + (80 * (1 - Math.pow(1 - progressRatio, 2)));
    } else {
      // After estimated time, very slowly approach 95%
      const overtime = progressRatio - 1;
      targetProgress = 85 + Math.min(10, overtime * 5);
    }

    // Only update if simulated is higher (backend might send real updates)
    setSimulatedProgress(Math.min(95, Math.max(targetProgress, simulatedProgress)));
  }, [elapsedSeconds, totalEstimatedSeconds, isOpen, currentStep, simulatedProgress]);

  // Use the maximum of actual progress and simulated progress
  // But if completed, always show 100%
  const displayProgress = useMemo(() => {
    if (currentStep === 'completed') return 100;
    if (currentStep === 'failed') return progress;
    return Math.max(progress, simulatedProgress);
  }, [progress, simulatedProgress, currentStep]);

  // Calculate estimated time remaining
  const timeRemaining = useMemo(() => {
    if (currentStep === 'completed' || currentStep === 'failed') return null;

    const remaining = Math.max(0, totalEstimatedSeconds - elapsedSeconds);

    if (remaining <= 0) {
      return 'Almost done...';
    }

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    if (minutes > 0) {
      return `~${minutes}m ${seconds}s remaining`;
    }
    return `~${seconds}s remaining`;
  }, [elapsedSeconds, totalEstimatedSeconds, currentStep]);

  // Build active steps list
  const activeSteps = useMemo(() => {
    const steps = ['generating_lesson'];
    if (includeQuiz) steps.push('generating_quiz');
    if (includeFlashcards) steps.push('generating_flashcards');
    if (includeInfographic) steps.push('generating_infographic');
    return steps;
  }, [includeQuiz, includeFlashcards, includeInfographic]);

  // Rotate messages every 4 seconds
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % ENCOURAGING_MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Rotate tips every 12 seconds
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TEACHING_TIPS.length);
    }, 12000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const currentTip = TEACHING_TIPS[tipIndex];
  const TipIcon = currentTip.icon;

  // Determine if we're in a reconnecting state
  const isReconnecting = isRetrying || currentStep === 'reconnecting';

  // Determine Ollie's "mood" based on step and progress
  const ollieState = useMemo(() => {
    if (currentStep === 'completed') return 'celebrating';
    if (currentStep === 'failed') return 'worried';
    if (isReconnecting) return 'reconnecting';
    if (displayProgress < 20) return 'thinking';
    if (displayProgress < 60) return 'working';
    return 'excited';
  }, [currentStep, displayProgress, isReconnecting]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop with blur and gradient */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-teacher-ink/80 via-teacher-ink/70 to-teacher-chalk/30 backdrop-blur-md"
          />

          {/* Animated background particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-teacher-gold/20 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0.2, 0.5, 0.2],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  delay: Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Main modal card */}
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg bg-gradient-to-b from-white to-teacher-paper rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Decorative top border */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teacher-chalk via-teacher-gold to-teacher-sage" />

            {/* Content */}
            <div className="p-6 sm:p-8">
              {/* Time estimate banner with countdown */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-center gap-2 mb-6 px-4 py-2 bg-teacher-gold/10 rounded-full mx-auto w-fit"
              >
                <Clock className="w-4 h-4 text-teacher-gold" />
                <span className="text-sm font-medium text-teacher-ink">
                  {timeRemaining || `Usually takes ${timeEstimate.min}-${timeEstimate.max} minute${timeEstimate.max > 1 ? 's' : ''}`}
                </span>
              </motion.div>

              {/* Ollie section with animations */}
              <div className="relative flex justify-center mb-8">
                {/* Orbiting elements */}
                <div className="absolute inset-0 pointer-events-none">
                  <OrbitingElement radius={70} duration={8} delay={0}>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    >
                      <Sparkles className="w-5 h-5 text-teacher-gold" />
                    </motion.div>
                  </OrbitingElement>
                  <OrbitingElement radius={85} duration={12} delay={2}>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    >
                      <Star className="w-4 h-4 text-teacher-chalk" />
                    </motion.div>
                  </OrbitingElement>
                  <OrbitingElement radius={60} duration={10} delay={4}>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    >
                      <Pencil className="w-4 h-4 text-teacher-sage" />
                    </motion.div>
                  </OrbitingElement>
                </div>

                {/* Ollie avatar container */}
                <div className="relative">
                  {/* Pulse rings */}
                  <div className="absolute inset-0">
                    <PulseRing delay={0} />
                    <PulseRing delay={0.5} />
                    <PulseRing delay={1} />
                  </div>

                  {/* Floating particles around Ollie */}
                  <div className="absolute inset-0 overflow-visible">
                    <FloatingParticle delay={0} duration={2} icon={Sparkles} color="text-teacher-gold" />
                    <FloatingParticle delay={0.5} duration={2.5} icon={Star} color="text-teacher-chalk" />
                    <FloatingParticle delay={1} duration={2} icon={Pencil} color="text-teacher-sage" />
                    <FloatingParticle delay={1.5} duration={2.2} icon={BookOpen} color="text-teacher-gold" />
                  </div>

                  {/* Ollie avatar with glow */}
                  <motion.div
                    className={`relative w-28 h-28 rounded-full overflow-hidden border-4 ${
                      isReconnecting ? 'border-teacher-chalk/50' : 'border-teacher-gold/30'
                    } bg-gradient-to-br from-teacher-paper to-white shadow-xl`}
                    animate={
                      ollieState === 'celebrating'
                        ? { scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }
                        : ollieState === 'reconnecting'
                        ? { scale: [1, 0.98, 1], opacity: [1, 0.8, 1] }
                        : ollieState === 'thinking'
                        ? { scale: [1, 1.02, 1] }
                        : ollieState === 'working'
                        ? { rotate: [0, 2, -2, 0] }
                        : { y: [0, -5, 0] }
                    }
                    transition={{
                      duration: ollieState === 'celebrating' ? 0.5 : ollieState === 'reconnecting' ? 1 : 1.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    {/* Glow effect */}
                    <div className={`absolute inset-0 ${
                      isReconnecting
                        ? 'bg-gradient-to-br from-teacher-chalk/30 to-transparent'
                        : 'bg-gradient-to-br from-teacher-gold/20 to-transparent'
                    }`} />
                    <img
                      src="/assets/images/ollie-avatar.png"
                      alt="Ollie"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>

                  {/* Activity indicator */}
                  <motion.div
                    className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full shadow-lg flex items-center justify-center ${
                      isReconnecting
                        ? 'bg-gradient-to-br from-teacher-chalk to-teacher-inkLight'
                        : 'bg-gradient-to-br from-teacher-gold to-teacher-chalk'
                    }`}
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  >
                    {currentStep === 'completed' ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : isReconnecting ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <RefreshCw className="w-5 h-5 text-white" />
                      </motion.div>
                    ) : (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5 text-white" />
                      </motion.div>
                    )}
                  </motion.div>
                </div>
              </div>

              {/* Encouraging message - or reconnecting message */}
              <div className="text-center mb-6 h-16">
                <AnimatePresence mode="wait">
                  {isReconnecting ? (
                    <motion.div
                      key="reconnecting"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-2xl mb-1">{RECONNECTING_MESSAGES[reconnectMessageIndex].emoji}</p>
                      <p className="text-lg font-medium text-teacher-ink">
                        {RECONNECTING_MESSAGES[reconnectMessageIndex].text}
                      </p>
                      <p className="text-sm text-teacher-inkLight mt-1">
                        Your lesson will be ready shortly
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={messageIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-2xl mb-1">{ENCOURAGING_MESSAGES[messageIndex].emoji}</p>
                      <p className="text-lg font-medium text-teacher-ink">
                        {ENCOURAGING_MESSAGES[messageIndex].text}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Progress section */}
              <div className="mb-6">
                {/* Progress bar */}
                <div className="relative mb-2">
                  <div className="h-4 bg-teacher-ink/5 rounded-full overflow-hidden border border-teacher-ink/10">
                    <motion.div
                      className="h-full bg-gradient-to-r from-teacher-chalk via-teacher-gold to-teacher-sage rounded-full relative overflow-hidden"
                      initial={{ width: 0 }}
                      animate={{ width: `${displayProgress}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                      {/* Shimmer effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      />
                    </motion.div>
                  </div>

                  {/* Percentage */}
                  <motion.div
                    className="absolute right-0 -top-6 text-sm font-bold text-teacher-chalk"
                    key={Math.round(displayProgress)}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                  >
                    {Math.round(displayProgress)}%
                  </motion.div>
                </div>
              </div>

              {/* Step indicators */}
              <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
                {activeSteps.map((step, index) => {
                  const config = STEPS_CONFIG[step];
                  const Icon = config.icon;
                  const isCompleted = completedSteps.includes(step.replace('generating_', ''));
                  const isCurrent = currentStep === step;

                  return (
                    <React.Fragment key={step}>
                      {index > 0 && (
                        <div
                          className={`w-6 h-0.5 ${
                            isCompleted ? 'bg-teacher-sage' : 'bg-teacher-ink/10'
                          }`}
                        />
                      )}
                      <motion.div
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          isCompleted
                            ? 'bg-teacher-sage/10 text-teacher-sage'
                            : isCurrent
                            ? `bg-${config.color}/10 text-${config.color} ring-2 ring-${config.color}/30`
                            : 'bg-teacher-ink/5 text-teacher-inkLight'
                        }`}
                        animate={isCurrent ? { scale: [1, 1.05, 1] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Icon className="w-3.5 h-3.5" />
                        )}
                        <span>{config.label}</span>
                      </motion.div>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Teaching tip card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-teacher-gold/5 to-teacher-chalk/5 rounded-2xl p-4 border border-teacher-gold/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-teacher-gold/10 flex items-center justify-center">
                    <Lightbulb className="w-3.5 h-3.5 text-teacher-gold" />
                  </div>
                  <span className="text-xs font-semibold text-teacher-gold uppercase tracking-wide">
                    Did You Know?
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tipIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-start gap-3"
                  >
                    <TipIcon className="w-5 h-5 text-teacher-inkLight flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-teacher-ink leading-relaxed">
                      {currentTip.tip}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* "Not stuck" indicator */}
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-teacher-inkLight">
                {isReconnecting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    >
                      <RefreshCw className="w-3 h-3 text-teacher-chalk" />
                    </motion.div>
                    <span>Reconnecting — your progress is safe</span>
                  </>
                ) : (
                  <>
                    <motion.div
                      className="w-2 h-2 rounded-full bg-teacher-sage"
                      animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                    <span>Ollie is actively working on your content</span>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GenerationLoadingModal;
