import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BookOpen, Brain, Sparkles, MessageSquare, Loader2 } from 'lucide-react';
import Confetti from 'react-confetti';
import { agentAPI } from '../../../services/api/agentAPI';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const GRADE_BANDS = [
  { value: 'K-2', label: 'K-2', description: 'Kindergarten to 2nd' },
  { value: '3-5', label: '3-5', description: '3rd to 5th grade' },
  { value: '6-8', label: '6-8', description: '6th to 8th grade' },
  { value: '9-12', label: '9-12', description: 'High school' },
  { value: 'Mixed', label: 'Mixed', description: 'Multiple grades' },
];

const SUBJECTS = [
  { value: 'MATH', label: 'Math' },
  { value: 'ENGLISH', label: 'English' },
  { value: 'SCIENCE', label: 'Science' },
  { value: 'READING', label: 'Reading' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies' },
  { value: 'HISTORY', label: 'History' },
  { value: 'ART', label: 'Art' },
  { value: 'MUSIC', label: 'Music' },
  { value: 'COMPUTER_SCIENCE', label: 'CS' },
  { value: 'GEOGRAPHY', label: 'Geography' },
  { value: 'OTHER', label: 'Other' },
];

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
};

const OnboardingFlow = ({ onComplete }) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [error, setError] = useState('');

  // Step 1 state
  const [firstName, setFirstName] = useState('');
  const [selectedGrades, setSelectedGrades] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [showAllSubjects, setShowAllSubjects] = useState(false);

  // Step 2 state
  const [currentTopic, setCurrentTopic] = useState('');
  const [pendingIntent, setPendingIntent] = useState(null);

  const canContinue = firstName.trim() && selectedGrades.length > 0 && selectedSubjects.length > 0;

  const visibleSubjects = useMemo(
    () => showAllSubjects ? SUBJECTS : SUBJECTS.slice(0, 7),
    [showAllSubjects]
  );

  const toggleGrade = useCallback((value) => {
    setSelectedGrades((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }, []);

  const toggleSubject = useCallback((value) => {
    setSelectedSubjects((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }, []);

  const goToStep2 = useCallback(() => {
    setDirection(1);
    setStep(2);
  }, []);

  const goToStep1 = useCallback(() => {
    setDirection(-1);
    setStep(1);
  }, []);

  const completeSetup = useCallback(async (intent) => {
    setIsSubmitting(true);
    setError('');
    setPendingIntent(intent);

    try {
      await agentAPI.quickSetup({
        firstName: firstName.trim(),
        gradesTaught: selectedGrades,
        subjectsTaught: selectedSubjects,
        currentTopic: currentTopic.trim() || undefined,
      });

      setShowCelebration(true);

      // Auto-redirect after celebration
      setTimeout(() => {
        if (intent === 'skip') {
          navigate(buildPath('/teacher/agent/chat'), { replace: true });
        } else {
          // Navigate to chat with a pre-loaded intent message
          const intentMessages = {
            lesson: currentTopic
              ? `Generate a lesson plan about ${currentTopic}`
              : 'Generate a lesson plan',
            quiz: currentTopic
              ? `Generate a quiz about ${currentTopic}`
              : 'Generate a quiz',
            flashcards: currentTopic
              ? `Generate flashcards about ${currentTopic}`
              : 'Generate flashcards',
          };
          const message = intentMessages[intent] || '';
          navigate(buildPath('/teacher/agent/chat'), {
            replace: true,
            state: { initialMessage: message },
          });
        }
        onComplete?.();
      }, 1800);
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
      setIsSubmitting(false);
      setShowCelebration(false);
    }
  }, [firstName, selectedGrades, selectedSubjects, currentTopic, navigate, buildPath, onComplete]);

  // ── Celebration Screen ──
  if (showCelebration) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-[#FDF8F3] to-white">
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center"
        >
          <motion.img
            src="/assets/images/ollie-avatar.png"
            alt="Ollie"
            className="w-24 h-24 mx-auto mb-6 rounded-full object-cover"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <h2
            className="text-3xl font-bold text-[#1E2A3A] mb-2"
            style={{ fontFamily: 'Fraunces, serif' }}
          >
            You're all set!
          </h2>
          <p className="text-[#3D4F66] text-lg">
            {pendingIntent === 'skip'
              ? "Let's get started, " + firstName + '!'
              : 'Generating your first content...'}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#FDF8F3] to-white">
      {/* Progress dots */}
      <div className="flex items-center justify-center gap-3 pt-8 pb-4">
        {[1, 2].map((s) => (
          <motion.div
            key={s}
            className={`rounded-full transition-all duration-300 ${
              s === step
                ? 'w-8 h-2.5 bg-gradient-to-r from-[#2D5A4A] to-[#3D7A6A]'
                : s < step
                ? 'w-2.5 h-2.5 bg-[#2D5A4A]'
                : 'w-2.5 h-2.5 bg-gray-300'
            }`}
            layout
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-start justify-center px-4 py-4">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait" custom={direction}>
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {/* Ollie avatar */}
                <div className="flex justify-center mb-6">
                  <motion.img
                    src="/assets/images/ollie-avatar.png"
                    alt="Ollie"
                    className="w-20 h-20 rounded-full object-cover shadow-lg shadow-[#2D5A4A]/10"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>

                {/* Welcome text */}
                <div className="text-center mb-8">
                  <h1
                    className="text-3xl font-bold text-[#1E2A3A] mb-2"
                    style={{ fontFamily: 'Fraunces, serif' }}
                  >
                    Welcome! I'm Ollie.
                  </h1>
                  <p className="text-[#3D4F66]">
                    Your AI teaching assistant. Let me get to know you in just a minute.
                  </p>
                </div>

                {/* First name */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-[#1E2A3A] mb-2">
                    What's your first name?
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g., Sarah"
                    autoFocus
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-base bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A4A]/20 focus:border-[#2D5A4A] transition-all placeholder:text-gray-400"
                  />
                </div>

                {/* Grade band cards */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-[#1E2A3A] mb-2">
                    What grades do you teach?
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {GRADE_BANDS.map((g) => (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => toggleGrade(g.value)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 ${
                          selectedGrades.includes(g.value)
                            ? 'bg-[#2D5A4A]/5 border-[#2D5A4A] text-[#2D5A4A] shadow-sm'
                            : 'bg-white border-gray-200 text-[#3D4F66] hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-lg font-bold">{g.label}</span>
                        <span className="text-[10px] mt-0.5 opacity-70">{g.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject chips */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-[#1E2A3A] mb-2">
                    What subjects do you teach?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {visibleSubjects.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => toggleSubject(s.value)}
                        className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all duration-200 ${
                          selectedSubjects.includes(s.value)
                            ? 'bg-[#2D5A4A]/5 border-[#2D5A4A] text-[#2D5A4A]'
                            : 'bg-white border-gray-200 text-[#3D4F66] hover:border-gray-300'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                    {!showAllSubjects && SUBJECTS.length > 7 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSubjects(true)}
                        className="px-4 py-2 rounded-full border-2 border-dashed border-gray-300 text-sm font-medium text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-all"
                      >
                        More...
                      </button>
                    )}
                  </div>
                </div>

                {/* Continue CTA */}
                <button
                  type="button"
                  onClick={goToStep2}
                  disabled={!canContinue}
                  className="w-full py-3.5 rounded-2xl text-base font-bold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-[#D4A853] to-[#E8C97A] text-[#1E2A3A] border-2 border-[#B8923F] hover:shadow-lg hover:shadow-[#D4A853]/20 active:translate-y-[1px]"
                  style={{ boxShadow: canContinue ? '0 4px 0 #B8923F' : 'none' }}
                >
                  Continue
                  <ArrowRight className="w-5 h-5" />
                </button>

                {/* Social proof */}
                <p className="text-center text-xs text-gray-400 mt-6">
                  Join 2,000+ teachers using Ollie
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {/* Back button */}
                <button
                  type="button"
                  onClick={goToStep1}
                  disabled={isSubmitting}
                  className="text-sm text-[#3D4F66] hover:text-[#1E2A3A] mb-6 flex items-center gap-1 disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  Back
                </button>

                {/* Greeting */}
                <div className="text-center mb-8">
                  <motion.img
                    src="/assets/images/ollie-avatar.png"
                    alt="Ollie"
                    className="w-16 h-16 rounded-full object-cover mx-auto mb-4 shadow-lg shadow-[#2D5A4A]/10"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <h2
                    className="text-2xl font-bold text-[#1E2A3A] mb-1"
                    style={{ fontFamily: 'Fraunces, serif' }}
                  >
                    Nice to meet you, {firstName}!
                  </h2>
                  <p className="text-[#3D4F66]">
                    What are you teaching this week? Let me create something for you.
                  </p>
                </div>

                {/* Topic input */}
                <div className="mb-6">
                  <input
                    type="text"
                    value={currentTopic}
                    onChange={(e) => setCurrentTopic(e.target.value)}
                    placeholder="e.g., Fractions, Civil War, Photosynthesis..."
                    autoFocus
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-base bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A4A]/20 focus:border-[#2D5A4A] transition-all placeholder:text-gray-400 disabled:opacity-50"
                  />
                </div>

                {/* Action cards */}
                <div className="space-y-3 mb-6">
                  {[
                    {
                      intent: 'lesson',
                      icon: BookOpen,
                      label: 'Generate a lesson plan',
                      description: 'A complete lesson with objectives and activities',
                    },
                    {
                      intent: 'quiz',
                      icon: Brain,
                      label: 'Generate a quiz',
                      description: 'Assessment questions tailored to your grade',
                    },
                    {
                      intent: 'flashcards',
                      icon: Sparkles,
                      label: 'Generate flashcards',
                      description: 'Key terms and concepts for review',
                    },
                  ].map(({ intent, icon: Icon, label, description }) => (
                    <button
                      key={intent}
                      type="button"
                      onClick={() => completeSetup(intent)}
                      disabled={isSubmitting}
                      className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-gray-200 bg-white hover:border-[#2D5A4A]/30 hover:bg-[#2D5A4A]/[0.02] transition-all duration-200 text-left group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#2D5A4A]/5 flex items-center justify-center flex-shrink-0 group-hover:bg-[#2D5A4A]/10 transition-colors">
                        <Icon className="w-5 h-5 text-[#2D5A4A]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#1E2A3A]">{label}</div>
                        <div className="text-xs text-[#3D4F66]">{description}</div>
                      </div>
                      {isSubmitting && pendingIntent === intent ? (
                        <Loader2 className="w-5 h-5 text-[#2D5A4A] animate-spin flex-shrink-0" />
                      ) : (
                        <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#2D5A4A] transition-colors flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-xs text-gray-400 font-medium">or</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* Skip link */}
                <button
                  type="button"
                  onClick={() => completeSetup('skip')}
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl text-sm font-medium text-[#3D4F66] hover:text-[#1E2A3A] hover:bg-gray-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting && pendingIntent === 'skip' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MessageSquare className="w-4 h-4" />
                  )}
                  Skip — take me straight to chat
                </button>

                {/* Error */}
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-red-600 text-center mt-4"
                  >
                    {error}
                  </motion.p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;
