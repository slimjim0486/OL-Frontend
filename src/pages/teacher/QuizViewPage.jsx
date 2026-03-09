/**
 * QuizViewPage - Standalone Quiz Viewer & Interactive Study Tool
 *
 * A dedicated, immersive experience for viewing and taking quizzes.
 * Features interactive question navigation, real-time scoring, answer reveal,
 * and comprehensive review modes.
 *
 * Design Direction: Clean, focused exam aesthetic with subtle gamification
 * Typography: Sharp, readable fonts optimized for question comprehension
 * Color: Subject-based theming with progress-driven color feedback
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { trackPurchase, getDownloadPrice } from '../../utils/analytics';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import ExportLoadingModal from '../../components/teacher/ExportLoadingModal';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import DownloadSelectionModal from '../../components/teacher/DownloadSelectionModal';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Check,
  X,
  Download,
  Share2,
  Loader2,
  Trophy,
  Target,
  FileText,
  Mail,
  MessageCircle,
  Copy,
  CheckCircle,
  XCircle,
  ClipboardList,
  Lightbulb,
  RefreshCw,
  Flag,
  Timer,
  List,
  AlertCircle,
  Edit3,
} from 'lucide-react';

// Share options configuration
const SHARE_OPTIONS = [
  {
    id: 'copy',
    label: 'Copy Link',
    icon: Copy,
    color: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  },
  {
    id: 'email',
    label: 'Email',
    icon: Mail,
    color: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: MessageCircle,
    color: 'bg-green-50 text-green-600 hover:bg-green-100',
  },
];

// Download file utility
const downloadFile = async (url, filename) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch file');
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    }, 100);
    return { success: true };
  } catch (error) {
    console.error('Download failed:', error);
    return { success: false, error };
  }
};

// Subject color themes
const SUBJECT_THEMES = {
  MATH: {
    gradient: 'from-amber-500 via-orange-500 to-yellow-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    accent: 'amber',
    ring: 'ring-amber-500',
  },
  SCIENCE: {
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    accent: 'emerald',
    ring: 'ring-emerald-500',
  },
  ENGLISH: {
    gradient: 'from-indigo-500 via-purple-500 to-pink-500',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    accent: 'indigo',
    ring: 'ring-indigo-500',
  },
  HISTORY: {
    gradient: 'from-rose-500 via-red-500 to-orange-500',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    accent: 'rose',
    ring: 'ring-rose-500',
  },
  DEFAULT: {
    gradient: 'from-teacher-chalk via-teacher-chalkLight to-teacher-gold',
    bg: 'bg-teacher-chalk/10',
    text: 'text-teacher-chalk',
    border: 'border-teacher-chalk/30',
    accent: 'teacher-chalk',
    ring: 'ring-teacher-chalk',
  },
};

// Question type configurations
const QUESTION_TYPE_CONFIG = {
  multiple_choice: {
    label: 'Multiple Choice',
    icon: ClipboardList,
    color: 'text-indigo-600 bg-indigo-50',
  },
  true_false: {
    label: 'True/False',
    icon: CheckCircle,
    color: 'text-emerald-600 bg-emerald-50',
  },
  fill_blank: {
    label: 'Fill in the Blank',
    icon: Edit3,
    color: 'text-amber-600 bg-amber-50',
  },
  short_answer: {
    label: 'Short Answer',
    icon: FileText,
    color: 'text-purple-600 bg-purple-50',
  },
};

// Difficulty badge component
const DifficultyBadge = ({ difficulty }) => {
  const config = {
    easy: { label: 'Easy', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    hard: { label: 'Hard', color: 'bg-rose-100 text-rose-700 border-rose-200' },
    mixed: { label: 'Mixed', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  };
  const { label, color } = config[difficulty] || config.mixed;

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${color}`}>
      {label}
    </span>
  );
};

// Progress bar component
const ProgressBar = ({ current, total, showLabel = true }) => {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1 text-xs text-teacher-inkLight">
          <span>{current} of {total}</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className="h-2 bg-teacher-ink/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-teacher-chalk to-teacher-gold rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};

// Circular progress indicator
const CircularProgress = ({ value, max, size = 64, strokeWidth = 4, label }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = max > 0 ? (value / max) * 100 : 0;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          className="text-teacher-ink/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          strokeLinecap="round"
          className="text-teacher-gold"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-teacher-ink">{value}</span>
        {label && <span className="text-[10px] text-teacher-inkLight">{label}</span>}
      </div>
    </div>
  );
};

// Question navigation pill
const QuestionNavPill = ({ number, status, isActive, onClick }) => {
  const statusStyles = {
    unanswered: 'bg-white border-teacher-ink/20 text-teacher-inkLight',
    answered: 'bg-teacher-chalk/10 border-teacher-chalk/30 text-teacher-chalk',
    correct: 'bg-emerald-100 border-emerald-300 text-emerald-700',
    incorrect: 'bg-rose-100 border-rose-300 text-rose-700',
    flagged: 'bg-amber-100 border-amber-300 text-amber-700',
  };

  return (
    <button
      onClick={onClick}
      className={`
        w-9 h-9 rounded-lg border-2 font-semibold text-sm transition-all
        ${statusStyles[status] || statusStyles.unanswered}
        ${isActive ? 'ring-2 ring-teacher-gold ring-offset-2 scale-110' : 'hover:scale-105'}
      `}
    >
      {number}
    </button>
  );
};

// Question card component
const QuestionCard = ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onSelectAnswer,
  showAnswer,
  userAnswer,
  isReviewMode,
  isFlagged,
  onToggleFlag,
}) => {
  const typeConfig = QUESTION_TYPE_CONFIG[question.type] || QUESTION_TYPE_CONFIG.multiple_choice;
  const TypeIcon = typeConfig.icon;

  const isCorrect = userAnswer === question.correctAnswer;
  const hasAnswered = userAnswer !== undefined && userAnswer !== null;

  const renderOptions = () => {
    if (question.type === 'true_false') {
      return (
        <div className="grid grid-cols-2 gap-4">
          {['True', 'False'].map((option) => {
            const isSelected = selectedAnswer === option;
            const isCorrectAnswer = question.correctAnswer === option;
            const wasUserAnswer = userAnswer === option;

            let optionStyle = 'bg-white border-teacher-ink/20 hover:border-teacher-chalk hover:bg-teacher-chalk/5';

            if (showAnswer || isReviewMode) {
              if (isCorrectAnswer) {
                optionStyle = 'bg-emerald-50 border-emerald-400 text-emerald-800';
              } else if (wasUserAnswer && !isCorrectAnswer) {
                optionStyle = 'bg-rose-50 border-rose-400 text-rose-800';
              }
            } else if (isSelected) {
              optionStyle = 'bg-teacher-chalk/10 border-teacher-chalk text-teacher-chalk';
            }

            return (
              <motion.button
                key={option}
                whileHover={{ scale: showAnswer || isReviewMode ? 1 : 1.02 }}
                whileTap={{ scale: showAnswer || isReviewMode ? 1 : 0.98 }}
                onClick={() => !showAnswer && !isReviewMode && onSelectAnswer(option)}
                disabled={showAnswer || isReviewMode}
                className={`
                  relative p-6 rounded-2xl border-2 font-semibold text-lg transition-all
                  ${optionStyle}
                  ${showAnswer || isReviewMode ? 'cursor-default' : 'cursor-pointer'}
                `}
              >
                <span className="flex items-center justify-center gap-3">
                  {option === 'True' ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                  {option}
                </span>
                {(showAnswer || isReviewMode) && isCorrectAnswer && (
                  <span className="absolute top-2 right-2">
                    <Check className="w-5 h-5 text-emerald-600" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      );
    }

    if (question.type === 'fill_blank' || question.type === 'short_answer') {
      return (
        <div className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={selectedAnswer || ''}
              onChange={(e) => !showAnswer && !isReviewMode && onSelectAnswer(e.target.value)}
              disabled={showAnswer || isReviewMode}
              placeholder={question.type === 'fill_blank' ? 'Type your answer...' : 'Write your answer...'}
              className={`
                w-full px-5 py-4 rounded-xl border-2 text-lg transition-all
                focus:outline-none focus:ring-2 focus:ring-teacher-gold/20
                ${showAnswer || isReviewMode
                  ? 'bg-gray-50 border-gray-200 cursor-default'
                  : 'bg-white border-teacher-ink/20 focus:border-teacher-chalk'
                }
              `}
            />
          </div>
          {(showAnswer || isReviewMode) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl border-2 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`font-medium ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {isCorrect ? 'Correct!' : 'Incorrect'}
                  </p>
                  {!isCorrect && (
                    <p className="text-sm text-gray-600 mt-1">
                      Correct answer: <span className="font-semibold">{question.correctAnswer}</span>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      );
    }

    // Multiple choice options
    return (
      <div className="space-y-3">
        {question.options?.map((option, index) => {
          const optionLetter = String.fromCharCode(65 + index);
          const isSelected = selectedAnswer === option;
          const isCorrectAnswer = question.correctAnswer === option;
          const wasUserAnswer = userAnswer === option;

          let optionStyle = 'bg-white border-teacher-ink/15 hover:border-teacher-chalk/50 hover:bg-teacher-chalk/5';

          if (showAnswer || isReviewMode) {
            if (isCorrectAnswer) {
              optionStyle = 'bg-emerald-50 border-emerald-400';
            } else if (wasUserAnswer && !isCorrectAnswer) {
              optionStyle = 'bg-rose-50 border-rose-400';
            } else {
              optionStyle = 'bg-white border-teacher-ink/10';
            }
          } else if (isSelected) {
            optionStyle = 'bg-teacher-chalk/10 border-teacher-chalk';
          }

          return (
            <motion.button
              key={index}
              whileHover={{ scale: showAnswer || isReviewMode ? 1 : 1.01 }}
              whileTap={{ scale: showAnswer || isReviewMode ? 1 : 0.99 }}
              onClick={() => !showAnswer && !isReviewMode && onSelectAnswer(option)}
              disabled={showAnswer || isReviewMode}
              className={`
                w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all
                ${optionStyle}
                ${showAnswer || isReviewMode ? 'cursor-default' : 'cursor-pointer'}
              `}
            >
              <span className={`
                w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0
                ${isSelected && !showAnswer && !isReviewMode
                  ? 'bg-teacher-chalk text-white'
                  : (showAnswer || isReviewMode) && isCorrectAnswer
                    ? 'bg-emerald-500 text-white'
                    : (showAnswer || isReviewMode) && wasUserAnswer && !isCorrectAnswer
                      ? 'bg-rose-500 text-white'
                      : 'bg-teacher-ink/10 text-teacher-inkLight'
                }
              `}>
                {optionLetter}
              </span>
              <span className={`flex-1 text-base ${
                (showAnswer || isReviewMode) && isCorrectAnswer
                  ? 'text-emerald-800 font-medium'
                  : (showAnswer || isReviewMode) && wasUserAnswer && !isCorrectAnswer
                    ? 'text-rose-800'
                    : 'text-teacher-ink'
              }`}>
                {option}
              </span>
              {(showAnswer || isReviewMode) && (
                <>
                  {isCorrectAnswer && (
                    <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  )}
                  {wasUserAnswer && !isCorrectAnswer && (
                    <X className="w-5 h-5 text-rose-600 flex-shrink-0" />
                  )}
                </>
              )}
            </motion.button>
          );
        })}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-3xl shadow-xl border border-teacher-ink/5 overflow-hidden"
    >
      {/* Question header */}
      <div className="bg-gradient-to-r from-teacher-paper to-white px-6 py-4 border-b border-teacher-ink/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-teacher-ink">
              Q{questionNumber}
            </span>
            <span className="text-teacher-inkLight">/</span>
            <span className="text-sm text-teacher-inkLight">{totalQuestions}</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${typeConfig.color}`}>
              <TypeIcon className="w-3.5 h-3.5" />
              {typeConfig.label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-teacher-gold/10 text-teacher-gold rounded-full text-sm font-medium">
              {question.points || 1} pt{(question.points || 1) > 1 ? 's' : ''}
            </span>
            <button
              onClick={onToggleFlag}
              className={`p-2 rounded-lg transition-colors ${
                isFlagged
                  ? 'bg-amber-100 text-amber-600'
                  : 'hover:bg-teacher-ink/5 text-teacher-inkLight'
              }`}
              title={isFlagged ? 'Unflag question' : 'Flag for review'}
            >
              <Flag className={`w-4 h-4 ${isFlagged ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Question content */}
      <div className="p-6 sm:p-8">
        <h3 className="text-xl sm:text-2xl font-semibold text-teacher-ink mb-6 leading-relaxed">
          {question.question}
        </h3>

        {renderOptions()}

        {/* Explanation */}
        {(showAnswer || isReviewMode) && question.explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 p-4 bg-teacher-gold/5 border border-teacher-gold/20 rounded-xl"
          >
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-teacher-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-teacher-ink mb-1">Explanation</p>
                <p className="text-sm text-teacher-inkLight leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Results summary component
const ResultsSummary = ({ score, total, totalPoints, earnedPoints, questions, answers, onRetry, onReview }) => {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const pointsPercentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const getGrade = (pct) => {
    if (pct >= 90) return { letter: 'A', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (pct >= 80) return { letter: 'B', color: 'text-teal-600', bg: 'bg-teal-100' };
    if (pct >= 70) return { letter: 'C', color: 'text-amber-600', bg: 'bg-amber-100' };
    if (pct >= 60) return { letter: 'D', color: 'text-orange-600', bg: 'bg-orange-100' };
    return { letter: 'F', color: 'text-rose-600', bg: 'bg-rose-100' };
  };

  const grade = getGrade(percentage);

  const correctCount = score;
  const incorrectCount = total - score;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl shadow-2xl border border-teacher-ink/5 overflow-hidden max-w-2xl mx-auto"
    >
      {/* Header with confetti pattern */}
      <div className="relative bg-gradient-to-br from-teacher-chalk via-teacher-chalkLight to-teacher-gold p-8 text-white text-center overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-8 w-3 h-3 bg-white rounded-full" />
          <div className="absolute top-12 right-12 w-2 h-2 bg-white rounded-full" />
          <div className="absolute bottom-8 left-16 w-2 h-2 bg-white rounded-full" />
          <div className="absolute bottom-4 right-8 w-3 h-3 bg-white rounded-full" />
        </div>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        >
          <Trophy className="w-16 h-16 mx-auto mb-4 drop-shadow-lg" />
        </motion.div>

        <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
        <p className="text-white/80">Here's how you did</p>
      </div>

      {/* Score display */}
      <div className="p-8">
        <div className="grid grid-cols-3 gap-4 mb-8">
          {/* Grade */}
          <div className="text-center">
            <div className={`w-20 h-20 mx-auto rounded-2xl ${grade.bg} flex items-center justify-center mb-2`}>
              <span className={`text-4xl font-bold ${grade.color}`}>{grade.letter}</span>
            </div>
            <p className="text-sm text-teacher-inkLight">Grade</p>
          </div>

          {/* Score */}
          <div className="text-center">
            <CircularProgress value={score} max={total} size={80} strokeWidth={6} label="correct" />
            <p className="text-sm text-teacher-inkLight mt-2">Questions</p>
          </div>

          {/* Percentage */}
          <div className="text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-teacher-gold/10 flex items-center justify-center mb-2">
              <span className="text-3xl font-bold text-teacher-gold">{percentage}%</span>
            </div>
            <p className="text-sm text-teacher-inkLight">Score</p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-emerald-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
              <div>
                <p className="text-2xl font-bold text-emerald-700">{correctCount}</p>
                <p className="text-sm text-emerald-600">Correct</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-rose-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <XCircle className="w-8 h-8 text-rose-500" />
              <div>
                <p className="text-2xl font-bold text-rose-700">{incorrectCount}</p>
                <p className="text-sm text-rose-600">Incorrect</p>
              </div>
            </div>
          </div>
        </div>

        {/* Points earned */}
        {totalPoints > 0 && (
          <div className="mb-8 p-4 bg-teacher-paper rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-teacher-ink">Points Earned</span>
              <span className="text-lg font-bold text-teacher-ink">
                {earnedPoints} / {totalPoints}
              </span>
            </div>
            <ProgressBar current={earnedPoints} total={totalPoints} showLabel={false} />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teacher-paper text-teacher-ink font-semibold rounded-xl hover:bg-teacher-ink/10 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
            Try Again
          </button>
          <button
            onClick={onReview}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teacher-chalk text-white font-semibold rounded-xl hover:bg-teacher-chalkLight transition-colors"
          >
            <Eye className="w-5 h-5" />
            Review Answers
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Main QuizViewPage component
export default function QuizViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // Data state
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quiz state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [showAnswers, setShowAnswers] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [viewMode, setViewMode] = useState('single'); // 'single' or 'list'

  // Timer state
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const timerRef = useRef(null);

  // Export state
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkingDownloadAccess, setCheckingDownloadAccess] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);
  const [showDownloadSelector, setShowDownloadSelector] = useState(false);
  const [downloadSelectorDefaults, setDownloadSelectorDefaults] = useState([]);
  const [downloadSelectorLoading, setDownloadSelectorLoading] = useState(false);
  const downloadSuccessHandledRef = useRef(false);

  // Refs for click outside
  const exportMenuRef = useRef(null);
  const shareMenuRef = useRef(null);

  // Get quiz data
  const quizData = useMemo(() => {
    if (!content?.quizContent) return null;
    return content.quizContent;
  }, [content]);

  const questions = useMemo(() => quizData?.questions || [], [quizData]);
  const totalQuestions = questions.length;
  const totalPoints = useMemo(() =>
    questions.reduce((sum, q) => sum + (q.points || 1), 0),
    [questions]
  );

  // Get subject theme
  const theme = useMemo(() => {
    const subject = content?.subject?.toUpperCase();
    return SUBJECT_THEMES[subject] || SUBJECT_THEMES.DEFAULT;
  }, [content]);

  // Calculate score
  const calculateScore = useCallback(() => {
    let correct = 0;
    let points = 0;

    questions.forEach((q, index) => {
      const userAnswer = answers[index];
      if (userAnswer === q.correctAnswer) {
        correct++;
        points += q.points || 1;
      }
    });

    return { correct, points };
  }, [questions, answers]);

  // Load content
  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await teacherAPI.getContent(id);

        if (result.success && result.data) {
          if (!result.data.quizContent?.questions?.length) {
            setError('This content does not have quiz questions.');
          } else {
            setContent(result.data);
            setIsTimerRunning(true);
          }
        } else {
          setError('Failed to load quiz content.');
        }
      } catch (err) {
        console.error('Error loading quiz:', err);
        setError(err.message || 'Failed to load quiz.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadContent();
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    if (!content) return;
    if (downloadSuccessHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('downloadSuccess') !== '1') return;
    const paramContentId = params.get('contentId');
    if (paramContentId && paramContentId !== id) return;
    const checkoutSessionId = params.get('session_id');
    const purchasedProduct = params.get('productType');

    downloadSuccessHandledRef.current = true;

    // Track purchase event across all analytics platforms
    trackPurchase({
      transactionId: checkoutSessionId || `dl_${id}_${Date.now()}`,
      value: getDownloadPrice(purchasedProduct),
      type: 'download',
      productType: purchasedProduct,
    });

    const cleanUrl = new URL(window.location.href);
    DOWNLOAD_QUERY_PARAMS.forEach(param => cleanUrl.searchParams.delete(param));
    window.history.replaceState(null, '', cleanUrl.toString());

    const autoDownload = async () => {
      setExportProgress({ status: 'processing', message: 'Preparing your download...' });
      setShowExportModal(true);
      if (checkoutSessionId) {
        try {
          await teacherAPI.confirmDownloadPurchase(checkoutSessionId);
        } catch (error) {
          if (isSessionExpiredError(error)) {
            setExportProgress({ status: 'error', message: 'Your session expired. Please sign in again to start your download.' });
            setTimeout(() => {
              setShowExportModal(false);
              setExportProgress(null);
            }, 3000);
            return;
          }
          console.error('Failed to confirm download purchase:', error);
        }
      }
      const { access, error } = await waitForDownloadAccess();
      if (error === 'SESSION_EXPIRED') {
        setExportProgress({ status: 'error', message: 'Your session expired. Please sign in again to start your download.' });
        setTimeout(() => {
          setShowExportModal(false);
          setExportProgress(null);
        }, 3000);
        return;
      }
      if (!access) {
        setExportProgress({
          status: 'error',
          message: 'Payment received. We are still syncing your purchase. Please try exporting again in a moment.',
        });
        setTimeout(() => {
          setShowExportModal(false);
          setExportProgress(null);
        }, 3000);
        return;
      }
      await handleExportPDF({ skipAccessCheck: true });
    };

    autoDownload();
  }, [id, content]);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && !quizCompleted) {
      timerRef.current = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTimerRunning, quizCompleted]);

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle answer selection
  const handleSelectAnswer = (answer) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion]: answer,
    }));
  };

  // Handle flag toggle
  const handleToggleFlag = () => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion)) {
        next.delete(currentQuestion);
      } else {
        next.add(currentQuestion);
      }
      return next;
    });
  };

  // Navigation
  const goToQuestion = (index) => {
    setCurrentQuestion(index);
  };

  const goNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const goPrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  // Submit quiz
  const handleSubmit = () => {
    setIsTimerRunning(false);
    setQuizCompleted(true);
  };

  // Retry quiz
  const handleRetry = () => {
    setAnswers({});
    setFlaggedQuestions(new Set());
    setCurrentQuestion(0);
    setQuizCompleted(false);
    setIsReviewMode(false);
    setShowAnswers(false);
    setTimeElapsed(0);
    setIsTimerRunning(true);
  };

  // Enter review mode
  const handleReview = () => {
    setIsReviewMode(true);
    setQuizCompleted(false);
    setCurrentQuestion(0);
  };

  // Get question status for nav
  const getQuestionStatus = (index) => {
    if (isReviewMode) {
      const userAnswer = answers[index];
      const correctAnswer = questions[index]?.correctAnswer;
      if (userAnswer === correctAnswer) return 'correct';
      if (userAnswer !== undefined) return 'incorrect';
      return 'unanswered';
    }
    if (flaggedQuestions.has(index)) return 'flagged';
    if (answers[index] !== undefined) return 'answered';
    return 'unanswered';
  };

  // Count answered questions
  const answeredCount = Object.keys(answers).length;

  const DOWNLOAD_QUERY_PARAMS = ['downloadSuccess', 'contentId', 'productType', 'export', 'session_id'];

  const buildCheckoutReturnUrl = ({ success, productType, exportType, includeSessionId = false }) => {
    const url = new URL(window.location.href);
    DOWNLOAD_QUERY_PARAMS.forEach(param => url.searchParams.delete(param));
    if (success) {
      url.searchParams.set('downloadSuccess', '1');
      if (id) {
        url.searchParams.set('contentId', id);
      }
      if (productType) {
        url.searchParams.set('productType', String(productType).toLowerCase());
      }
      if (exportType) {
        url.searchParams.set('export', exportType);
      }
    }
    let urlString = url.toString();
    if (success && includeSessionId) {
      const separator = urlString.includes('?') ? '&' : '?';
      urlString = `${urlString}${separator}session_id={CHECKOUT_SESSION_ID}`;
    }
    return urlString;
  };

  const isSessionExpiredError = (error) => {
    if (!error) return false;
    if (error.code === 'SESSION_EXPIRED' || error.status === 401) return true;
    const message = String(error.message || '').toLowerCase();
    return message.includes('session expired') || message.includes('sign in again') || message.includes('invalid token');
  };

  const waitForDownloadAccess = async (attempts = 12, delayMs = 2000) => {
    if (!id) return { access: null, error: null };
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const response = await teacherAPI.getDownloadAccess(id);
        const access = response.data || response;
        const allowed = Boolean(access?.canDownload || access?.isSubscriber || access?.hasPdf || access?.hasBundle);
        if (allowed) {
          return { access, error: null };
        }
      } catch (error) {
        if (isSessionExpiredError(error)) {
          return { access: null, error: 'SESSION_EXPIRED' };
        }
        console.error('Failed to check download access:', error);
      }
      if (attempt < attempts - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
    return { access: null, error: null };
  };

  const getRequiredProductForExport = (type) => {
    if (type === 'pptx') return 'BUNDLE';
    if (type === 'pdf' || type === 'drive') {
      const pdfOnlyTypes = ['LESSON', 'WORKSHEET', 'STUDY_GUIDE'];
      return pdfOnlyTypes.includes(content?.contentType) ? 'PDF' : 'BUNDLE';
    }
    return 'BUNDLE';
  };

  const ensureDownloadAccess = async (type) => {
    if (!id) return false;
    if (checkingDownloadAccess) return false;
    setCheckingDownloadAccess(true);
    try {
      const response = await teacherAPI.getDownloadAccess(id);
      const access = response.data || response;
      const requiredProduct = getRequiredProductForExport(type);
      const allowed = Boolean(access?.canDownload || access?.isSubscriber || access?.hasPdf || access?.hasBundle);

      if (!allowed) {
        setPaywallContext({
          requiredProduct,
          access,
          prices: access.prices,
          triggerType: type,
        });
        setShowPaywall(true);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Failed to check download access:', error);
      return true;
    } finally {
      setCheckingDownloadAccess(false);
    }
  };

  const handlePaywallPurchase = async (productType) => {
    if (!id) return;
    setPaywallLoading(true);
    try {
      const redirectUrl = buildCheckoutReturnUrl({
        success: true,
        productType,
        exportType: paywallContext?.triggerType,
        includeSessionId: true,
      });
      const cancelUrl = buildCheckoutReturnUrl({ success: false });
      const response = await teacherAPI.createDownloadPurchase(
        id,
        productType,
        redirectUrl,
        cancelUrl
      );
      const url = response.data?.url || response.url;
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Failed to start purchase:', error);
      setError(error.message || 'Failed to start purchase. Please try again.');
      setPaywallLoading(false);
    }
  };

  const handlePaywallSubscribe = async (tierOrPlan, maybePlan) => {
    setPaywallLoading(true);
    try {
      const redirectUrl = buildCheckoutReturnUrl({ success: false });
      const resolvedPlan = typeof maybePlan === 'string' ? maybePlan : tierOrPlan;

      const response = await teacherAPI.createUnlimitedCheckout(resolvedPlan, redirectUrl, redirectUrl);
      const url = response.data?.url || response.url;
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Failed to start subscription checkout:', error);
      setError(error.message || 'Failed to start subscription. Please try again.');
      setPaywallLoading(false);
    }
  };

  // Export handlers
  const handleExportPDF = async ({ skipAccessCheck } = {}) => {
    setShowExportMenu(false);
    if (checkingDownloadAccess) return;

    if (!skipAccessCheck) {
      const canDownload = await ensureDownloadAccess('pdf');
      if (!canDownload) return;
    }

    setExporting(true);
    setShowExportModal(true);
    setExportProgress({ status: 'processing', message: 'Generating PDF...' });

    try {
      const { blob, filename } = await teacherAPI.exportContentPDF(id, {
        includeAnswers: true,
      });

      setExportProgress({ status: 'complete', message: 'Download starting...' });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `${content?.title || 'quiz'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setTimeout(() => {
        setShowExportModal(false);
        setExportProgress(null);
      }, 1500);
    } catch (err) {
      console.error('Export error:', err);
      setExportProgress({ status: 'error', message: err.message || 'Export failed' });
      setTimeout(() => {
        setShowExportModal(false);
        setExportProgress(null);
      }, 3000);
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadSelection = async (selected) => {
    if (!Array.isArray(selected)) return;
    setShowDownloadSelector(false);
    if (!selected.includes('pdf')) return;
    setDownloadSelectorLoading(true);
    try {
      await handleExportPDF();
    } finally {
      setDownloadSelectorLoading(false);
    }
  };

  // Share handlers
  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}${buildPath(`/teacher/quiz/${id}`)}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = async (platform) => {
    const url = `${window.location.origin}${buildPath(`/teacher/quiz/${id}`)}`;
    const title = content?.title || 'Quiz';
    const text = `Check out this quiz: ${title} - Study with Orbit Learn!`;

    switch (platform) {
      case 'copy':
        handleCopyLink();
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text + '\n\n' + url)}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`);
        break;
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({ title, text, url });
          } catch (error) {
            if (error.name !== 'AbortError') {
              console.error('Share failed:', error);
            }
          }
        }
        break;
      default:
        break;
    }
    setShowShareMenu(false);
  };

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target)) {
        setShowShareMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (quizCompleted || loading) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          goNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          goPrev();
          break;
        case 'Enter':
          if (answeredCount === totalQuestions && !isReviewMode) {
            handleSubmit();
          }
          break;
        case 'f':
          handleToggleFlag();
          break;
        default:
          // Number keys for quick navigation
          const num = parseInt(e.key);
          if (num >= 1 && num <= totalQuestions) {
            goToQuestion(num - 1);
          }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, totalQuestions, answeredCount, quizCompleted, isReviewMode]);

  // Header actions - matches FlashcardViewPage layout
  const headerActions = (
    <div className="flex items-center gap-2">
      {/* Back Button */}
      <Link
        to={buildPath('/teacher/content')}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline">All Content</span>
      </Link>

      {/* Export Button with Dropdown */}
      <div className="relative" ref={exportMenuRef}>
        <button
          onClick={() => setShowExportMenu(!showExportMenu)}
          disabled={exporting || checkingDownloadAccess}
          className="teacher-btn-secondary flex items-center gap-2"
        >
          {exporting || checkingDownloadAccess ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">Export & share</span>
        </button>

        <AnimatePresence>
          {showExportMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-teacher-ink/10 shadow-xl z-50 overflow-hidden"
            >
              <div className="p-2 space-y-1">
                {/* PDF Export */}
                <button
                  onClick={handleExportPDF}
                  disabled={exporting || checkingDownloadAccess}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-teacher-paper transition-colors text-left disabled:opacity-50"
                >
                  <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                    {checkingDownloadAccess ? (
                      <Loader2 className="w-4.5 h-4.5 text-red-600 animate-spin" />
                    ) : (
                      <FileText className="w-4.5 h-4.5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-teacher-ink text-sm">Export PDF</div>
                    <div className="text-xs text-teacher-inkLight">Print, email, or share with students</div>
                  </div>
                </button>
              </div>
              <div className="px-3 py-2 bg-teacher-paper/50 border-t border-teacher-ink/5">
                <p className="text-xs text-teacher-inkLight">
                  Save all {totalQuestions} questions with the answer key to Exports
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Share Button with Dropdown */}
      <div className="relative" ref={shareMenuRef}>
        <button
          onClick={() => {
            // Try native share first on mobile
            if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
              handleShare('native');
            } else {
              setShowShareMenu(!showShareMenu);
            }
          }}
          className="teacher-btn-secondary flex items-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          <span className="hidden sm:inline">Share</span>
        </button>

        <AnimatePresence>
          {showShareMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-teacher-ink/10 shadow-xl z-50 overflow-hidden"
            >
              <div className="p-2 space-y-1">
                {SHARE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const isCopyWithCheck = option.id === 'copy' && linkCopied;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleShare(option.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-teacher-paper transition-colors text-left"
                    >
                      <div className={`w-8 h-8 rounded-lg ${option.color} flex items-center justify-center flex-shrink-0 transition-colors`}>
                        {isCopyWithCheck ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <Icon className="w-4 h-4" />
                        )}
                      </div>
                      <span className="font-medium text-teacher-ink text-sm">
                        {isCopyWithCheck ? 'Copied!' : option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* All Quizzes Link */}
      <Link
        to={buildPath('/teacher/content?type=QUIZ')}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        <ClipboardList className="w-4 h-4" />
        <span className="hidden sm:inline">All Quizzes</span>
      </Link>
    </div>
  );

  const downloadSelectionOptions = [
    {
      id: 'pdf',
      label: 'Quiz PDF',
      description: 'Includes the answer key',
      icon: FileText,
    },
  ];

  if (loading) {
    return (
      <TeacherLayout title="Loading Quiz..." headerActions={headerActions}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-teacher-gold animate-spin mx-auto mb-4" />
            <p className="text-teacher-inkLight">Loading quiz...</p>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout title="Error" headerActions={headerActions}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-teacher-ink mb-2">Unable to Load Quiz</h2>
            <p className="text-teacher-inkLight mb-6">{error}</p>
            <Link
              to={buildPath('/teacher/content')}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Content
            </Link>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  // Results view
  if (quizCompleted) {
    const { correct, points } = calculateScore();

    return (
      <TeacherLayout
        title={content?.title || 'Quiz Results'}
        subtitle="View your quiz results"
        headerActions={headerActions}
      >
        <div className="py-8">
          <ResultsSummary
            score={correct}
            total={totalQuestions}
            totalPoints={totalPoints}
            earnedPoints={points}
            questions={questions}
            answers={answers}
            onRetry={handleRetry}
            onReview={handleReview}
          />
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout
      title={content?.title || 'Quiz'}
      subtitle={isReviewMode ? 'Review your answers' : `${totalQuestions} questions`}
      headerActions={headerActions}
    >
      <div className="max-w-5xl mx-auto pb-8">
        {/* Quiz header bar */}
        <div className="bg-white rounded-2xl shadow-lg border border-teacher-ink/5 p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Timer and stats */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-2 bg-teacher-paper rounded-xl">
                <Timer className="w-4 h-4 text-teacher-inkLight" />
                <span className="font-mono font-semibold text-teacher-ink">
                  {formatTime(timeElapsed)}
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <ProgressBar
                  current={answeredCount}
                  total={totalQuestions}
                  showLabel={false}
                />
                <span className="text-sm text-teacher-inkLight whitespace-nowrap">
                  {answeredCount}/{totalQuestions}
                </span>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
              {/* View mode toggle */}
              <div className="flex items-center bg-teacher-paper rounded-lg p-1">
                <button
                  onClick={() => setViewMode('single')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'single'
                      ? 'bg-white text-teacher-ink shadow-sm'
                      : 'text-teacher-inkLight hover:text-teacher-ink'
                  }`}
                >
                  <Target className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-teacher-ink shadow-sm'
                      : 'text-teacher-inkLight hover:text-teacher-ink'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Show/hide answers toggle */}
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className={`p-2 rounded-lg transition-colors ${
                  showAnswers
                    ? 'bg-teacher-gold/10 text-teacher-gold'
                    : 'bg-teacher-paper text-teacher-inkLight hover:text-teacher-ink'
                }`}
                title={showAnswers ? 'Hide answers' : 'Show answers'}
              >
                {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question navigation sidebar (desktop) */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-2xl shadow-lg border border-teacher-ink/5 p-4 sticky top-6">
              <h3 className="font-semibold text-teacher-ink mb-4">Questions</h3>

              <div className="grid grid-cols-5 gap-2 mb-6">
                {questions.map((_, index) => (
                  <QuestionNavPill
                    key={index}
                    number={index + 1}
                    status={getQuestionStatus(index)}
                    isActive={currentQuestion === index}
                    onClick={() => goToQuestion(index)}
                  />
                ))}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-white border-2 border-teacher-ink/20" />
                  <span className="text-teacher-inkLight">Unanswered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-teacher-chalk/10 border-2 border-teacher-chalk/30" />
                  <span className="text-teacher-inkLight">Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-amber-100 border-2 border-amber-300" />
                  <span className="text-teacher-inkLight">Flagged</span>
                </div>
                {isReviewMode && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-emerald-100 border-2 border-emerald-300" />
                      <span className="text-teacher-inkLight">Correct</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-rose-100 border-2 border-rose-300" />
                      <span className="text-teacher-inkLight">Incorrect</span>
                    </div>
                  </>
                )}
              </div>

              {/* Submit button */}
              {!isReviewMode && (
                <button
                  onClick={handleSubmit}
                  disabled={answeredCount < totalQuestions}
                  className={`
                    w-full mt-6 py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2
                    ${answeredCount === totalQuestions
                      ? 'bg-teacher-chalk text-white hover:bg-teacher-chalkLight'
                      : 'bg-teacher-paper text-teacher-inkLight cursor-not-allowed'
                    }
                  `}
                >
                  <Trophy className="w-4 h-4" />
                  Submit Quiz
                </button>
              )}

              {isReviewMode && (
                <button
                  onClick={handleRetry}
                  className="w-full mt-6 py-3 px-4 rounded-xl font-semibold bg-teacher-paper text-teacher-ink hover:bg-teacher-ink/10 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
              )}
            </div>
          </div>

          {/* Question content */}
          <div className="lg:col-span-3">
            {viewMode === 'single' ? (
              <>
                <AnimatePresence mode="wait">
                  <QuestionCard
                    key={currentQuestion}
                    question={questions[currentQuestion]}
                    questionNumber={currentQuestion + 1}
                    totalQuestions={totalQuestions}
                    selectedAnswer={answers[currentQuestion]}
                    onSelectAnswer={handleSelectAnswer}
                    showAnswer={showAnswers}
                    userAnswer={isReviewMode ? answers[currentQuestion] : undefined}
                    isReviewMode={isReviewMode}
                    isFlagged={flaggedQuestions.has(currentQuestion)}
                    onToggleFlag={handleToggleFlag}
                  />
                </AnimatePresence>

                {/* Navigation buttons */}
                <div className="flex items-center justify-between mt-6">
                  <button
                    onClick={goPrev}
                    disabled={currentQuestion === 0}
                    className="flex items-center gap-2 px-4 py-2 text-teacher-inkLight hover:text-teacher-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                  </button>

                  {/* Mobile question indicator */}
                  <div className="lg:hidden flex items-center gap-1">
                    {questions.slice(
                      Math.max(0, currentQuestion - 2),
                      Math.min(totalQuestions, currentQuestion + 3)
                    ).map((_, idx) => {
                      const actualIndex = Math.max(0, currentQuestion - 2) + idx;
                      return (
                        <button
                          key={actualIndex}
                          onClick={() => goToQuestion(actualIndex)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            actualIndex === currentQuestion
                              ? 'w-6 bg-teacher-chalk'
                              : answers[actualIndex] !== undefined
                                ? 'bg-teacher-chalk/30'
                                : 'bg-teacher-ink/20'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <button
                    onClick={goNext}
                    disabled={currentQuestion === totalQuestions - 1}
                    className="flex items-center gap-2 px-4 py-2 text-teacher-inkLight hover:text-teacher-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile submit button */}
                {!isReviewMode && (
                  <div className="lg:hidden mt-6">
                    <button
                      onClick={handleSubmit}
                      disabled={answeredCount < totalQuestions}
                      className={`
                        w-full py-3 px-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2
                        ${answeredCount === totalQuestions
                          ? 'bg-teacher-chalk text-white hover:bg-teacher-chalkLight'
                          : 'bg-teacher-paper text-teacher-inkLight cursor-not-allowed'
                        }
                      `}
                    >
                      <Trophy className="w-5 h-5" />
                      Submit Quiz ({answeredCount}/{totalQuestions} answered)
                    </button>
                  </div>
                )}
              </>
            ) : (
              // List view - show all questions
              <div className="space-y-6">
                {questions.map((question, index) => (
                  <QuestionCard
                    key={index}
                    question={question}
                    questionNumber={index + 1}
                    totalQuestions={totalQuestions}
                    selectedAnswer={answers[index]}
                    onSelectAnswer={(answer) => {
                      setAnswers((prev) => ({ ...prev, [index]: answer }));
                    }}
                    showAnswer={showAnswers}
                    userAnswer={isReviewMode ? answers[index] : undefined}
                    isReviewMode={isReviewMode}
                    isFlagged={flaggedQuestions.has(index)}
                    onToggleFlag={() => {
                      setFlaggedQuestions((prev) => {
                        const next = new Set(prev);
                        if (next.has(index)) {
                          next.delete(index);
                        } else {
                          next.add(index);
                        }
                        return next;
                      });
                    }}
                  />
                ))}

                {/* Submit button for list view */}
                {!isReviewMode && (
                  <div className="sticky bottom-4">
                    <button
                      onClick={handleSubmit}
                      disabled={answeredCount < totalQuestions}
                      className={`
                        w-full py-4 px-6 rounded-2xl font-semibold text-lg shadow-xl transition-all flex items-center justify-center gap-3
                        ${answeredCount === totalQuestions
                          ? 'bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white hover:shadow-2xl'
                          : 'bg-white text-teacher-inkLight cursor-not-allowed border border-teacher-ink/10'
                        }
                      `}
                    >
                      <Trophy className="w-6 h-6" />
                      Submit Quiz ({answeredCount}/{totalQuestions} answered)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="hidden lg:flex items-center justify-center gap-6 mt-8 text-xs text-teacher-inkLight/60">
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-white border border-teacher-ink/10 rounded text-[10px] font-mono shadow-sm">
              ← →
            </kbd>
            <span>Navigate</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-white border border-teacher-ink/10 rounded text-[10px] font-mono shadow-sm">
              F
            </kbd>
            <span>Flag question</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-white border border-teacher-ink/10 rounded text-[10px] font-mono shadow-sm">
              1-9
            </kbd>
            <span>Jump to question</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-white border border-teacher-ink/10 rounded text-[10px] font-mono shadow-sm">
              Enter
            </kbd>
            <span>Submit</span>
          </div>
        </div>
      </div>

      {/* Export loading modal */}
      <ExportLoadingModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        progress={exportProgress}
      />

      <DownloadSelectionModal
        isOpen={showDownloadSelector}
        onClose={() => setShowDownloadSelector(false)}
        title="Choose your downloads"
        subtitle={content?.title ? `"${content.title}"` : 'Select the file you want'}
        options={downloadSelectionOptions}
        defaultSelected={downloadSelectorDefaults}
        onConfirm={handleDownloadSelection}
        loading={downloadSelectorLoading}
      />

      <DownloadPaywallModal
        isOpen={showPaywall}
        onClose={() => {
          setShowPaywall(false);
          setPaywallLoading(false);
        }}
        contentTitle={content?.title}
        access={paywallContext?.access}
        requiredProduct={paywallContext?.requiredProduct}
        prices={paywallContext?.prices}
        onPurchase={handlePaywallPurchase}
        onSubscribe={handlePaywallSubscribe}
        loading={paywallLoading}
      />
    </TeacherLayout>
  );
}
