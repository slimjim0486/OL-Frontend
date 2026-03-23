import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import teacherAPI from '../../services/api/teacherAPI';
import {
  ArrowLeft,
  BookOpen,
  FileQuestion,
  Layers,
  Clock,
  GraduationCap,
  Target,
  CheckCircle,
  Lightbulb,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Eye,
  X,
  Calculator,
  Beaker,
  Languages,
  Globe,
  Play,
  Check,
  Loader2,
  RefreshCw,
  AlertCircle,
  RotateCcw,
  Download,
  FileText,
  Presentation,
} from 'lucide-react';

// CDN base URL for pre-generated sample exports
const SAMPLE_EXPORTS_CDN = 'https://pub-5f67b6f04e034f6b98ed3cd44ea0b10a.r2.dev/samples';

// Subject icons
const subjectIcons = {
  MATH: Calculator,
  SCIENCE: Beaker,
  ENGLISH: BookOpen,
  ARABIC: Languages,
  SOCIAL_STUDIES: Globe,
};

// Subject colors
const subjectColors = {
  MATH: { gradient: 'from-teacher-gold to-teacher-goldLight', bg: 'bg-teacher-gold/10', text: 'text-teacher-gold', border: 'border-teacher-gold' },
  SCIENCE: { gradient: 'from-teacher-sage to-teacher-sageLight', bg: 'bg-teacher-sage/10', text: 'text-teacher-sage', border: 'border-teacher-sage' },
  ENGLISH: { gradient: 'from-teacher-chalk to-teacher-chalkLight', bg: 'bg-teacher-chalk/10', text: 'text-teacher-chalk', border: 'border-teacher-chalk' },
  ARABIC: { gradient: 'from-teacher-plum to-teacher-plumLight', bg: 'bg-teacher-plum/10', text: 'text-teacher-plum', border: 'border-teacher-plum' },
  SOCIAL_STUDIES: { gradient: 'from-teacher-terracotta to-teacher-terracottaLight', bg: 'bg-teacher-terracotta/10', text: 'text-teacher-terracotta', border: 'border-teacher-terracotta' },
};

