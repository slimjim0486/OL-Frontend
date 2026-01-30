import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  CreditCard,
  Dice5,
  Flag,
  Gamepad2,
  GraduationCap,
  Grid3X3,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Users,
  Wand2,
  XCircle,
  Zap,
} from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { teacherAPI } from '../../services/api/teacherAPI';

// Reusable quota exceeded banner component
const QuotaExceededBanner = ({ message, onDismiss }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="rounded-xl border-2 border-teacher-terracotta/30 bg-gradient-to-r from-teacher-terracotta/10 via-teacher-terracotta/5 to-transparent p-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teacher-terracotta/20 flex items-center justify-center">
          <AlertCircle className="w-5 h-5 text-teacher-terracotta" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-teacher-ink mb-1">
            Out of AI Credits
          </h4>
          <p className="text-sm text-teacher-inkLight leading-relaxed mb-3">
            {message || "You've used all your AI credits for this billing period. Upgrade your plan or purchase credits to continue generating content."}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/teacher/billing')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-terracotta text-white text-sm font-medium hover:bg-teacher-terracotta/90 transition-colors shadow-sm"
            >
              <CreditCard className="w-4 h-4" />
              Upgrade Plan
            </button>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-ink/5 transition-colors"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Simple error message for non-quota errors
const GenerationErrorMessage = ({ message }) => (
  <p className="text-xs text-teacher-inkLight">{message}</p>
);

// Helper to check if error is quota-related
const isQuotaError = (error) => {
  return error?.code === 'QUOTA_EXCEEDED' || error?.status === 402;
};

// Floating decoration component for playful backgrounds
const FloatingShapes = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute top-8 left-[10%] w-4 h-4 rounded-full bg-teacher-gold/20 animate-float" style={{ animationDelay: '0s' }} />
    <div className="absolute top-20 right-[15%] w-3 h-3 rounded-full bg-teacher-sage/25 animate-float" style={{ animationDelay: '1s' }} />
    <div className="absolute top-32 left-[25%] w-2 h-2 rounded-full bg-teacher-plum/20 animate-float" style={{ animationDelay: '2s' }} />
    <div className="absolute bottom-24 right-[20%] w-5 h-5 rounded-full bg-teacher-terracotta/15 animate-float" style={{ animationDelay: '0.5s' }} />
    <div className="absolute bottom-16 left-[8%] w-3 h-3 rounded-full bg-teacher-chalk/15 animate-float" style={{ animationDelay: '1.5s' }} />
    <Star className="absolute top-16 right-[30%] w-4 h-4 text-teacher-gold/30 animate-pulse-soft" style={{ animationDelay: '0.3s' }} />
    <Sparkles className="absolute bottom-32 left-[18%] w-5 h-5 text-teacher-plum/25 animate-pulse-soft" style={{ animationDelay: '0.8s' }} />
    <Zap className="absolute top-40 right-[8%] w-4 h-4 text-teacher-terracotta/25 animate-pulse-soft" style={{ animationDelay: '1.2s' }} />
  </div>
);

const MAX_CONNECTIONS_MISTAKES = 4;
const CONNECTIONS_CATEGORY_COLORS = [
  'bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white border-teacher-chalk/30 shadow-md',
  'bg-gradient-to-br from-teacher-gold/25 to-teacher-goldLight/20 text-teacher-ink border-teacher-gold/40 shadow-md',
  'bg-gradient-to-br from-teacher-sage/25 to-teacher-sageLight/20 text-teacher-ink border-teacher-sage/40 shadow-md',
  'bg-gradient-to-br from-teacher-plum/25 to-teacher-plumLight/20 text-teacher-ink border-teacher-plum/40 shadow-md',
];

const shuffleArray = (items) => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

const CONNECTIONS_PUZZLES = [
  {
    id: 'classroom-flow',
    title: 'Classroom Flow',
    categories: [
      {
        name: 'Start Of Class',
        color: 'bg-teacher-chalk text-white border-teacher-ink/10',
        words: ['Bellwork', 'Attendance', 'Warm-Up', 'Agenda'],
      },
      {
        name: 'Assessment Types',
        color: 'bg-teacher-gold/15 text-teacher-ink border-teacher-gold/30',
        words: ['Quiz', 'Rubric', 'Exit Ticket', 'Observation'],
      },
      {
        name: 'Student Supports',
        color: 'bg-teacher-sage/15 text-teacher-ink border-teacher-sage/30',
        words: ['Scaffold', 'Anchor Chart', 'Modeling', 'Sentence Frames'],
      },
      {
        name: 'Classroom Signals',
        color: 'bg-teacher-plum/15 text-teacher-ink border-teacher-plum/30',
        words: ['Chime', 'Call-and-Response', 'Hand Signal', 'Countdown'],
      },
    ],
  },
  {
    id: 'literacy-lab',
    title: 'Literacy Lab',
    categories: [
      {
        name: 'Reading Skills',
        color: 'bg-teacher-chalk text-white border-teacher-ink/10',
        words: ['Inference', 'Theme', 'Main Idea', 'Summary'],
      },
      {
        name: 'Writing Moves',
        color: 'bg-teacher-gold/15 text-teacher-ink border-teacher-gold/30',
        words: ['Thesis', 'Evidence', 'Transition', 'Conclusion'],
      },
      {
        name: 'Discussion Routines',
        color: 'bg-teacher-sage/15 text-teacher-ink border-teacher-sage/30',
        words: ['Turn and Talk', 'Think-Pair-Share', 'Socratic Seminar', 'Debate'],
      },
      {
        name: 'Text Features',
        color: 'bg-teacher-plum/15 text-teacher-ink border-teacher-plum/30',
        words: ['Caption', 'Glossary', 'Heading', 'Diagram'],
      },
    ],
  },
  {
    id: 'science-sprint',
    title: 'Science Sprint',
    categories: [
      {
        name: 'Lab Gear',
        color: 'bg-teacher-chalk text-white border-teacher-ink/10',
        words: ['Beaker', 'Goggles', 'Microscope', 'Thermometer'],
      },
      {
        name: 'Scientific Skills',
        color: 'bg-teacher-gold/15 text-teacher-ink border-teacher-gold/30',
        words: ['Hypothesis', 'Variable', 'Data', 'Conclusion'],
      },
      {
        name: 'Earth Systems',
        color: 'bg-teacher-sage/15 text-teacher-ink border-teacher-sage/30',
        words: ['Atmosphere', 'Hydrosphere', 'Geosphere', 'Biosphere'],
      },
      {
        name: 'Energy Transformations',
        color: 'bg-teacher-plum/15 text-teacher-ink border-teacher-plum/30',
        words: ['Light', 'Heat', 'Sound', 'Motion'],
      },
    ],
  },
];

const pickLocalConnectionsPuzzle = () => (
  CONNECTIONS_PUZZLES[Math.floor(Math.random() * CONNECTIONS_PUZZLES.length)]
);

const withConnectionsColors = (puzzle) => ({
  ...puzzle,
  categories: puzzle.categories.slice(0, 4).map((category, index) => ({
    ...category,
    color: category.color || CONNECTIONS_CATEGORY_COLORS[index % CONNECTIONS_CATEGORY_COLORS.length],
    words: category.words.slice(0, 4),
  })),
});

const DEFAULT_VOCAB = `photosynthesis - process plants use to turn light into energy
chlorophyll - green pigment that captures sunlight
stomata - tiny openings that allow gas exchange
glucose - sugar produced during photosynthesis
carbon dioxide - gas plants take in from the air
oxygen - gas released by plants`; 

const ICEBREAKER_PROMPTS = {
  wouldYouRather: [
    'Would you rather teach with only a whiteboard or only a projector for a week?',
    'Would you rather have a surprise assembly or a surprise fire drill?',
    'Would you rather grade everything by hand or by voice notes for a day?',
    'Would you rather have extra recess time or extra maker time this week?',
    'Would you rather start class with music or with a mystery question?',
  ],
  thisOrThat: [
    'This or That: Silent reading first, or a quick partner chat first?',
    'This or That: Sticky notes exit tickets or digital exit tickets?',
    'This or That: Project-based learning day or review game day?',
    'This or That: Classroom jobs or rotating responsibilities?',
    'This or That: Morning meeting on the rug or at desks?',
  ],
  twoTruths: [
    'Two truths and a lie: One hobby, one food, one travel dream. Guess the lie!',
    'Two truths and a lie: Something you can do, something you cannot do, something you want to learn.',
    'Two truths and a lie: Two classroom wins and one classroom flop.',
    'Two truths and a lie: Two favorite books and one made-up title.',
  ],
  emojiStory: [
    'Emoji Story: Tell today\'s lesson using only 6 emojis. Partner decodes it.',
    'Emoji Story: Share your weekend plans using emojis only. Class guesses.',
    'Emoji Story: Use emojis to describe a character from your current unit.',
  ],
  wordAssociation: [
    'Word Association: Start with \"energy\". Each student adds a related word in 3 seconds.',
    'Word Association: Start with \"community\". Build a chain without repeats.',
    'Word Association: Start with \"fraction\". Connect to real-life examples quickly.',
  ],
};

const icebreakerCategories = [
  { id: 'wouldYouRather', label: 'Would You Rather', icon: Dice5, duration: '2-3 min' },
  { id: 'thisOrThat', label: 'This Or That', icon: Shuffle, duration: '2 min' },
  { id: 'twoTruths', label: 'Two Truths And A Lie', icon: Flag, duration: '3-5 min' },
  { id: 'emojiStory', label: 'Emoji Story', icon: Sparkles, duration: '3-5 min' },
  { id: 'wordAssociation', label: 'Word Association', icon: Wand2, duration: '2-4 min' },
];