// Flashcard component with flip animation
const FlashcardItem = ({ card, colors }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="relative h-48 cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front */}
        <div
          className={`
            absolute inset-0 backface-hidden
            rounded-xl border-2 p-4
            ${colors.bg} ${colors.border}
            flex flex-col items-center justify-center text-center
          `}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {card.category && (
            <span className={`text-[10px] font-semibold uppercase tracking-wide ${colors.text} mb-2`}>
              {card.category}
            </span>
          )}
          <p className="font-medium text-teacher-ink text-sm leading-relaxed">
            {card.front}
          </p>
          <p className="text-xs text-teacher-inkLight mt-3">Click to flip</p>
        </div>

        {/* Back */}
        <div
          className={`
            absolute inset-0 backface-hidden
            rounded-xl border-2 p-4
            bg-gradient-to-br ${colors.gradient} text-white
            flex flex-col items-center justify-center text-center
          `}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <p className="font-medium text-sm leading-relaxed">
            {card.back}
          </p>
          {card.hint && (
            <p className="text-xs mt-2 opacity-80">
              Hint: {card.hint}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// Quiz question component
const QuizQuestion = ({ question, index, colors, showAnswer, onToggleAnswer }) => {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const isCorrect = selectedAnswer === question.correctAnswer;

  return (
    <div className="p-5 border border-teacher-ink/10 rounded-xl bg-white">
      <div className="flex items-start gap-3 mb-4">
        <span className={`
          w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
          ${colors.bg} ${colors.text} text-sm font-bold
        `}>
          {index + 1}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`
              text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full
              ${question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'}
            `}>
              {question.difficulty}
            </span>
            <span className="text-[10px] text-teacher-inkLight">
              {question.points} {question.points === 1 ? 'point' : 'points'}
            </span>
          </div>
          <p className="font-medium text-teacher-ink">{question.question}</p>
        </div>
      </div>

      {/* Options */}
      {question.options && (
        <div className="space-y-2 ml-11">
          {question.options.map((option, i) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption = option === question.correctAnswer;
            const showResult = selectedAnswer !== null;

            return (
              <button
                key={i}
                onClick={() => !showResult && setSelectedAnswer(option)}
                disabled={showResult}
                className={`
                  w-full text-left px-4 py-2.5 rounded-lg border transition-all
                  ${showResult && isCorrectOption
                    ? 'bg-green-50 border-green-300 text-green-800'
                    : showResult && isSelected && !isCorrect
                      ? 'bg-red-50 border-red-300 text-red-800'
                      : isSelected
                        ? `${colors.bg} ${colors.border} ${colors.text}`
                        : 'border-teacher-ink/10 hover:border-teacher-ink/20 hover:bg-teacher-paper/50'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <span className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                    ${showResult && isCorrectOption
                      ? 'border-green-500 bg-green-500'
                      : showResult && isSelected && !isCorrect
                        ? 'border-red-500 bg-red-500'
                        : isSelected
                          ? `${colors.border} ${colors.bg}`
                          : 'border-teacher-ink/20'
                    }
                  `}>
                    {showResult && isCorrectOption && <Check className="w-3 h-3 text-white" />}
                    {showResult && isSelected && !isCorrect && <X className="w-3 h-3 text-white" />}
                  </span>
                  <span className="text-sm">{option}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Short answer */}
      {question.type === 'short_answer' && (
        <div className="ml-11 space-y-2">
          <input
            type="text"
            placeholder="Type your answer..."
            className="w-full px-4 py-2.5 rounded-lg border border-teacher-ink/10 focus:outline-none focus:border-teacher-chalk"
            disabled={showAnswer}
          />
          {showAnswer && (
            <p className="text-sm text-teacher-ink">
              <strong>Answer:</strong> {question.correctAnswer}
            </p>
          )}
        </div>
      )}

      {/* Explanation (shown after answering) */}
      {selectedAnswer && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 ml-11 p-3 rounded-lg bg-teacher-paper/50 border border-teacher-ink/5"
        >
          <p className="text-sm text-teacher-inkLight">
            <strong className="text-teacher-ink">Explanation:</strong> {question.explanation}
          </p>
        </motion.div>
      )}

      {/* Reset button */}
      {selectedAnswer && (
        <button
          onClick={() => setSelectedAnswer(null)}
          className="mt-3 ml-11 text-xs text-teacher-inkLight hover:text-teacher-ink flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          Try again
        </button>
      )}
    </div>
  );
};

// Full Lesson Section component
const LessonSection = ({ section, index, colors, isExpanded, onToggle }) => {
  return (
    <div className="border border-teacher-ink/10 rounded-xl overflow-hidden bg-white">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-teacher-paper/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`
            w-10 h-10 rounded-xl flex items-center justify-center
            ${colors.bg} ${colors.text} font-bold
          `}>
            {index + 1}
          </div>
          <div className="text-left">
            <span className="font-semibold text-teacher-ink block">
              {section.title}
            </span>
            {section.duration && (
              <span className="text-xs text-teacher-inkLight flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" />
                {section.duration} min
              </span>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-teacher-inkLight transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-teacher-ink/10 overflow-hidden"
          >
            <div className="p-5 space-y-5">
              {/* Main Content */}
              <div className="prose prose-sm max-w-none">
                <div className="text-teacher-inkLight whitespace-pre-line leading-relaxed">
                  {section.content}
                </div>
              </div>

              {/* Activities */}
              {section.activities && section.activities.length > 0 && (
                <div className={`p-4 rounded-xl ${colors.bg}`}>
                  <h4 className={`font-semibold ${colors.text} mb-3 flex items-center gap-2`}>
                    <Play className="w-4 h-4" />
                    Classroom Activity
                  </h4>
                  {section.activities.map((activity, i) => (
                    <div key={i} className="space-y-2">
                      <p className="font-medium text-teacher-ink">{activity.name}</p>
                      <p className="text-sm text-teacher-inkLight">{activity.description}</p>
                      {activity.materials && activity.materials.length > 0 && (
                        <div className="mt-2">
                          <span className="text-xs font-semibold text-teacher-ink">Materials:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {activity.materials.map((material, j) => (
                              <span key={j} className="text-xs px-2 py-0.5 bg-white/50 rounded-full text-teacher-inkLight">
                                {material}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {activity.discussionQuestions && activity.discussionQuestions.length > 0 && (
                        <div className="mt-3">
                          <span className="text-xs font-semibold text-teacher-ink">Discussion Questions:</span>
                          <ul className="mt-1 space-y-1">
                            {activity.discussionQuestions.map((q, j) => (
                              <li key={j} className="text-xs text-teacher-inkLight flex items-start gap-2">
                                <span className={`${colors.text}`}>?</span>
                                {q}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Teaching Tips */}
              {section.teachingTips && section.teachingTips.length > 0 && (
                <div className="p-4 rounded-xl bg-teacher-gold/10 border border-teacher-gold/20">
                  <h4 className="font-semibold text-teacher-gold mb-2 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Teaching Tips
                  </h4>
                  <ul className="space-y-1">
                    {section.teachingTips.map((tip, i) => (
                      <li key={i} className="text-sm text-teacher-inkLight flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-teacher-gold flex-shrink-0 mt-0.5" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Real World Connections */}
              {section.realWorldConnections && section.realWorldConnections.length > 0 && (
                <div className="p-4 rounded-xl bg-teacher-sage/10 border border-teacher-sage/20">
                  <h4 className="font-semibold text-teacher-sage mb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Real-World Connections
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {section.realWorldConnections.map((connection, i) => (
                      <span key={i} className="text-sm px-3 py-1 bg-white/50 rounded-full text-teacher-inkLight">
                        {connection}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SamplePreviewPage = () => {
  const { sampleId } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSection, setExpandedSection] = useState(0);
  const [sample, setSample] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch sample data
  useEffect(() => {
    const fetchSample = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await teacherAPI.getSampleById(sampleId);
        if (response.success) {
          setSample(response.data);
        } else {
          setError(response.error || 'Failed to load sample');
        }
      } catch (err) {
        console.error('Error fetching sample:', err);
        setError(err.message || 'Failed to load sample content');
      } finally {
        setLoading(false);
      }
    };

    if (sampleId) {
      fetchSample();
    }
  }, [sampleId]);

  if (loading) {
    return (
      <TeacherLayout title="Loading Sample...">
        <div className="teacher-card p-12 text-center">
          <Loader2 className="w-10 h-10 animate-spin text-teacher-chalk mx-auto mb-4" />
          <p className="text-teacher-inkLight">Loading sample content...</p>
        </div>
      </TeacherLayout>
    );
  }

  if (error || !sample) {
    return (
      <TeacherLayout title="Sample Not Found">
        <div className="teacher-card p-8 text-center">
          <AlertCircle className="w-12 h-12 text-teacher-terracotta mx-auto mb-4" />
          <h2 className="font-display text-xl text-teacher-ink mb-2">
            {error || 'Sample Not Found'}
          </h2>
          <p className="text-teacher-inkLight mb-6">
            The sample you're looking for doesn't exist or couldn't be loaded.
          </p>
          <Link
            to={buildPath('/teacher/dashboard')}
            className="teacher-btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </TeacherLayout>
    );
  }

  const SubjectIcon = subjectIcons[sample.subject] || BookOpen;
  const colors = subjectColors[sample.subject] || subjectColors.ENGLISH;
  const lessonContent = sample.lessonContent;
  const quizContent = sample.quizContent;
  const flashcardContent = sample.flashcardContent;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'lesson', label: 'Full Lesson', icon: BookOpen },
    { id: 'quiz', label: 'Quiz', icon: FileQuestion, count: quizContent?.questions?.length },
    { id: 'flashcards', label: 'Flashcards', icon: Layers, count: flashcardContent?.cards?.length },
  ];

  return (
    <TeacherLayout
      title={sample.title}
      subtitle="Sample Content Preview"
      headerActions={
        <Link
          to={buildPath('/teacher/dashboard')}
          className="teacher-btn-secondary inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
      }
    >
      {/* Sample Badge Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`
          mb-6 p-4 rounded-xl
          bg-gradient-to-r ${colors.gradient}
          text-white
        `}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">Sample Content - Free to Explore</p>
              <p className="text-sm opacity-90">
                Full lesson, quiz, and flashcards included. See what Orbit Learn can create for you!
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate(buildPath('/teacher/content/create'))}
            className="
              px-4 py-2 rounded-lg
              bg-white text-teacher-ink
              font-semibold text-sm
              hover:bg-white/90 transition-colors
              flex items-center gap-2
            "
          >
            Create Your Own
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Navigation */}
          <div className="flex gap-1 p-1.5 bg-teacher-paper rounded-xl overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-1 flex items-center justify-center gap-2
                    px-4 py-2.5 rounded-lg font-medium text-sm
                    transition-all duration-200 whitespace-nowrap
                    ${activeTab === tab.id
                      ? 'bg-white text-teacher-ink shadow-sm'
                      : 'text-teacher-inkLight hover:text-teacher-ink'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.count && (
                    <span className={`
                      text-[10px] px-1.5 py-0.5 rounded-full
                      ${activeTab === tab.id ? colors.bg + ' ' + colors.text : 'bg-teacher-ink/5 text-teacher-inkLight'}
                    `}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Description Card */}
                <div className="teacher-card p-6">
                  <h3 className="font-display text-lg font-semibold text-teacher-ink mb-3">
                    About This Lesson
                  </h3>
                  <p className="text-teacher-inkLight leading-relaxed">
                    {lessonContent?.summary || sample.description}
                  </p>
                </div>

                {/* Learning Objectives */}
                {lessonContent?.objectives && (
                  <div className="teacher-card p-6">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-teacher-chalk" />
                      Learning Objectives
                    </h3>
                    <ul className="space-y-3">
                      {lessonContent.objectives.map((objective, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-teacher-sage flex-shrink-0 mt-0.5" />
                          <span className="text-teacher-inkLight">{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Vocabulary Preview */}
                {lessonContent?.vocabulary && (
                  <div className="teacher-card p-6">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-4 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-teacher-gold" />
                      Key Vocabulary ({lessonContent.vocabulary.length} terms)
                    </h3>
                    <div className="space-y-3">
                      {lessonContent.vocabulary.slice(0, 5).map((vocab, i) => (
                        <div key={i} className="p-3 rounded-lg bg-teacher-paper/50">
                          <p className={`font-semibold ${colors.text}`}>{vocab.term}</p>
                          <p className="text-sm text-teacher-inkLight mt-1">{vocab.definition}</p>
                          {vocab.example && (
                            <p className="text-xs text-teacher-inkLight mt-1 italic">
                              Example: {vocab.example}
                            </p>
                          )}
                        </div>
                      ))}
                      {lessonContent.vocabulary.length > 5 && (
                        <p className="text-sm text-teacher-inkLight text-center">
                          + {lessonContent.vocabulary.length - 5} more terms in full lesson
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Prerequisites */}
                {lessonContent?.prerequisites && lessonContent.prerequisites.length > 0 && (
                  <div className="teacher-card p-6">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-3">
                      Prerequisites
                    </h3>
                    <ul className="space-y-2">
                      {lessonContent.prerequisites.map((prereq, i) => (
                        <li key={i} className="text-sm text-teacher-inkLight flex items-center gap-2">
                          <ChevronRight className={`w-4 h-4 ${colors.text}`} />
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {/* FULL LESSON TAB */}
            {activeTab === 'lesson' && (
              <motion.div
                key="lesson"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="teacher-card p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink">
                      Lesson Sections
                    </h3>
                    <span className="text-sm text-teacher-inkLight">
                      {lessonContent?.sections?.length || 0} sections
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {lessonContent?.sections?.map((section, i) => (
                    <LessonSection
                      key={i}
                      section={section}
                      index={i}
                      colors={colors}
                      isExpanded={expandedSection === i}
                      onToggle={() => setExpandedSection(expandedSection === i ? -1 : i)}
                    />
                  ))}
                </div>

                {/* Teacher Notes */}
                {lessonContent?.teacherNotes && (
                  <div className="teacher-card p-6 bg-gradient-to-br from-teacher-plum/5 to-transparent">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-3 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-teacher-plum" />
                      Teacher Notes
                    </h3>
                    <p className="text-sm text-teacher-inkLight leading-relaxed">
                      {lessonContent.teacherNotes}
                    </p>
                  </div>
                )}

                {/* Summary Points */}
                {lessonContent?.summaryPoints && (
                  <div className="teacher-card p-6">
                    <h3 className="font-display text-lg font-semibold text-teacher-ink mb-4">
                      Key Takeaways
                    </h3>
                    <ul className="space-y-2">
                      {lessonContent.summaryPoints.map((point, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle className={`w-5 h-5 ${colors.text} flex-shrink-0 mt-0.5`} />
                          <span className="text-teacher-inkLight text-sm">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}

            {/* QUIZ TAB */}
            {activeTab === 'quiz' && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="teacher-card p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-teacher-ink">
                        {quizContent?.title || 'Assessment Quiz'}
                      </h3>
                      <p className="text-sm text-teacher-inkLight">
                        {quizContent?.estimatedTime} minutes - {quizContent?.totalPoints} points total
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text}`}>
                      {quizContent?.questions?.length || 0} Questions
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {quizContent?.questions?.map((question, i) => (
                    <QuizQuestion
                      key={question.id || i}
                      question={question}
                      index={i}
                      colors={colors}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* FLASHCARDS TAB */}
            {activeTab === 'flashcards' && (
              <motion.div
                key="flashcards"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="teacher-card p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-teacher-ink">
                        {flashcardContent?.title || 'Flashcard Deck'}
                      </h3>
                      <p className="text-sm text-teacher-inkLight">
                        Click any card to flip and reveal the answer
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors.bg} ${colors.text}`}>
                      {flashcardContent?.cards?.length || 0} Cards
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {flashcardContent?.cards?.map((card, i) => (
                    <FlashcardItem
                      key={card.id || i}
                      card={card}
                      colors={colors}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats Card */}
          <div className="teacher-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center
                bg-gradient-to-br ${colors.gradient}
              `}>
                <SubjectIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className={`text-xs font-semibold uppercase tracking-wide ${colors.text}`}>
                  {sample.subject.replace('_', ' ')}
                </span>
                <p className="font-display font-semibold text-teacher-ink">
                  Grade {sample.gradeLevel}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-teacher-ink/5">
                <span className="text-sm text-teacher-inkLight flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Duration
                </span>
                <span className="font-medium text-teacher-ink">
                  {sample.estimatedDuration} min
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-teacher-ink/5">
                <span className="text-sm text-teacher-inkLight flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Sections
                </span>
                <span className="font-medium text-teacher-ink">
                  {lessonContent?.sections?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-teacher-ink/5">
                <span className="text-sm text-teacher-inkLight flex items-center gap-2">
                  <FileQuestion className="w-4 h-4" />
                  Quiz Questions
                </span>
                <span className="font-medium text-teacher-ink">
                  {quizContent?.questions?.length || 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-teacher-inkLight flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Flashcards
                </span>
                <span className="font-medium text-teacher-ink">
                  {flashcardContent?.cards?.length || 0}
                </span>
              </div>
            </div>

            {/* Tags */}
            {sample.tags && sample.tags.length > 0 && (
              <div className="mt-4 pt-4 border-t border-teacher-ink/5">
                <p className="text-xs font-semibold text-teacher-inkLight mb-2">TAGS</p>
                <div className="flex flex-wrap gap-1">
                  {sample.tags.map((tag, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 bg-teacher-paper rounded-full text-teacher-inkLight">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Export Sample Card */}
          <div className="teacher-card p-6">
            <h3 className="font-display text-lg font-semibold text-teacher-ink mb-2 flex items-center gap-2">
              <Download className="w-5 h-5 text-teacher-chalk" />
              Try Download
            </h3>
            <p className="text-sm text-teacher-inkLight mb-4">
              Download this sample to see how your content looks in PDF and PowerPoint formats.
            </p>

            <div className="space-y-2">
              {/* Lesson PDF */}
              <a
                href={`${SAMPLE_EXPORTS_CDN}/${sample.id}/${sample.id}-lesson.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-teacher-ink/10 hover:border-teacher-chalk/30 hover:bg-teacher-paper/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-teacher-ink text-sm">Lesson PDF</p>
                  <p className="text-xs text-teacher-inkLight">Full lesson with activities</p>
                </div>
                <Download className="w-4 h-4 text-teacher-inkLight group-hover:text-teacher-chalk transition-colors" />
              </a>

              {/* Lesson PowerPoint */}
              <a
                href={`${SAMPLE_EXPORTS_CDN}/${sample.id}/${sample.id}-lesson.pptx`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-teacher-ink/10 hover:border-teacher-chalk/30 hover:bg-teacher-paper/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <Presentation className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-teacher-ink text-sm">Lesson PowerPoint</p>
                  <p className="text-xs text-teacher-inkLight">Slides for classroom use</p>
                </div>
                <Download className="w-4 h-4 text-teacher-inkLight group-hover:text-teacher-chalk transition-colors" />
              </a>

              {/* Quiz PDF */}
              <a
                href={`${SAMPLE_EXPORTS_CDN}/${sample.id}/${sample.id}-quiz.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-teacher-ink/10 hover:border-teacher-chalk/30 hover:bg-teacher-paper/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <FileQuestion className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-teacher-ink text-sm">Quiz PDF</p>
                  <p className="text-xs text-teacher-inkLight">Printable assessment</p>
                </div>
                <Download className="w-4 h-4 text-teacher-inkLight group-hover:text-teacher-chalk transition-colors" />
              </a>

              {/* Flashcards PDF */}
              <a
                href={`${SAMPLE_EXPORTS_CDN}/${sample.id}/${sample.id}-flashcards.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-teacher-ink/10 hover:border-teacher-chalk/30 hover:bg-teacher-paper/50 transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-teacher-ink text-sm">Flashcards PDF</p>
                  <p className="text-xs text-teacher-inkLight">Print & cut study cards</p>
                </div>
                <Download className="w-4 h-4 text-teacher-inkLight group-hover:text-teacher-chalk transition-colors" />
              </a>
            </div>
          </div>

          {/* CTA Card */}
          <div className="teacher-card teacher-accent-border p-6 bg-gradient-to-br from-teacher-gold/5 to-transparent">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-teacher-gold/20">
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
              <div>
                <p className="font-semibold text-teacher-ink text-sm">
                  Like what you see?
                </p>
                <p className="text-xs text-teacher-inkLight">
                  Create your own content!
                </p>
              </div>
            </div>
            <p className="text-sm text-teacher-inkLight mb-4">
              Generate lessons, quizzes, and flashcards tailored to your curriculum in minutes.
            </p>
            <button
              onClick={() => navigate(buildPath('/teacher/content/create'))}
              className="
                w-full py-3 px-4 rounded-xl
                bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight
                text-white font-semibold
                shadow-[0_4px_0_#1E4035]
                hover:shadow-[0_6px_0_#1E4035]
                hover:-translate-y-0.5
                active:shadow-[0_2px_0_#1E4035]
                active:translate-y-0.5
                transition-all duration-150
                flex items-center justify-center gap-2
              "
            >
              <Sparkles className="w-4 h-4" />
              Create Content
            </button>
          </div>
        </div>
      </div>

      {/* CSS for 3D flip effect */}
      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
      `}</style>
    </TeacherLayout>
  );
};

export default SamplePreviewPage;