const mainTabs = [
  {
    id: 'for-me',
    label: 'For Me',
    description: 'Teacher-only brain breaks and personal puzzles.',
    icon: Sparkles,
    color: 'from-teacher-gold to-teacher-terracotta',
    bgColor: 'bg-teacher-gold/10',
    borderColor: 'border-teacher-gold/30',
    iconColor: 'text-teacher-gold',
  },
  {
    id: 'for-students',
    label: 'For Students',
    description: 'Student-ready activities for quick engagement.',
    icon: GraduationCap,
    color: 'from-teacher-sage to-teacher-sageLight',
    bgColor: 'bg-teacher-sage/10',
    borderColor: 'border-teacher-sage/30',
    iconColor: 'text-teacher-sage',
  },
];

const forMeTabs = [
  {
    id: 'daily',
    label: 'Daily Challenges',
    description: 'Personal brain breaks with education-themed puzzles.',
    icon: Trophy,
    color: 'from-teacher-gold to-teacher-goldLight',
    bgColor: 'bg-teacher-gold/10',
    borderColor: 'border-teacher-gold/30',
    iconColor: 'text-teacher-gold',
  },
  {
    id: 'trivia',
    label: 'Teaching Trivia',
    description: 'Five quick questions about pedagogy and classroom culture.',
    icon: Lightbulb,
    color: 'from-teacher-terracotta to-teacher-terracottaLight',
    bgColor: 'bg-teacher-terracotta/10',
    borderColor: 'border-teacher-terracotta/30',
    iconColor: 'text-teacher-terracotta',
  },
  {
    id: 'crossword',
    label: 'Quick Crossword',
    description: 'A compact, education-themed crossword for a coffee break.',
    icon: BookOpen,
    color: 'from-teacher-chalk to-teacher-chalkLight',
    bgColor: 'bg-teacher-chalk/10',
    borderColor: 'border-teacher-chalk/30',
    iconColor: 'text-teacher-chalk',
  },
];

const forStudentTabs = [
  {
    id: 'classroom',
    label: 'Classroom Games',
    description: 'Projectable activities that turn lessons into engagement.',
    icon: GraduationCap,
    color: 'from-teacher-sage to-teacher-sageLight',
    bgColor: 'bg-teacher-sage/10',
    borderColor: 'border-teacher-sage/30',
    iconColor: 'text-teacher-sage',
  },
  {
    id: 'icebreakers',
    label: 'Icebreakers',
    description: 'Quick starters that build community in minutes.',
    icon: Users,
    color: 'from-teacher-plum to-teacher-plumLight',
    bgColor: 'bg-teacher-plum/10',
    borderColor: 'border-teacher-plum/30',
    iconColor: 'text-teacher-plum',
  },
];

const getConnectionsMeta = (puzzle) => {
  const wordToCategory = new Map();
  puzzle.categories.forEach((category, categoryIndex) => {
    category.words.forEach((word) => {
      wordToCategory.set(word, categoryIndex);
    });
  });
  return wordToCategory;
};

const ConnectionsGame = () => {
  const [puzzle, setPuzzle] = useState(() => withConnectionsColors(CONNECTIONS_PUZZLES[0]));
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDailyLoading, setIsDailyLoading] = useState(true);
  const [generationError, setGenerationError] = useState(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [dailyLoadMessage, setDailyLoadMessage] = useState(null);
  const [selectedWords, setSelectedWords] = useState([]);
  const [solvedCategoryIndexes, setSolvedCategoryIndexes] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [isResolving, setIsResolving] = useState(false);
  const [wordOrder, setWordOrder] = useState(() => shuffleArray(puzzle.categories.flatMap((category) => category.words)));
  const [feedback, setFeedback] = useState(null);
  const lastOutcomeRef = useRef(null);
  const hasInteractedRef = useRef(false);
  const isResolvingRef = useRef(false);
  const resolveTimerRef = useRef(null);

  const wordToCategory = useMemo(() => getConnectionsMeta(puzzle), [puzzle]);

  const solvedWords = useMemo(() => {
    const words = new Set();
    solvedCategoryIndexes.forEach((categoryIndex) => {
      puzzle.categories[categoryIndex].words.forEach((word) => words.add(word));
    });
    return words;
  }, [puzzle, solvedCategoryIndexes]);

  const mistakesRemaining = Math.max(0, MAX_CONNECTIONS_MISTAKES - mistakes);
  const isPuzzleSolved = solvedCategoryIndexes.length === puzzle.categories.length;
  const isPuzzleFailed = mistakesRemaining === 0 && !isPuzzleSolved;
  const isGameOver = isPuzzleSolved || isPuzzleFailed;

  const resetPuzzleState = useCallback((nextPuzzle) => {
    if (resolveTimerRef.current) {
      clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
    }
    isResolvingRef.current = false;
    setIsResolving(false);
    const coloredPuzzle = withConnectionsColors(nextPuzzle);
    const nextWords = coloredPuzzle.categories.flatMap((category) => category.words);
    setPuzzle(coloredPuzzle);
    setSelectedWords([]);
    setSolvedCategoryIndexes([]);
    setMistakes(0);
    setFeedback(null);
    setWordOrder(shuffleArray(nextWords));
    lastOutcomeRef.current = null;
  }, []);

  useEffect(() => () => {
    if (resolveTimerRef.current) {
      clearTimeout(resolveTimerRef.current);
    }
  }, []);

  const handleGeneratePuzzle = useCallback(async () => {
    if (isGenerating) return;
    hasInteractedRef.current = true;
    setIsGenerating(true);
    setGenerationError(null);
    setIsQuotaExceeded(false);

    try {
      const response = await teacherAPI.generateConnectionsPuzzle({
        topic: topic.trim() || undefined,
        force: true,
      });
      const nextPuzzle = response?.data;
      if (!nextPuzzle?.categories?.length) {
        throw new Error('No puzzle returned');
      }
      resetPuzzleState(nextPuzzle);
    } catch (error) {
      console.error('Connections generation failed:', error);
      const quotaExceeded = isQuotaError(error);
      if (quotaExceeded) {
        setIsQuotaExceeded(true);
        setGenerationError(error.message || 'You are out of credits for AI generation.');
        return;
      }
      resetPuzzleState(pickLocalConnectionsPuzzle());
      setGenerationError('AI is taking a break — here is a fresh local puzzle.');
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, resetPuzzleState, topic]);

  useEffect(() => {
    let isMounted = true;

    const loadDailyPuzzle = async () => {
      setIsDailyLoading(true);
      setDailyLoadMessage(null);

      try {
        const response = await teacherAPI.generateConnectionsPuzzle({});
        const nextPuzzle = response?.data;
        if (!nextPuzzle?.categories?.length) {
          throw new Error('Daily puzzle missing');
        }
        if (!hasInteractedRef.current && isMounted) {
          resetPuzzleState(nextPuzzle);
        }
      } catch (error) {
        console.error('Daily connections load failed:', error);
        if (!hasInteractedRef.current && isMounted) {
          resetPuzzleState(pickLocalConnectionsPuzzle());
        }
        if (isMounted) {
          setDailyLoadMessage('Could not load the daily puzzle.');
        }
      } finally {
        if (isMounted) {
          setIsDailyLoading(false);
        }
      }
    };

    void loadDailyPuzzle();

    return () => {
      isMounted = false;
    };
  }, [resetPuzzleState]);

  const handleShuffle = () => {
    const remainingWords = wordOrder.filter((word) => !solvedWords.has(word));
    const shuffledRemaining = shuffleArray(remainingWords);
    const solvedInOrder = wordOrder.filter((word) => solvedWords.has(word));
    setWordOrder([...shuffledRemaining, ...solvedInOrder]);
  };

  const evaluateSelection = useCallback((selection) => {
    const categoryCounts = new Map();
    selection.forEach((word) => {
      const categoryIndex = wordToCategory.get(word);
      categoryCounts.set(categoryIndex, (categoryCounts.get(categoryIndex) || 0) + 1);
    });

    const [[categoryIndex, count]] = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]);

    if (count === selection.length && !solvedCategoryIndexes.includes(categoryIndex)) {
      setSolvedCategoryIndexes((prev) => [...prev, categoryIndex]);
      setFeedback({ type: 'success', message: `Nice! You found \"${puzzle.categories[categoryIndex].name}.\"` });
      return;
    }

    const nearMiss = count === selection.length - 1;
    setMistakes((prev) => prev + 1);
    setFeedback({
      type: nearMiss ? 'warning' : 'error',
      message: nearMiss
        ? 'So close — you had 3 from the same group.'
        : 'Not quite. Try a different combination.',
    });
  }, [puzzle.categories, solvedCategoryIndexes, wordToCategory]);

  const handleWordToggle = (word) => {
    if (isGameOver || solvedWords.has(word) || isResolvingRef.current) return;

    setSelectedWords((prev) => {
      if (prev.includes(word)) {
        return prev.filter((item) => item !== word);
      }

      if (prev.length >= 4) return prev;

      const nextSelection = [...prev, word];
      if (nextSelection.length === 4) {
        isResolvingRef.current = true;
        setIsResolving(true);
        evaluateSelection(nextSelection);
        if (resolveTimerRef.current) {
          clearTimeout(resolveTimerRef.current);
        }
        resolveTimerRef.current = setTimeout(() => {
          isResolvingRef.current = false;
          setIsResolving(false);
          resolveTimerRef.current = null;
        }, 200);
        return [];
      }
      return nextSelection;
    });
  };

  useEffect(() => {
    if (!isPuzzleSolved || lastOutcomeRef.current === 'solved') return;
    lastOutcomeRef.current = 'solved';
    setFeedback({ type: 'success', message: 'Puzzle complete! You solved all four groups.' });
  }, [isPuzzleSolved]);

  useEffect(() => {
    if (!isPuzzleFailed || lastOutcomeRef.current === 'failed') return;
    lastOutcomeRef.current = 'failed';
    setFeedback({ type: 'error', message: 'Out of attempts. Generate a new puzzle to try again.' });
  }, [isPuzzleFailed]);

  const solvedCategories = solvedCategoryIndexes.map((categoryIndex) => puzzle.categories[categoryIndex]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden teacher-card p-6 space-y-5 border-2 border-teacher-gold/20"
    >
      {/* Subtle decorative gradient */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-teacher-gold/10 via-transparent to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-teacher-gold/20 to-teacher-goldLight/15 text-teacher-ink text-xs font-bold border border-teacher-gold/30">
            <Trophy className="w-4 h-4 text-teacher-gold" />
            Connections: Teacher Edition
            <span className="ml-1 px-2 py-0.5 rounded-full bg-teacher-gold/20 text-[10px] uppercase tracking-wide">Daily</span>
          </div>
          <h3 className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink">
            {puzzle.title}
          </h3>
          <p className="text-sm text-teacher-inkLight mt-1 max-w-2xl">
            Group the 16 words into 4 hidden categories. Select four words to submit a guess.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink min-w-[112px]">
              <div className="text-xs uppercase tracking-wide text-teacher-inkLight/70">Mistakes Left</div>
              <div className="mt-0.5 font-semibold text-teacher-ink">{mistakesRemaining}</div>
            </div>
            <button
              type="button"
              onClick={handleGeneratePuzzle}
              disabled={isGenerating}
              className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-4 py-2.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating…' : 'Generate New Game'}
            </button>
          </div>

          <div className="w-full lg:w-[260px]">
            <input
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Optional topic (e.g., fractions)"
              className="w-full rounded-xl border border-teacher-ink/15 bg-white px-3 py-2 text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/40"
            />
          </div>

          {generationError && !isQuotaExceeded ? (
            <GenerationErrorMessage message={generationError} />
          ) : isDailyLoading ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              Loading daily puzzle…
            </p>
          ) : dailyLoadMessage ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              {dailyLoadMessage}
            </p>
          ) : null}
        </div>
      </div>

      {isQuotaExceeded && (
        <QuotaExceededBanner
          message={generationError}
          onDismiss={() => {
            setIsQuotaExceeded(false);
            setGenerationError(null);
          }}
        />
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-teacher-sage/15 border-teacher-sage/30 text-teacher-ink'
              : feedback.type === 'warning'
                ? 'bg-teacher-gold/15 border-teacher-gold/30 text-teacher-ink'
                : 'bg-teacher-terracotta/10 border-teacher-terracotta/30 text-teacher-ink'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {solvedCategories.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {solvedCategories.map((category) => (
            <div
              key={category.name}
              className={`rounded-2xl border px-4 py-3 ${category.color}`}
            >
              <div className="text-xs font-semibold uppercase tracking-wide opacity-80">Solved</div>
              <div className="mt-1 font-semibold">{category.name}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {category.words.map((word) => (
                  <span
                    key={word}
                    className="px-2.5 py-1 rounded-lg bg-white/70 text-xs font-medium border border-black/5"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs text-teacher-inkLight">
            Pick four related words. Words disappear when a group is solved.
          </div>
          <button
            type="button"
            onClick={handleShuffle}
            disabled={isGameOver || isResolving}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teacher-chalk hover:text-teacher-ink disabled:opacity-40"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {wordOrder
            .filter((word) => !solvedWords.has(word))
            .map((word, index) => {
              const isSelected = selectedWords.includes(word);
              return (
                <motion.button
                  key={word}
                  type="button"
                  onClick={() => handleWordToggle(word)}
                  disabled={isGameOver || isResolving}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.02 }}
                  whileHover={!isGameOver && !isResolving ? { scale: 1.03, y: -3 } : {}}
                  whileTap={!isGameOver && !isResolving ? { scale: 0.97 } : {}}
                  className={`min-h-[68px] rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-all ${
                    isSelected
                      ? 'bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white border-teacher-chalk shadow-lg shadow-teacher-chalk/25'
                      : 'bg-white text-teacher-ink border-teacher-ink/15 hover:border-teacher-gold/50 hover:shadow-md hover:bg-teacher-gold/5'
                  } ${isGameOver || isResolving ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {word}
                </motion.button>
              );
            })}
        </div>
      </div>

      {isPuzzleFailed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border-2 border-teacher-terracotta/40 bg-gradient-to-br from-teacher-terracotta/10 to-teacher-coral/10 px-5 py-4 text-sm text-teacher-ink"
        >
          <div className="font-bold text-teacher-terracotta">The correct groups were:</div>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            {puzzle.categories.map((category, idx) => (
              <div key={category.name} className={`rounded-xl border-2 px-4 py-3 ${CONNECTIONS_CATEGORY_COLORS[idx]}`}>
                <div className="text-xs font-bold uppercase tracking-wide opacity-80">{category.name}</div>
                <div className="mt-1 text-sm font-medium">{category.words.join(', ')}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

const parseVocabulary = (text) => {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, index) => {
    const separatorIndex = line.search(/[-:]/);
    if (separatorIndex === -1) {
      return {
        id: index,
        term: line,
        definition: `Definition for ${line}`,
      };
    }

    const term = line.slice(0, separatorIndex).trim();
    const definition = line.slice(separatorIndex + 1).trim();

    return {
      id: index,
      term: term || `Term ${index + 1}`,
      definition: definition || term || `Definition ${index + 1}`,
    };
  });
};

const buildMatchCards = (entries) => {
  const cards = entries.flatMap((entry) => ([
    {
      id: `term-${entry.id}`,
      pairId: entry.id,
      type: 'term',
      label: entry.term,
    },
    {
      id: `definition-${entry.id}`,
      pairId: entry.id,
      type: 'definition',
      label: entry.definition,
    },
  ]));
  return shuffleArray(cards);
};

const entriesToText = (entries) => (
  entries.map((entry) => `${entry.term} - ${entry.definition}`).join('\n')
);

const VocabularyMatchGame = () => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [inputText, setInputText] = useState(DEFAULT_VOCAB);
  const [entries, setEntries] = useState(() => parseVocabulary(DEFAULT_VOCAB));
  const [cards, setCards] = useState(() => buildMatchCards(parseVocabulary(DEFAULT_VOCAB)));
  const [matchedPairIds, setMatchedPairIds] = useState(new Set());
  const [flippedCardIds, setFlippedCardIds] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [isResolving, setIsResolving] = useState(false);
  const timeoutRef = useRef(null);

  const totalPairs = entries.length;
  const matches = matchedPairIds.size;
  const isComplete = matches === totalPairs && totalPairs > 0;

  useEffect(() => () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  const resetGameWithEntries = useCallback((nextEntries) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setEntries(nextEntries);
    setCards(buildMatchCards(nextEntries));
    setMatchedPairIds(new Set());
    setFlippedCardIds([]);
    setAttempts(0);
    setIsResolving(false);
  }, []);

  const handleStart = () => {
    const parsed = parseVocabulary(inputText);
    if (parsed.length < 2) {
      return;
    }
    resetGameWithEntries(parsed);
  };

  const handleUseSample = () => {
    setInputText(DEFAULT_VOCAB);
    resetGameWithEntries(parseVocabulary(DEFAULT_VOCAB));
  };

  const handleGenerateVocabulary = useCallback(async () => {
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setGenerationError('Enter a topic to generate vocabulary.');
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    setIsQuotaExceeded(false);

    try {
      const response = await teacherAPI.generateVocabularyList({
        topic: trimmedTopic,
        count: Math.min(8, Math.max(6, entries.length)),
      });
      const aiEntries = response?.data?.entries;

      if (!aiEntries || aiEntries.length < 4) {
        throw new Error('AI did not return enough entries');
      }

      const nextEntries = aiEntries.map((entry, index) => ({
        id: index,
        term: entry.term,
        definition: entry.definition,
      }));

      setInputText(entriesToText(nextEntries));
      resetGameWithEntries(nextEntries);
    } catch (error) {
      console.error('Vocabulary generation failed:', error);
      const quotaExceeded = isQuotaError(error);
      if (quotaExceeded) {
        setIsQuotaExceeded(true);
        setGenerationError(error.message || 'You are out of credits for AI generation.');
      } else {
        setGenerationError('Could not generate vocabulary right now.');
      }
    } finally {
      setIsGenerating(false);
    }
  }, [entries.length, resetGameWithEntries, topic]);

  const handleCardClick = (card) => {
    if (isResolving || matchedPairIds.has(card.pairId) || flippedCardIds.includes(card.id)) {
      return;
    }

    const nextFlipped = [...flippedCardIds, card.id];
    setFlippedCardIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [firstId, secondId] = nextFlipped;
    const firstCard = cards.find((item) => item.id === firstId);
    const secondCard = cards.find((item) => item.id === secondId);

    if (!firstCard || !secondCard) return;

    setAttempts((prev) => prev + 1);
    setIsResolving(true);

    const isMatch = firstCard.pairId === secondCard.pairId && firstCard.type !== secondCard.type;

    timeoutRef.current = setTimeout(() => {
      if (isMatch) {
        setMatchedPairIds((prev) => new Set(prev).add(firstCard.pairId));
      }
      setFlippedCardIds([]);
      setIsResolving(false);
    }, isMatch ? 450 : 750);
  };

  const visibleCardIds = useMemo(() => new Set(flippedCardIds), [flippedCardIds]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden teacher-card p-6 space-y-6 border-2 border-teacher-sage/20"
    >
      {/* Decorative gradient */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-teacher-sage/10 via-transparent to-transparent rounded-br-full pointer-events-none" />

      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-teacher-sage/20 to-teacher-sageLight/15 text-teacher-ink text-xs font-bold border border-teacher-sage/30">
            <GraduationCap className="w-4 h-4 text-teacher-sage" />
            Classroom Vocabulary Game
            <span className="ml-1 px-2 py-0.5 rounded-full bg-teacher-sage/20 text-[10px] uppercase tracking-wide">Project</span>
          </div>
          <h3 className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink">
            Lesson → Matching Game
          </h3>
          <p className="text-sm text-teacher-inkLight mt-1 max-w-2xl">
            Paste your own vocabulary and definitions. Orbit Learn instantly turns it into a matching activity you can project.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl border-2 border-teacher-sage/30 bg-gradient-to-br from-teacher-sage/10 to-white text-sm text-teacher-ink min-w-[100px]">
            <div className="text-xs font-semibold uppercase tracking-wide text-teacher-sage">Matches</div>
            <div className="mt-1 text-lg font-bold text-teacher-ink">{matches}/{totalPairs}</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl border-2 border-teacher-ink/10 bg-white text-sm text-teacher-ink min-w-[100px]">
            <div className="text-xs font-semibold uppercase tracking-wide text-teacher-inkLight/70">Attempts</div>
            <div className="mt-1 text-lg font-bold text-teacher-ink">{attempts}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,360px)_1fr] gap-5">
        <div className="rounded-2xl border border-teacher-ink/10 bg-white p-4 space-y-3">
          <div className="rounded-xl border border-teacher-ink/10 bg-teacher-paper/60 p-3 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-teacher-inkLight/70">
              Generate With AI
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Topic (e.g., photosynthesis)"
                className="w-full rounded-xl border border-teacher-ink/15 bg-white px-3 py-2 text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/40"
              />
              <button
                type="button"
                onClick={handleGenerateVocabulary}
                disabled={isGenerating}
                className="teacher-btn-primary inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating ? 'Generating…' : 'Generate'}
              </button>
            </div>
            {generationError && !isQuotaExceeded && (
              <GenerationErrorMessage message={generationError} />
            )}
          </div>

          {isQuotaExceeded && (
            <QuotaExceededBanner
              message={generationError}
              onDismiss={() => {
                setIsQuotaExceeded(false);
                setGenerationError(null);
              }}
            />
          )}

          <label className="text-sm font-semibold text-teacher-ink" htmlFor="vocab-input">
            Vocabulary List
          </label>
          <p className="text-xs text-teacher-inkLight">
            One term per line. Add a definition after a dash or colon.
          </p>
          <textarea
            id="vocab-input"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            className="w-full min-h-[220px] rounded-xl border border-teacher-ink/15 bg-teacher-paper/40 px-3 py-2 text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/40"
            placeholder="term - definition"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleStart} className="teacher-btn-primary text-sm px-4 py-2.5">
              Build Game
            </button>
            <button type="button" onClick={handleUseSample} className="teacher-btn-secondary text-sm px-4 py-2.5">
              Use Sample
            </button>
          </div>
          <div className="rounded-xl border border-dashed border-teacher-ink/15 bg-teacher-paper/40 px-3 py-2 text-xs text-teacher-inkLight">
            Tip: Paste vocabulary from an Orbit Learn lesson to generate a game in seconds.
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-teacher-inkLight">
            <div>Flip two cards. Match each term with its definition.</div>
            {isComplete && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teacher-sage/15 text-teacher-ink font-semibold border border-teacher-sage/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Complete
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3">
            {cards.map((card, index) => {
              const isMatched = matchedPairIds.has(card.pairId);
              const isVisible = isMatched || visibleCardIds.has(card.id);

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  onClick={() => handleCardClick(card)}
                  disabled={isResolving || isMatched}
                  initial={{ opacity: 0, rotateY: 180 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={!isResolving && !isMatched ? { scale: 1.02, y: -4 } : {}}
                  whileTap={!isResolving && !isMatched ? { scale: 0.98 } : {}}
                  className={`min-h-[125px] rounded-2xl border-2 p-4 text-left transition-all ${
                    isMatched
                      ? 'bg-gradient-to-br from-teacher-sage/20 to-teacher-sageLight/15 border-teacher-sage/40 text-teacher-ink shadow-md'
                      : isVisible
                        ? 'bg-white border-teacher-chalk/50 text-teacher-ink shadow-lg shadow-teacher-chalk/15'
                        : 'bg-gradient-to-br from-teacher-paper to-white border-teacher-ink/15 text-teacher-inkLight hover:border-teacher-sage/40 hover:shadow-md'
                  } ${isResolving ? 'cursor-wait' : 'cursor-pointer'}`}
                >
                  {isVisible ? (
                    <div className="flex flex-col gap-2">
                      <div className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${
                        card.type === 'term' ? 'text-teacher-chalk' : 'text-teacher-gold'
                      }`}>
                        <span className={`p-1 rounded ${card.type === 'term' ? 'bg-teacher-chalk/10' : 'bg-teacher-gold/15'}`}>
                          {card.type === 'term' ? <BookOpen className="w-3 h-3" /> : <Lightbulb className="w-3 h-3" />}
                        </span>
                        {card.type === 'term' ? 'Term' : 'Definition'}
                      </div>
                      <div className="text-sm font-semibold text-teacher-ink leading-snug">
                        {card.label}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center gap-1">
                      <span className="text-4xl font-black text-teacher-ink/20">?</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-teacher-ink/30">Flip</span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const IcebreakerGenerator = () => {
  const [activeCategory, setActiveCategory] = useState(icebreakerCategories[0].id);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [promptCount, setPromptCount] = useState(0);
  const [aiPromptsByCategory, setAiPromptsByCategory] = useState({});
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);
  const [isRefreshingPrompts, setIsRefreshingPrompts] = useState(false);
  const [promptError, setPromptError] = useState(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);

  const prompts = aiPromptsByCategory[activeCategory] || ICEBREAKER_PROMPTS[activeCategory];
  const promptsRef = useRef(prompts);
  const currentPromptRef = useRef(currentPrompt);

  useEffect(() => {
    promptsRef.current = prompts;
  }, [prompts]);

  useEffect(() => {
    currentPromptRef.current = currentPrompt;
  }, [currentPrompt]);

  const loadPrompts = useCallback(async (categoryId, { force = false } = {}) => {
    if (!force && aiPromptsByCategory[categoryId]) {
      return aiPromptsByCategory[categoryId];
    }

    setIsLoadingPrompts(true);
    setPromptError(null);
    setIsQuotaExceeded(false);

    try {
      const response = await teacherAPI.generateIcebreakerPrompts({
        category: categoryId,
        force: force || undefined,
      });
      const nextPrompts = response?.data?.prompts;
      if (!nextPrompts || nextPrompts.length < 3) {
        throw new Error('Not enough prompts returned');
      }

      setAiPromptsByCategory((prev) => ({
        ...prev,
        [categoryId]: nextPrompts,
      }));

      return nextPrompts;
    } catch (error) {
      console.error('Icebreaker generation failed:', error);
      const quotaExceeded = isQuotaError(error);
      const fallbackPrompts = aiPromptsByCategory[categoryId] || ICEBREAKER_PROMPTS[categoryId];
      if (quotaExceeded) {
        setIsQuotaExceeded(true);
        setPromptError(error.message || 'You are out of credits for AI generation.');
      } else {
        setPromptError('Using built-in prompts for now.');
      }
      return fallbackPrompts;
    } finally {
      setIsLoadingPrompts(false);
    }
  }, [aiPromptsByCategory]);

  const generatePrompt = useCallback(() => {
    const promptList = promptsRef.current;
    if (!promptList || promptList.length === 0) return;

    const previous = currentPromptRef.current;
    let next = promptList[Math.floor(Math.random() * promptList.length)];
    if (promptList.length > 1 && next === previous) {
      next = promptList[(promptList.indexOf(next) + 1) % promptList.length];
    }

    currentPromptRef.current = next;
    setCurrentPrompt(next);
    setPromptCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    loadPrompts(activeCategory);
  }, [activeCategory, loadPrompts]);

  useEffect(() => {
    currentPromptRef.current = '';
    setCurrentPrompt('');
    generatePrompt();
  }, [activeCategory, generatePrompt]);

  const handleRefreshPrompts = useCallback(async () => {
    if (isRefreshingPrompts) return;
    setIsRefreshingPrompts(true);
    try {
      await loadPrompts(activeCategory, { force: true });
    } finally {
      setIsRefreshingPrompts(false);
    }
  }, [activeCategory, isRefreshingPrompts, loadPrompts]);

  const activeMeta = icebreakerCategories.find((category) => category.id === activeCategory);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden teacher-card p-6 space-y-5 border-2 border-teacher-plum/20"
    >
      {/* Decorative gradient */}
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-teacher-plum/10 via-transparent to-transparent rounded-tl-full pointer-events-none" />

      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-teacher-plum/20 to-teacher-plumLight/15 text-teacher-ink text-xs font-bold border border-teacher-plum/30">
            <Users className="w-4 h-4 text-teacher-plum" />
            Random Icebreaker Generator
            <span className="ml-1 px-2 py-0.5 rounded-full bg-teacher-plum/20 text-[10px] uppercase tracking-wide">Quick</span>
          </div>
          <h3 className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink">
            Warm-Up In Seconds
          </h3>
          <p className="text-sm text-teacher-inkLight mt-1 max-w-2xl">
            Pick a format, tap generate, and you have a discussion starter or quick community-builder ready to go.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl border-2 border-teacher-plum/30 bg-gradient-to-br from-teacher-plum/10 to-white text-sm text-teacher-ink min-w-[120px]">
            <div className="text-xs font-semibold uppercase tracking-wide text-teacher-plum">Generated</div>
            <div className="mt-1 text-lg font-bold text-teacher-ink">{promptCount}</div>
          </div>
          <motion.button
            type="button"
            onClick={handleRefreshPrompts}
            disabled={isLoadingPrompts || isRefreshingPrompts}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-teacher-plum/30 bg-white text-xs font-bold text-teacher-plum hover:bg-teacher-plum/5 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${(isLoadingPrompts || isRefreshingPrompts) ? 'animate-spin' : ''}`} />
            {isRefreshingPrompts ? 'Refreshing…' : 'New Prompts'}
          </motion.button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {icebreakerCategories.map((category) => {
          const Icon = category.icon;
          const isActive = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-teacher-chalk text-white border-teacher-ink shadow-teacher'
                  : 'bg-white text-teacher-ink border-teacher-ink/10 hover:border-teacher-chalk/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {category.label}
              <span className={`text-[11px] px-2 py-0.5 rounded-full border ${
                isActive ? 'bg-white/15 border-white/20' : 'bg-teacher-paper border-teacher-ink/10 text-teacher-inkLight'
              }`}>
                {category.duration}
              </span>
            </button>
          );
        })}
      </div>

      <motion.div
        key={currentPrompt}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-3xl border-2 border-teacher-plum/25 bg-gradient-to-br from-white via-teacher-plum/5 to-teacher-plumLight/10 p-8 overflow-hidden"
      >
        {/* Decorative sparkles */}
        <Sparkles className="absolute top-4 right-4 w-6 h-6 text-teacher-plum/20" />
        <Star className="absolute bottom-4 left-4 w-5 h-5 text-teacher-gold/20" />

        {isQuotaExceeded && (
          <div className="relative mb-4">
            <QuotaExceededBanner
              message={promptError}
              onDismiss={() => {
                setIsQuotaExceeded(false);
                setPromptError(null);
              }}
            />
          </div>
        )}

        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            {(isLoadingPrompts || (promptError && !isQuotaExceeded)) && (
              <div className="text-xs text-teacher-inkLight mb-2">
                {isLoadingPrompts ? 'Loading fresh prompts…' : promptError}
              </div>
            )}
            <div className="text-xs font-bold uppercase tracking-wider text-teacher-plum/70">Current Prompt</div>
            <motion.div
              key={currentPrompt}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink max-w-3xl leading-relaxed"
            >
              {currentPrompt}
            </motion.div>
            {activeMeta && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-plum/15 text-teacher-plum text-xs font-bold border border-teacher-plum/25">
                <Timer className="w-4 h-4" />
                {activeMeta.duration}
              </div>
            )}
          </div>
          <motion.button
            type="button"
            onClick={generatePrompt}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center justify-center gap-2 text-sm font-bold px-6 py-4 rounded-2xl bg-gradient-to-r from-teacher-plum to-teacher-plumLight text-white shadow-lg shadow-teacher-plum/25 hover:shadow-xl hover:shadow-teacher-plum/30 transition-shadow"
          >
            <Sparkles className="w-5 h-5" />
            Generate
          </motion.button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-2xl border-2 border-teacher-plum/15 bg-gradient-to-br from-white to-teacher-plum/5 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-teacher-ink">
            <span className="p-1.5 rounded-lg bg-teacher-plum/10">
              <GraduationCap className="w-4 h-4 text-teacher-plum" />
            </span>
            Projector-Friendly
          </div>
          <div className="text-xs text-teacher-inkLight mt-2">Large prompts and minimal controls for quick projection.</div>
        </div>
        <div className="rounded-2xl border-2 border-teacher-plum/15 bg-gradient-to-br from-white to-teacher-gold/5 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-teacher-ink">
            <span className="p-1.5 rounded-lg bg-teacher-gold/15">
              <Zap className="w-4 h-4 text-teacher-gold" />
            </span>
            No Prep Required
          </div>
          <div className="text-xs text-teacher-inkLight mt-2">Perfect for the 90 seconds before the bell or after lunch.</div>
        </div>
        <div className="rounded-2xl border-2 border-teacher-plum/15 bg-gradient-to-br from-white to-teacher-sage/5 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-teacher-ink">
            <span className="p-1.5 rounded-lg bg-teacher-sage/15">
              <Users className="w-4 h-4 text-teacher-sage" />
            </span>
            Community First
          </div>
          <div className="text-xs text-teacher-inkLight mt-2">Prompts focus on connection, not competition.</div>
        </div>
      </div>
    </motion.div>
  );
};

const FALLBACK_TRIVIA = {
  title: 'Classroom Wisdom',
  theme: 'Teaching Best Practices',
  questions: [
    {
      question: 'What does "scaffolding" mean in educational terms?',
      options: [
        'Building furniture for classrooms',
        'Providing temporary support structures for learning',
        'Creating lesson plan outlines',
        'Organizing student desks',
      ],
      correctIndex: 1,
      explanation: 'Scaffolding refers to temporary instructional support that helps students achieve learning goals they couldn\'t reach independently.',
    },
    {
      question: 'The "Zone of Proximal Development" was introduced by which theorist?',
      options: ['Jean Piaget', 'Lev Vygotsky', 'John Dewey', 'Maria Montessori'],
      correctIndex: 1,
      explanation: 'Vygotsky\'s ZPD describes the space between what a learner can do independently and what they can achieve with guidance.',
    },
    {
      question: 'What is a "formative assessment"?',
      options: [
        'A final exam at the end of a unit',
        'An ongoing assessment during learning',
        'A standardized state test',
        'A student self-evaluation',
      ],
      correctIndex: 1,
      explanation: 'Formative assessments are low-stakes checks during instruction that help teachers adjust their teaching in real-time.',
    },
    {
      question: 'What does IEP stand for?',
      options: [
        'Individual Education Plan',
        'Integrated Educational Program',
        'Inclusive Education Policy',
        'Instructional Evaluation Process',
      ],
      correctIndex: 0,
      explanation: 'An IEP is a legal document that outlines specialized instruction and services for students with disabilities.',
    },
    {
      question: 'Which teaching strategy involves students teaching each other?',
      options: ['Direct instruction', 'Peer tutoring', 'Lecture method', 'Rote learning'],
      correctIndex: 1,
      explanation: 'Peer tutoring leverages student collaboration and can benefit both the tutor and tutee.',
    },
  ],
};

const TeacherTriviaGame = () => {
  const [trivia, setTrivia] = useState(FALLBACK_TRIVIA);
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDailyLoading, setIsDailyLoading] = useState(true);
  const [generationError, setGenerationError] = useState(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [dailyLoadMessage, setDailyLoadMessage] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(new Set());
  const hasInteractedRef = useRef(false);

  const currentQuestion = trivia.questions[currentQuestionIndex];
  const isGameComplete = answeredQuestions.size === trivia.questions.length;
  const hasAnswered = answeredQuestions.has(currentQuestionIndex);

  const resetGame = useCallback((nextTrivia) => {
    setTrivia(nextTrivia);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setCorrectCount(0);
    setAnsweredQuestions(new Set());
  }, []);

  const handleGenerateTrivia = useCallback(async () => {
    if (isGenerating) return;
    hasInteractedRef.current = true;
    setIsGenerating(true);
    setGenerationError(null);
    setIsQuotaExceeded(false);

    try {
      const response = await teacherAPI.generateTrivia({
        topic: topic.trim() || undefined,
        force: true,
      });
      const nextTrivia = response?.data;
      if (!nextTrivia?.questions?.length) {
        throw new Error('No trivia returned');
      }
      resetGame(nextTrivia);
    } catch (error) {
      console.error('Trivia generation failed:', error);
      const quotaExceeded = isQuotaError(error);
      if (quotaExceeded) {
        setIsQuotaExceeded(true);
        setGenerationError(error.message || 'You are out of credits for AI generation.');
        return;
      }
      resetGame(FALLBACK_TRIVIA);
      setGenerationError('AI is taking a break — here\'s a backup quiz.');
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, resetGame, topic]);

  useEffect(() => {
    let isMounted = true;

    const loadDailyTrivia = async () => {
      setIsDailyLoading(true);
      setDailyLoadMessage(null);

      try {
        const response = await teacherAPI.generateTrivia({});
        const nextTrivia = response?.data;
        if (!nextTrivia?.questions?.length) {
          throw new Error('Daily trivia missing');
        }
        if (!hasInteractedRef.current && isMounted) {
          resetGame(nextTrivia);
        }
      } catch (error) {
        console.error('Daily trivia load failed:', error);
        if (!hasInteractedRef.current && isMounted) {
          resetGame(FALLBACK_TRIVIA);
        }
        if (isMounted) {
          setDailyLoadMessage('Could not load the daily trivia.');
        }
      } finally {
        if (isMounted) {
          setIsDailyLoading(false);
        }
      }
    };

    void loadDailyTrivia();

    return () => {
      isMounted = false;
    };
  }, [resetGame]);

  const handleSelectAnswer = (index) => {
    if (hasAnswered) return;
    setSelectedAnswer(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null || hasAnswered) return;
    const isCorrect = selectedAnswer === currentQuestion.correctIndex;
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    }
    setAnsweredQuestions((prev) => new Set(prev).add(currentQuestionIndex));
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < trivia.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const handlePlayAgain = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setCorrectCount(0);
    setAnsweredQuestions(new Set());
  };

  const answerLabels = ['A', 'B', 'C', 'D'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden teacher-card p-6 space-y-5 border-2 border-teacher-terracotta/20"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-teacher-terracotta/10 via-transparent to-transparent rounded-bl-full pointer-events-none" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-teacher-terracotta/20 to-teacher-coral/15 text-teacher-ink text-xs font-bold border border-teacher-terracotta/30">
            <Lightbulb className="w-4 h-4 text-teacher-terracotta" />
            Teaching Trivia
            <span className="ml-1 px-2 py-0.5 rounded-full bg-teacher-terracotta/20 text-[10px] uppercase tracking-wide">Daily</span>
          </div>
          <h3 className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink">
            {trivia.title}
          </h3>
          <p className="text-sm text-teacher-inkLight mt-1 max-w-2xl">
            {trivia.theme} — Test your knowledge with 5 quick questions about teaching and education.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink min-w-[112px]">
              <div className="text-xs uppercase tracking-wide text-teacher-inkLight/70">Score</div>
              <div className="mt-0.5 font-semibold text-teacher-ink">{correctCount}/{trivia.questions.length}</div>
            </div>
            <button
              type="button"
              onClick={handleGenerateTrivia}
              disabled={isGenerating}
              className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-4 py-2.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating…' : 'New Trivia'}
            </button>
          </div>

          <div className="w-full lg:w-[260px]">
            <input
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Optional topic (e.g., assessment)"
              className="w-full rounded-xl border border-teacher-ink/15 bg-white px-3 py-2 text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/40"
            />
          </div>

          {generationError && !isQuotaExceeded ? (
            <GenerationErrorMessage message={generationError} />
          ) : isDailyLoading ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              Loading daily trivia…
            </p>
          ) : dailyLoadMessage ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              {dailyLoadMessage}
            </p>
          ) : null}
        </div>
      </div>

      {isQuotaExceeded && (
        <QuotaExceededBanner
          message={generationError}
          onDismiss={() => {
            setIsQuotaExceeded(false);
            setGenerationError(null);
          }}
        />
      )}

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-2">
        {trivia.questions.map((_, index) => {
          const isAnswered = answeredQuestions.has(index);
          const isCurrent = index === currentQuestionIndex;
          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                if (isAnswered) {
                  setCurrentQuestionIndex(index);
                  setSelectedAnswer(null);
                  setShowExplanation(true);
                }
              }}
              className={`w-3 h-3 rounded-full transition-all ${
                isCurrent
                  ? 'bg-teacher-terracotta scale-125'
                  : isAnswered
                    ? 'bg-teacher-sage cursor-pointer hover:scale-110'
                    : 'bg-teacher-ink/20'
              }`}
            />
          );
        })}
      </div>

      {isGameComplete ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border-2 border-teacher-terracotta/30 bg-gradient-to-br from-teacher-terracotta/10 to-teacher-coral/10 p-8 text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-teacher-gold to-teacher-goldLight mb-4">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h4 className="text-2xl font-display font-bold text-teacher-ink">Trivia Complete!</h4>
          <p className="text-lg text-teacher-inkLight mt-2">
            You scored <span className="font-bold text-teacher-terracotta">{correctCount}</span> out of <span className="font-bold">{trivia.questions.length}</span>
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border-2 border-teacher-ink/15 text-sm font-semibold text-teacher-ink hover:border-teacher-terracotta/30 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={handleGenerateTrivia}
              disabled={isGenerating}
              className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-5 py-3 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              New Trivia
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border-2 border-teacher-terracotta/20 bg-gradient-to-br from-white to-teacher-terracotta/5 p-6"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-teacher-terracotta/70 mb-3">
              <HelpCircle className="w-4 h-4" />
              Question {currentQuestionIndex + 1} of {trivia.questions.length}
            </div>
            <h4 className="text-lg md:text-xl font-display font-bold text-teacher-ink leading-relaxed">
              {currentQuestion.question}
            </h4>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === currentQuestion.correctIndex;
              const showResult = showExplanation;

              let buttonStyle = 'bg-white text-teacher-ink border-teacher-ink/15 hover:border-teacher-terracotta/40 hover:shadow-md';
              if (isSelected && !showResult) {
                buttonStyle = 'bg-gradient-to-br from-teacher-terracotta to-teacher-coral text-white border-teacher-terracotta shadow-lg';
              } else if (showResult && isCorrect) {
                buttonStyle = 'bg-gradient-to-br from-teacher-sage to-teacher-sageLight text-white border-teacher-sage shadow-lg';
              } else if (showResult && isSelected && !isCorrect) {
                buttonStyle = 'bg-gradient-to-br from-teacher-terracotta/80 to-teacher-coral/80 text-white border-teacher-terracotta/60';
              }

              return (
                <motion.button
                  key={index}
                  type="button"
                  onClick={() => handleSelectAnswer(index)}
                  disabled={hasAnswered}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={!hasAnswered ? { scale: 1.02, y: -2 } : {}}
                  whileTap={!hasAnswered ? { scale: 0.98 } : {}}
                  className={`relative flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all ${buttonStyle} ${hasAnswered ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isSelected && !showResult
                      ? 'bg-white/20 text-white'
                      : showResult && isCorrect
                        ? 'bg-white/20 text-white'
                        : 'bg-teacher-ink/10 text-teacher-ink'
                  }`}>
                    {answerLabels[index]}
                  </span>
                  <span className="font-medium leading-snug pt-1">{option}</span>
                  {showResult && isCorrect && (
                    <CheckCircle2 className="absolute top-4 right-4 w-5 h-5 text-white" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="absolute top-4 right-4 w-5 h-5 text-white" />
                  )}
                </motion.button>
              );
            })}
          </div>

          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border-2 border-teacher-sage/30 bg-gradient-to-br from-teacher-sage/10 to-teacher-sageLight/10 p-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-teacher-sage mb-2">
                <Lightbulb className="w-4 h-4" />
                Explanation
              </div>
              <p className="text-sm text-teacher-ink leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </motion.div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="text-sm text-teacher-inkLight">
              {hasAnswered
                ? selectedAnswer === currentQuestion.correctIndex
                  ? '✓ Correct!'
                  : '✗ Not quite'
                : 'Select an answer'}
            </div>
            {!hasAnswered ? (
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null}
                className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-5 py-2.5 disabled:opacity-40"
              >
                Submit Answer
              </button>
            ) : currentQuestionIndex < trivia.questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-5 py-2.5"
              >
                Next Question
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
          </div>
        </div>
      )}
    </motion.div>
  );
};

const FALLBACK_CROSSWORD = {
  title: 'Classroom Basics',
  size: 10,
  clues: [
    { number: 1, clue: 'Learning objective target', answer: 'GOAL', row: 0, col: 0, direction: 'across' },
    { number: 2, clue: 'Student work collection', answer: 'WORK', row: 0, col: 0, direction: 'down' },
    { number: 3, clue: 'Daily attendance check', answer: 'ROLL', row: 2, col: 4, direction: 'across' },
    { number: 4, clue: 'Instruction delivery method', answer: 'LESSON', row: 1, col: 2, direction: 'down' },
    { number: 5, clue: 'End-of-class summary', answer: 'RECAP', row: 4, col: 0, direction: 'across' },
    { number: 6, clue: 'Learning group activity', answer: 'GROUP', row: 3, col: 3, direction: 'down' },
    { number: 7, clue: 'Classroom behavior system', answer: 'RULES', row: 5, col: 1, direction: 'across' },
    { number: 8, clue: 'Student desk arrangement', answer: 'SEATING', row: 4, col: 5, direction: 'down' },
  ],
};

const CROSSWORD_DIFFICULTIES = [
  { id: 'easy', label: 'Easy', description: 'Common terms', color: 'teacher-sage' },
  { id: 'medium', label: 'Medium', description: 'Mixed vocabulary', color: 'teacher-gold' },
  { id: 'hard', label: 'Hard', description: 'Pedagogy jargon', color: 'teacher-terracotta' },
];

const QuickCrosswordGame = () => {
  const [crossword, setCrossword] = useState(FALLBACK_CROSSWORD);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDailyLoading, setIsDailyLoading] = useState(true);
  const [generationError, setGenerationError] = useState(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [dailyLoadMessage, setDailyLoadMessage] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [selectedClue, setSelectedClue] = useState(null);
  const [showHints, setShowHints] = useState(false);
  const hasInteractedRef = useRef(false);
  const inputRefs = useRef({});

  const acrossClues = crossword.clues.filter((c) => c.direction === 'across');
  const downClues = crossword.clues.filter((c) => c.direction === 'down');

  const getClueKey = (clue) => `${clue.number}-${clue.direction}`;

  const resetGame = useCallback((nextCrossword) => {
    setCrossword(nextCrossword);
    setUserAnswers({});
    setSelectedClue(null);
    setShowHints(false);
  }, []);

  const handleGenerateCrossword = useCallback(async () => {
    if (isGenerating) return;
    hasInteractedRef.current = true;
    setIsGenerating(true);
    setGenerationError(null);
    setIsQuotaExceeded(false);

    try {
      const response = await teacherAPI.generateCrossword({
        topic: topic.trim() || undefined,
        difficulty,
        force: true,
      });
      const nextCrossword = response?.data;
      if (!nextCrossword?.clues?.length) {
        throw new Error('No crossword returned');
      }
      resetGame(nextCrossword);
    } catch (error) {
      console.error('Crossword generation failed:', error);
      const quotaExceeded = isQuotaError(error);
      if (quotaExceeded) {
        setIsQuotaExceeded(true);
        setGenerationError(error.message || 'You are out of credits for AI generation.');
        return;
      }
      resetGame(FALLBACK_CROSSWORD);
      setGenerationError('AI is taking a break — here\'s a backup puzzle.');
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, resetGame, topic, difficulty]);

  // Track if initial load is complete
  const isInitialLoadCompleteRef = useRef(false);

  // Auto-generate when difficulty changes (after initial load)
  useEffect(() => {
    // Skip if initial load hasn't completed yet
    if (!isInitialLoadCompleteRef.current) {
      return;
    }

    // Skip if already generating
    if (isGenerating) {
      return;
    }

    let isMounted = true;

    const generateForDifficulty = async () => {
      hasInteractedRef.current = true;
      setIsGenerating(true);
      setGenerationError(null);
      setIsQuotaExceeded(false);

      try {
        const response = await teacherAPI.generateCrossword({
          topic: topic.trim() || undefined,
          difficulty,
          force: true,
        });
        const nextCrossword = response?.data;
        if (!nextCrossword?.clues?.length) {
          throw new Error('No crossword returned');
        }
        if (isMounted) {
          resetGame(nextCrossword);
        }
      } catch (error) {
        console.error('Crossword generation failed:', error);
        if (isMounted) {
          const quotaExceeded = isQuotaError(error);
          if (quotaExceeded) {
            setIsQuotaExceeded(true);
            setGenerationError(error.message || 'You are out of credits for AI generation.');
          } else {
            resetGame(FALLBACK_CROSSWORD);
            setGenerationError('AI is taking a break — here\'s a backup puzzle.');
          }
        }
      } finally {
        if (isMounted) {
          setIsGenerating(false);
        }
      }
    };

    void generateForDifficulty();

    return () => {
      isMounted = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  useEffect(() => {
    let isMounted = true;

    const loadDailyCrossword = async () => {
      setIsDailyLoading(true);
      setDailyLoadMessage(null);

      try {
        const response = await teacherAPI.generateCrossword({});
        const nextCrossword = response?.data;
        if (!nextCrossword?.clues?.length) {
          throw new Error('Daily crossword missing');
        }
        if (!hasInteractedRef.current && isMounted) {
          resetGame(nextCrossword);
        }
      } catch (error) {
        console.error('Daily crossword load failed:', error);
        if (!hasInteractedRef.current && isMounted) {
          resetGame(FALLBACK_CROSSWORD);
        }
        if (isMounted) {
          setDailyLoadMessage('Could not load the daily crossword.');
        }
      } finally {
        if (isMounted) {
          setIsDailyLoading(false);
          // Mark initial load as complete so difficulty changes trigger generation
          isInitialLoadCompleteRef.current = true;
        }
      }
    };

    void loadDailyCrossword();

    return () => {
      isMounted = false;
    };
  }, [resetGame]);

  const handleInputChange = (clueKey, index, value) => {
    const letter = value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
    setUserAnswers((prev) => {
      const current = prev[clueKey] || '';
      const arr = current.split('');
      arr[index] = letter;
      return { ...prev, [clueKey]: arr.join('') };
    });

    // Auto-focus next cell
    if (letter && index < crossword.clues.find((c) => getClueKey(c) === clueKey)?.answer.length - 1) {
      const nextRef = inputRefs.current[`${clueKey}-${index + 1}`];
      if (nextRef) {
        nextRef.focus();
      }
    }
  };

  const handleKeyDown = (clueKey, index, event) => {
    if (event.key === 'Backspace' && !userAnswers[clueKey]?.[index] && index > 0) {
      const prevRef = inputRefs.current[`${clueKey}-${index - 1}`];
      if (prevRef) {
        prevRef.focus();
      }
    }
  };

  const checkAnswer = (clue) => {
    const key = getClueKey(clue);
    const userAnswer = userAnswers[key] || '';
    return userAnswer.toUpperCase() === clue.answer.toUpperCase();
  };

  const solvedCount = crossword.clues.filter(checkAnswer).length;
  const isComplete = solvedCount === crossword.clues.length;

  const renderClueInput = (clue) => {
    const key = getClueKey(clue);
    const userAnswer = userAnswers[key] || '';
    const isSelected = selectedClue === key;
    const isSolved = checkAnswer(clue);

    return (
      <div
        key={key}
        className={`rounded-xl border-2 p-4 transition-all cursor-pointer ${
          isSolved
            ? 'bg-gradient-to-br from-teacher-sage/15 to-teacher-sageLight/10 border-teacher-sage/40'
            : isSelected
              ? 'bg-gradient-to-br from-teacher-chalk/10 to-white border-teacher-chalk/50 shadow-md'
              : 'bg-white border-teacher-ink/15 hover:border-teacher-chalk/30'
        }`}
        onClick={() => setSelectedClue(key)}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
            isSolved ? 'bg-teacher-sage/20 text-teacher-sage' : 'bg-teacher-ink/10 text-teacher-ink'
          }`}>
            {clue.number} {clue.direction === 'across' ? '→' : '↓'}
          </span>
          {isSolved && <CheckCircle2 className="w-4 h-4 text-teacher-sage" />}
        </div>
        <p className="text-sm text-teacher-ink mb-3">{clue.clue}</p>
        <div className="flex gap-1.5">
          {clue.answer.split('').map((_, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[`${key}-${index}`] = el;
              }}
              type="text"
              maxLength={1}
              value={userAnswer[index] || ''}
              onChange={(e) => handleInputChange(key, index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(key, index, e)}
              onFocus={() => setSelectedClue(key)}
              className={`w-9 h-9 rounded-lg border-2 text-center font-bold text-sm uppercase transition-all focus:outline-none focus:ring-2 focus:ring-teacher-chalk/50 ${
                isSolved
                  ? 'bg-teacher-sage/20 border-teacher-sage/40 text-teacher-sage'
                  : showHints && clue.answer[index]
                    ? 'bg-teacher-gold/10 border-teacher-gold/30 text-teacher-gold'
                    : 'bg-white border-teacher-ink/20 text-teacher-ink'
              }`}
              disabled={isSolved}
            />
          ))}
        </div>
        {showHints && !isSolved && (
          <p className="text-xs text-teacher-gold mt-2 font-medium">
            Hint: {clue.answer.length} letters
          </p>
        )}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden teacher-card p-6 space-y-5 border-2 border-teacher-chalk/20"
    >
      <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-teacher-chalk/10 via-transparent to-transparent rounded-br-full pointer-events-none" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-teacher-chalk/20 to-teacher-chalkLight/15 text-teacher-ink text-xs font-bold border border-teacher-chalk/30">
            <Grid3X3 className="w-4 h-4 text-teacher-chalk" />
            Quick Crossword
            <span className="ml-1 px-2 py-0.5 rounded-full bg-teacher-chalk/20 text-[10px] uppercase tracking-wide">Daily</span>
          </div>
          <h3 className="mt-3 text-xl md:text-2xl font-display font-bold text-teacher-ink">
            {crossword.title}
          </h3>
          <p className="text-sm text-teacher-inkLight mt-1 max-w-2xl">
            A compact crossword perfect for a coffee break. Fill in the answers below.
          </p>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink min-w-[112px]">
              <div className="text-xs uppercase tracking-wide text-teacher-inkLight/70">Solved</div>
              <div className="mt-0.5 font-semibold text-teacher-ink">{solvedCount}/{crossword.clues.length}</div>
            </div>
            <button
              type="button"
              onClick={handleGenerateCrossword}
              disabled={isGenerating}
              className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-4 py-2.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Generating…' : 'New Puzzle'}
            </button>
          </div>

          <div className="w-full lg:w-[260px]">
            <input
              type="text"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Optional topic (e.g., science)"
              className="w-full rounded-xl border border-teacher-ink/15 bg-white px-3 py-2 text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/40"
            />
          </div>

          {/* Difficulty Selector */}
          <div className="flex items-center gap-1.5">
            {CROSSWORD_DIFFICULTIES.map((diff) => {
              const isActive = difficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => setDifficulty(diff.id)}
                  title={diff.description}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                    isActive
                      ? diff.id === 'easy'
                        ? 'bg-teacher-sage/15 border-teacher-sage/40 text-teacher-sage'
                        : diff.id === 'hard'
                          ? 'bg-teacher-terracotta/15 border-teacher-terracotta/40 text-teacher-terracotta'
                          : 'bg-teacher-gold/15 border-teacher-gold/40 text-teacher-gold'
                      : 'bg-white border-teacher-ink/15 text-teacher-inkLight hover:border-teacher-ink/30'
                  }`}
                >
                  {diff.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
              showHints
                ? 'bg-teacher-gold/15 border-teacher-gold/30 text-teacher-gold'
                : 'bg-white border-teacher-ink/15 text-teacher-inkLight hover:border-teacher-gold/30'
            }`}
          >
            {showHints ? 'Hide Hints' : 'Show Hints'}
          </button>

          {generationError && !isQuotaExceeded ? (
            <GenerationErrorMessage message={generationError} />
          ) : isDailyLoading ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              Loading daily crossword…
            </p>
          ) : dailyLoadMessage ? (
            <p className="text-xs text-teacher-inkLight lg:text-right">
              {dailyLoadMessage}
            </p>
          ) : null}
        </div>
      </div>

      {isQuotaExceeded && (
        <QuotaExceededBanner
          message={generationError}
          onDismiss={() => {
            setIsQuotaExceeded(false);
            setGenerationError(null);
          }}
        />
      )}

      {isComplete ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border-2 border-teacher-sage/40 bg-gradient-to-br from-teacher-sage/15 to-teacher-sageLight/10 p-8 text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-teacher-sage to-teacher-sageLight mb-4">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h4 className="text-2xl font-display font-bold text-teacher-ink">Puzzle Complete!</h4>
          <p className="text-lg text-teacher-inkLight mt-2">
            You solved all {crossword.clues.length} clues!
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={handleGenerateCrossword}
              disabled={isGenerating}
              className="teacher-btn-primary inline-flex items-center gap-2 text-sm px-5 py-3 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              Play Another
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-teacher-chalk">
              <ArrowRight className="w-4 h-4" />
              Across
            </div>
            <div className="space-y-3">
              {acrossClues.map(renderClueInput)}
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-teacher-chalk">
              <ArrowRight className="w-4 h-4 rotate-90" />
              Down
            </div>
            <div className="space-y-3">
              {downClues.map(renderClueInput)}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

const ComingSoonCard = ({ title, description, badge }) => (
  <motion.div
    whileHover={{ scale: 1.01, y: -2 }}
    className="relative overflow-hidden rounded-2xl p-5 border-2 border-dashed border-teacher-ink/20 bg-gradient-to-br from-teacher-paper/60 to-white"
  >
    {/* Subtle shimmer effect */}
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_3s_infinite]" style={{ animationDelay: `${Math.random() * 2}s` }} />

    <div className="relative flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-bold text-teacher-ink">{title}</div>
          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-teacher-gold/15 text-teacher-gold border border-teacher-gold/25">
            Soon
          </span>
        </div>
        <div className="text-xs text-teacher-inkLight mt-1.5 leading-relaxed">{description}</div>
      </div>
      {badge && (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-white border-2 border-teacher-ink/10 text-teacher-ink shadow-sm">
          {badge}
        </span>
      )}
    </div>
  </motion.div>
);

const GamesPage = () => {
  const { t } = useTranslation('teacher');
  const [activeMainTab, setActiveMainTab] = useState(mainTabs[0].id);
  const [activeForMeTab, setActiveForMeTab] = useState(forMeTabs[0].id);
  const [activeStudentTab, setActiveStudentTab] = useState(forStudentTabs[0].id);
  const activeSubTabs = activeMainTab === 'for-me' ? forMeTabs : forStudentTabs;
  const activeSubTabId = activeMainTab === 'for-me' ? activeForMeTab : activeStudentTab;
  const activeMain = mainTabs.find((tab) => tab.id === activeMainTab);
  const activeSub = activeSubTabs.find((tab) => tab.id === activeSubTabId);

  const handleSubTabChange = (nextId) => {
    if (activeMainTab === 'for-me') {
      setActiveForMeTab(nextId);
    } else {
      setActiveStudentTab(nextId);
    }
  };

  return (
    <TeacherLayout
      title={t('games.title', 'Games')}
      subtitle={t('games.subtitle', 'Personal brain breaks and classroom-ready activities, all in one place.')}
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {/* Hero Section with playful gradient */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teacher-chalk via-teacher-chalk/95 to-teacher-chalkLight p-8 md:p-10 shadow-teacher-lg"
        >
          {/* Decorative background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 20% 80%, rgba(212,168,83,0.4) 0%, transparent 40%),
                               radial-gradient(circle at 80% 20%, rgba(123,174,127,0.4) 0%, transparent 40%),
                               radial-gradient(circle at 40% 40%, rgba(123,94,167,0.3) 0%, transparent 30%)`
            }} />
            <div className="absolute inset-0" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.08\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            }} />
          </div>

          {/* Floating game icons */}
          <div className="absolute top-6 right-8 hidden md:block">
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="text-white/20"
            >
              <Trophy className="w-16 h-16" />
            </motion.div>
          </div>
          <div className="absolute bottom-6 right-24 hidden md:block">
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [0, -5, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="text-white/15"
            >
              <Gamepad2 className="w-12 h-12" />
            </motion.div>
          </div>
          <div className="absolute top-1/2 right-12 hidden lg:block">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="text-white/10"
            >
              <Dice5 className="w-10 h-10" />
            </motion.div>
          </div>

          <div className="relative max-w-3xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm text-white/90 text-sm font-semibold border border-white/20 mb-4"
            >
              <Sparkles className="w-4 h-4 text-teacher-gold" />
              Teacher Tools
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl md:text-4xl font-display font-bold text-white leading-tight"
            >
              Games That Fit Your Day
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-base md:text-lg text-white/80 mt-3 leading-relaxed"
            >
              Choose For Me for teacher brain breaks or For Students for icebreakers and classroom games.
              Everything here is optional and designed to help you reset or energize your room in minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-sm font-semibold text-white shadow-sm">
                <Timer className="w-4 h-4 text-teacher-goldLight" />
                2-5 minute rounds
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-sm font-semibold text-white shadow-sm">
                <Zap className="w-4 h-4 text-teacher-goldLight" />
                AI-powered
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 text-sm font-semibold text-white shadow-sm">
                <GraduationCap className="w-4 h-4 text-teacher-goldLight" />
                Classroom-ready
              </span>
            </motion.div>
          </div>
        </motion.section>

        {/* Main + sub tab navigation */}
        <section className="space-y-4">
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {mainTabs.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeMainTab;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMainTab(tab.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative flex items-center gap-2.5 px-6 py-3.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-teacher-ink/15`
                      : `bg-white text-teacher-ink border-2 ${tab.borderColor} hover:shadow-md`
                  }`}
                >
                  <span className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : tab.bgColor}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : tab.iconColor}`} />
                  </span>
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeMainTabIndicator"
                      className="absolute -bottom-1 left-1/2 w-8 h-1 rounded-full bg-white/50"
                      style={{ x: '-50%' }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          <motion.div
            key={activeMainTab}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-sm text-teacher-inkLight pl-1"
          >
            <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${activeMain?.color}`} />
            {activeMain?.description}
          </motion.div>

          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 pt-2">
            {activeSubTabs.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeSubTabId;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSubTabChange(tab.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * index }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-teacher-ink/15`
                      : `bg-white text-teacher-ink border-2 ${tab.borderColor} hover:shadow-md`
                  }`}
                >
                  <span className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : tab.bgColor}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : tab.iconColor}`} />
                  </span>
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeSubTabIndicator"
                      className="absolute -bottom-1 left-1/2 w-7 h-1 rounded-full bg-white/50"
                      style={{ x: '-50%' }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          <motion.div
            key={activeSubTabId}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-sm text-teacher-inkLight pl-1"
          >
            <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${activeSub?.color}`} />
            {activeSub?.description}
          </motion.div>
        </section>

        <AnimatePresence mode="wait">
          {activeMainTab === 'for-me' && activeSubTabId === 'daily' && (
            <motion.section
              key="for-me-daily"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <ConnectionsGame />
            </motion.section>
          )}

          {activeMainTab === 'for-me' && activeSubTabId === 'trivia' && (
            <motion.section
              key="for-me-trivia"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <TeacherTriviaGame />
            </motion.section>
          )}

          {activeMainTab === 'for-me' && activeSubTabId === 'crossword' && (
            <motion.section
              key="for-me-crossword"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <QuickCrosswordGame />
            </motion.section>
          )}

          {activeMainTab === 'for-students' && activeSubTabId === 'classroom' && (
            <motion.section
              key="for-students-classroom"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <VocabularyMatchGame />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ComingSoonCard
                  title="Spelling Challenge"
                  description="Turn any word list into a whole-class spelling bee with instant prompts."
                  badge="K-5"
                />
                <ComingSoonCard
                  title="Subject Trivia"
                  description="Create quiz-show style rounds from your lesson vocabulary and key facts."
                  badge="3-8"
                />
                <ComingSoonCard
                  title="Word Scramble"
                  description="Unscramble vocabulary terms pulled directly from your Orbit Learn lessons."
                  badge="K-5"
                />
                <ComingSoonCard
                  title="Pictionary Prompt Generator"
                  description="Instant drawing prompts for vocabulary practice, review days, or sub plans."
                  badge="K-8"
                />
              </div>
            </motion.section>
          )}

          {activeMainTab === 'for-students' && activeSubTabId === 'icebreakers' && (
            <motion.section
              key="for-students-icebreakers"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <IcebreakerGenerator />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ComingSoonCard
                  title="Categories"
                  description="Team-based word rounds that spark vocabulary recall and quick collaboration."
                  badge="Teams"
                />
                <ComingSoonCard
                  title="Speed Debate"
                  description="Structured, low-stakes prompts for academic conversation starters."
                  badge="Discussion"
                />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Bottom Feature Cards */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        >
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teacher-chalk/10 via-white to-white p-6 border-2 border-teacher-chalk/20 shadow-sm">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teacher-chalk/10 to-transparent rounded-bl-full" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight shadow-md">
                  <Gamepad2 className="w-5 h-5 text-white" />
                </span>
                <span className="text-sm font-bold text-teacher-ink">Lesson → Game</span>
              </div>
              <p className="text-sm text-teacher-inkLight mt-3 leading-relaxed">
                Paste vocabulary or generate it with AI, then project a ready-to-play activity in seconds.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teacher-sage/10 via-white to-white p-6 border-2 border-teacher-sage/20 shadow-sm">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teacher-sage/10 to-transparent rounded-bl-full" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-gradient-to-br from-teacher-sage to-teacher-sageLight shadow-md">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </span>
                <span className="text-sm font-bold text-teacher-ink">Projector Friendly</span>
              </div>
              <p className="text-sm text-teacher-inkLight mt-3 leading-relaxed">
                Large prompts and simple controls make it easy to run games live without extra setup.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teacher-gold/10 via-white to-white p-6 border-2 border-teacher-gold/20 shadow-sm">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-teacher-gold/10 to-transparent rounded-bl-full" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-gradient-to-br from-teacher-gold to-teacher-goldLight shadow-md">
                  <Users className="w-5 h-5 text-white" />
                </span>
                <span className="text-sm font-bold text-teacher-ink">Designed For Teachers</span>
              </div>
              <p className="text-sm text-teacher-inkLight mt-3 leading-relaxed">
                Use games as warm-ups, brain breaks, review rounds, or quick fillers for sub plans.
              </p>
            </div>
          </div>
        </motion.section>
      </div>
    </TeacherLayout>
  );
};

export default GamesPage;
