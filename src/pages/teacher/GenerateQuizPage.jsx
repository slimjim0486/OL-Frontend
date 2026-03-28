import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import { useTeacherDefaults, saveTeacherDefaults } from '../../hooks/useTeacherDefaults';
import TrySampleButton from '../../components/teacher/TrySampleButton';
import FirstGenerationCelebration, { recordGeneration, getGenerationCount } from '../../components/teacher/FirstGenerationCelebration';
import {
  ArrowLeft,
  FileQuestion,
  Sparkles,
  Zap,
  Check,
  Loader2,
  Upload,
  FileText,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Copy,
  Download,
  Save,
  RefreshCw,
  BookOpen,
  ClipboardList,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from 'lucide-react';

// Ollie Avatar
const OllieAvatar = ({ size = 'md', animate = false }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10 sm:w-12 sm:h-12',
    lg: 'w-14 h-14 sm:w-16 sm:h-16',
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex-shrink-0 border-2 border-teacher-gold/20 bg-teacher-paper`}>
      <img
        src="/assets/images/ollie-avatar.png"
        alt="Ollie"
        className={`w-full h-full object-cover ${animate ? 'animate-pulse' : ''}`}
      />
    </div>
  );
};

const GRADE_LEVELS = [
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
  { value: '6', label: '6th Grade' },
  { value: '7', label: '7th Grade' },
  { value: '8', label: '8th Grade' },
  { value: '9', label: '9th Grade' },
  { value: '10', label: '10th Grade' },
  { value: '11', label: '11th Grade' },
  { value: '12', label: '12th Grade' },
];

const QUESTION_TYPES = [
  { value: 'multiple_choice', label: 'Multiple Choice', icon: ClipboardList },
  { value: 'true_false', label: 'True/False', icon: CheckCircle2 },
  { value: 'fill_blank', label: 'Fill in the Blank', icon: FileText },
  { value: 'short_answer', label: 'Short Answer', icon: HelpCircle },
];

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', description: 'Basic recall and understanding' },
  { value: 'medium', label: 'Medium', description: 'Application and analysis' },
  { value: 'hard', label: 'Hard', description: 'Synthesis and evaluation' },
  { value: 'mixed', label: 'Mixed', description: 'Variety of difficulty levels' },
];

const MIN_QUIZ_INPUT_LENGTH = 5;

const getQuizGenerateDisabledReason = ({
  generating,
  inputMode,
  content,
  selectedFile,
  selectedLesson,
  quizConfig,
}) => {
  if (generating) return '';

  const normalizedContent = content.trim();

  if (inputMode === 'file') {
    if (!selectedFile) return 'Upload a PDF or PowerPoint above first.';
    if (normalizedContent.length < MIN_QUIZ_INPUT_LENGTH) {
      return 'Click "Extract Content" above so Ollie has source text for the quiz.';
    }
  }

  if (inputMode === 'lesson') {
    if (!selectedLesson) return 'Select a lesson above to generate a quiz from.';
    if (normalizedContent.length < MIN_QUIZ_INPUT_LENGTH) {
      return 'The selected lesson does not have enough content to generate a quiz.';
    }
  }

  if (normalizedContent.length < MIN_QUIZ_INPUT_LENGTH) {
    return 'Add a topic or source text above to enable quiz generation.';
  }

  if (quizConfig.questionTypes.length === 0) {
    return 'Select at least one question type.';
  }

  return '';
};

function buildQuizAgentPrefill(state) {
  const prefillPayload =
    state?.quizPrefill && typeof state.quizPrefill === 'object' ? state.quizPrefill : null;
  if (!prefillPayload) return {};
  const prefillData =
    prefillPayload?.prefillData && typeof prefillPayload.prefillData === 'object'
      ? prefillPayload.prefillData
      : {};
  const prefillPrompt = String(prefillPayload?.prefillPrompt || '').trim();

  return {
    topic: String(prefillData.topic || '').trim(),
    gradeLevel: String(prefillData.gradeLevel || '').trim(),
    questionCount: prefillData.questionCount ? Number(prefillData.questionCount) : undefined,
    difficulty: String(prefillData.difficulty || '').trim(),
    questionTypes: Array.isArray(prefillData.questionTypes) ? prefillData.questionTypes : undefined,
    additionalContext: prefillPrompt,
  };
}

const GenerateQuizPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { buildPath } = useLocalizedPath();
  const { teacher, quota, refreshQuota } = useTeacherAuth();
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Credit limit modal hook
  const {
    showLimitModal,
    setShowLimitModal,
    modalProps,
    showModal,
    checkCredits,
    percentUsed,
    creditsRemaining,
    isTrialActive,
    isUnlimited,
    OPERATION_CREDITS,
  } = useTeacherCreditLimit();
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';
  const teacherDefaults = useTeacherDefaults();

  // Input state
  const [inputMode, setInputMode] = useState('text'); // 'text', 'file', 'lesson'
  const [content, setContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [existingLessons, setExistingLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Quiz configuration
  const [quizConfig, setQuizConfig] = useState({
    title: '',
    questionCount: 10,
    questionTypes: ['multiple_choice', 'true_false'],
    difficulty: 'mixed',
    gradeLevel: '',
  });

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [error, setError] = useState(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);
  const quizGenerateDisabledReason = getQuizGenerateDisabledReason({
    generating,
    inputMode,
    content,
    selectedFile,
    selectedLesson,
    quizConfig,
  });
  const isQuizGenerateDisabled = generating || Boolean(quizGenerateDisabledReason);
  // Load existing lessons on mount
  useEffect(() => {
    loadExistingLessons();
  }, []);

  // Apply prefill from agent chat navigation
  useEffect(() => {
    const state = location.state;
    if (!state?.fromAgentChat) return;

    const prefill = buildQuizAgentPrefill(state);
    if (!prefill.topic && !prefill.gradeLevel && !prefill.additionalContext) return;

    if (prefill.topic) {
      setContent(prefill.topic);
      setInputMode('text');
    }
    setQuizConfig((prev) => ({
      ...prev,
      ...(prefill.gradeLevel ? { gradeLevel: prefill.gradeLevel } : {}),
      ...(prefill.questionCount ? { questionCount: prefill.questionCount } : {}),
      ...(prefill.difficulty ? { difficulty: prefill.difficulty } : {}),
      ...(prefill.questionTypes ? { questionTypes: prefill.questionTypes } : {}),
    }));

    // Clear location state to prevent re-applying on navigation
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate]);

  // Apply smart defaults (grade level from profile or last usage)
  useEffect(() => {
    if (!teacherDefaults.loaded) return;
    setQuizConfig((prev) => ({
      ...prev,
      gradeLevel: prev.gradeLevel || teacherDefaults.gradeLevel,
    }));
  }, [teacherDefaults.loaded, teacherDefaults.gradeLevel]);

  const parseLessonContent = (lessonContent) => {
    if (!lessonContent) return null;
    if (typeof lessonContent === 'string') {
      try {
        return JSON.parse(lessonContent);
      } catch {
        return { rawContent: lessonContent };
      }
    }
    return lessonContent;
  };

  const buildLessonText = (lesson) => {
    const lc = parseLessonContent(lesson.lessonContent);
    const parts = [];

    if (lc) {
      if (lc.title) parts.push(lc.title);
      if (lc.summary) parts.push(lc.summary);
      if (Array.isArray(lc.sections)) {
        lc.sections.forEach(section => {
          if (section.title) parts.push(section.title);
          if (section.content) parts.push(section.content);
        });
      }
      if (Array.isArray(lc.vocabulary)) {
        lc.vocabulary.forEach(vocab => {
          if (vocab.term && vocab.definition) {
            parts.push(`${vocab.term}: ${vocab.definition}`);
          }
        });
      }
      if (Array.isArray(lc.objectives)) {
        parts.push(...lc.objectives);
      }
      if (lc.teacherNotes) parts.push(lc.teacherNotes);
      if (Array.isArray(lc.summaryPoints)) {
        parts.push(...lc.summaryPoints);
      }
      if (lc.rawContent) parts.push(lc.rawContent);
    }

    const structuredText = parts.filter(Boolean).join('\n\n').trim();
    if (structuredText) return structuredText;
    if (lesson.extractedText) return lesson.extractedText;
    return lesson.description || '';
  };

  const loadExistingLessons = async () => {
    try {
      setLoadingLessons(true);
      const result = await teacherAPI.listContent({
        contentType: 'LESSON',
        limit: 50,
        sortBy: 'updatedAt',
        sortOrder: 'desc',
      });
      if (result.success) {
        const lessons = Array.isArray(result.data)
          ? result.data
          : result.data?.content || [];
        setExistingLessons(lessons);
      }
    } catch (err) {
      console.error('Failed to load lessons:', err);
    } finally {
      setLoadingLessons(false);
    }
  };

  const formatCredits = (num) => {
    if (!num) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toString();
  };

  // File handling
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' &&
          file.type !== 'application/vnd.ms-powerpoint' &&
          file.type !== 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
        setError('Please select a PDF or PowerPoint file');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError('Files must be under 50MB');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag and drop handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set isDragging to false if we're leaving the drop zone entirely
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type !== 'application/pdf' &&
          file.type !== 'application/vnd.ms-powerpoint' &&
          file.type !== 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
        setError('Please drop a PDF or PowerPoint file');
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError('Files must be under 50MB');
        return;
      }
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleAnalyzeFile = async () => {
    if (!selectedFile) return;

    setUploadingFile(true);
    setError(null);

    try {
      const result = await teacherAPI.analyzeDocument(selectedFile);
      if (result.success) {
        setContent(result.data.extractedText || '');
        setQuizConfig(prev => ({
          ...prev,
          title: `Quiz: ${result.data.suggestedTitle || selectedFile.name}`,
          gradeLevel: result.data.detectedGradeLevel || prev.gradeLevel,
        }));
        setInputMode('text');
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze document');
    } finally {
      setUploadingFile(false);
    }
  };

  // Lesson selection
  const handleSelectLesson = (lesson) => {
    setSelectedLesson(lesson);
    const lessonText = buildLessonText(lesson);
    setContent(lessonText);
    setError(lessonText ? null : 'Selected lesson has no usable content to generate a quiz.');
    setQuizConfig(prev => ({
      ...prev,
      title: `Quiz: ${lesson.title}`,
      gradeLevel: lesson.gradeLevel || prev.gradeLevel,
    }));
  };

  // Question type toggle
  const toggleQuestionType = (type) => {
    setQuizConfig(prev => {
      const types = prev.questionTypes.includes(type)
        ? prev.questionTypes.filter(t => t !== type)
        : [...prev.questionTypes, type];
      return { ...prev, questionTypes: types.length > 0 ? types : [type] };
    });
  };

  // Estimate credits for quiz generation
  const estimateQuizCredits = () => {
    return OPERATION_CREDITS.QUIZ_GENERATION || 3;
  };

  // Generate quiz
  const handleGenerateQuiz = async () => {
    const normalizedContent = content.trim();

    if (!normalizedContent || normalizedContent.length < MIN_QUIZ_INPUT_LENGTH) {
      setError('Please enter a topic or source text before generating a quiz.');
      return;
    }

    if (quizConfig.questionTypes.length === 0) {
      setError('Please select at least one question type.');
      return;
    }

    const estimatedCreditsNeeded = estimateQuizCredits();
    const canProceed = checkCredits('QUIZ_GENERATION', estimatedCreditsNeeded, { showWarningAt90: true });

    if (!canProceed) {
      setError('Unable to generate this quiz right now.');
      return;
    }

    setGenerating(true);
    setError(null);
    setGeneratedQuiz(null);

    try {
      const quizRequest = {
        content: normalizedContent,
        title: quizConfig.title || 'Generated Quiz',
        questionCount: quizConfig.questionCount,
        questionTypes: quizConfig.questionTypes,
        difficulty: quizConfig.difficulty,
        gradeLevel: quizConfig.gradeLevel || undefined,
      };
      const quizResult = selectedLesson?.id
        ? await teacherAPI.generateQuiz(selectedLesson.id, quizRequest, false)
        : await teacherAPI.generateQuizPreview(quizRequest);

      if (quizResult.success) {
        setGeneratedQuiz(quizResult.data);
        saveTeacherDefaults({ gradeLevel: quizConfig.gradeLevel });
        const count = recordGeneration();
        if (count === 1) setShowCelebration(true);
        refreshQuota?.();
      } else {
        throw new Error(quizResult.error || 'Quiz generation failed');
      }
    } catch (err) {
      const message = err.message?.toLowerCase?.() || '';
      const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
      const isCreditError =
        err.code === 'QUOTA_EXCEEDED' ||
        err.status === 402 ||
        code.includes('credit') ||
        code.includes('quota') ||
        message.includes('credit') ||
        message.includes('quota') ||
        message.includes('payment required');

      // Handle quota exceeded - show upgrade modal
      if (isCreditError) {
        if (isUnlimited || isDownloadPricing) {
          setError('Unable to generate quiz right now. Please try again.');
          return;
        }
        const creditsNeededMatch = err.message?.match(/need\s+(\d+)\s+credit/i);
        const creditsNeeded = creditsNeededMatch ? parseInt(creditsNeededMatch[1], 10) : estimatedCreditsNeeded;
        const usagePercent = typeof percentUsed === 'number'
          ? percentUsed
          : quota?.quota?.percentUsed ?? 100;
        const mode = usagePercent >= 100 || creditsRemaining <= 0 ? 'limit_reached' : 'insufficient';
        showModal(mode, creditsNeeded);
        return;
      }
      setError(err.message || 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  // Save quiz as standalone content
  const handleSaveQuiz = async () => {
    if (!generatedQuiz) return;

    setSaving(true);
    try {
      const result = await teacherAPI.createContent({
        title: generatedQuiz.title || quizConfig.title || 'Generated Quiz',
        description: `Quiz with ${generatedQuiz.questions?.length || 0} questions`,
        contentType: 'QUIZ',
        quizContent: generatedQuiz,
        gradeLevel: quizConfig.gradeLevel || undefined,
        status: 'PUBLISHED',
      });

      if (result.success) {
        const contentId = result.data.id;
        const accessResponse = await teacherAPI.getDownloadAccess(contentId);
        const access = accessResponse.data || accessResponse;
        const allowed = Boolean(access?.canDownload || access?.isSubscriber || access?.hasPdf || access?.hasBundle);

        if (!allowed) {
          setPaywallContext({
            requiredProduct: 'SUBSCRIPTION',
            access,
            prices: access?.prices,
            triggerType: 'pdf',
          });
          setShowPaywall(true);
          return;
        }

        try {
          const { blob, filename } = await teacherAPI.exportContentPDF(contentId, { includeAnswers: true });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          refreshQuota?.();
        } catch (exportErr) {
          if (exportErr?.status === 403) {
            setPaywallContext({
              requiredProduct: 'SUBSCRIPTION',
              access: {
                ...access,
                ...(exportErr?.data || {}),
                prices: access?.prices,
              },
              prices: access?.prices,
              triggerType: 'pdf',
            });
            setShowPaywall(true);
            return;
          }
          // PDF export failed — navigate to quiz page as fallback so they can retry
          navigate(buildPath(`/teacher/quiz/${contentId}`));
          return;
        }
      } else {
        throw new Error(result.error || 'Failed to save quiz');
      }
    } catch (err) {
      setError(err.message || 'Failed to save quiz');
    } finally {
      setSaving(false);
    }
  };

  const handlePaywallSubscribe = async (tierOrPlan, maybePlan) => {
    setPaywallLoading(true);
    try {
      const resolvedPlan = typeof maybePlan === 'string' ? maybePlan : tierOrPlan;
      const redirectUrl = window.location.href;
      const response = await teacherAPI.createUnlimitedCheckout(resolvedPlan, redirectUrl, redirectUrl);
      const url = response.data?.url || response.url;
      if (url) {
        window.location.href = url;
      }
    } catch (paywallError) {
      setError(paywallError.message || 'Failed to start subscription. Please try again.');
      setPaywallLoading(false);
    }
  };

  // Regenerate quiz
  const handleRegenerateQuiz = () => {
    setGeneratedQuiz(null);
    handleGenerateQuiz();
  };

  // Get question type icon
  const getQuestionIcon = (type) => {
    const config = QUESTION_TYPES.find(t => t.value === type);
    return config?.icon || HelpCircle;
  };

  const headerActions = (
    <Link
      to={buildPath('/teacher/dashboard')}
      className="teacher-btn-secondary flex items-center gap-2"
    >
      <ArrowLeft className="w-4 h-4" />
      <span className="hidden sm:inline">Back to Dashboard</span>
    </Link>
  );

  return (
    <TeacherLayout
      title="Generate Quiz"
      subtitle="Create AI-powered quizzes from any content"
      headerActions={headerActions}
    >
      <div className="max-w-5xl mx-auto">
        {/* Try a Sample — shown when form is empty */}
        {!content && !selectedFile && !selectedLesson && !generatedQuiz && (
          <div className="mb-6 flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-teacher-gold/8 to-transparent border border-teacher-gold/15">
            <span className="text-sm text-teacher-inkLight">First time? Try a sample:</span>
            <TrySampleButton
              label="Fractions — 3rd Grade"
              onClick={() => {
                setContent('Fractions: adding and subtracting fractions with like denominators, comparing fractions, equivalent fractions');
                setInputMode('text');
                setQuizConfig(prev => ({ ...prev, gradeLevel: '3', questionCount: 10, difficulty: 'mixed' }));
              }}
            />
          </div>
        )}

        {/* Main Container */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Input & Configuration */}
          <div className="space-y-6">
            {/* Input Section */}
            <div className="teacher-card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teacher-gold to-teacher-goldLight flex items-center justify-center">
                  <FileQuestion className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-teacher-ink">Source Content</h2>
                  <p className="text-sm text-teacher-inkLight">What should the quiz be based on?</p>
                </div>
              </div>

              {/* Input Mode Tabs */}
              <div className="flex gap-2 mb-4 p-1 bg-teacher-paper rounded-xl">
                {[
                  { id: 'text', label: 'Paste Text', icon: FileText },
                  { id: 'file', label: 'Upload File', icon: Upload },
                  { id: 'lesson', label: 'From Lesson', icon: BookOpen },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setInputMode(id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      inputMode === id
                        ? 'bg-white text-teacher-ink shadow-sm'
                        : 'text-teacher-inkLight hover:text-teacher-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              {/* Text Input */}
              {inputMode === 'text' && (
                <div>
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Enter a topic, standard, lesson summary, or paste source text for the quiz..."
                    className="w-full h-48 px-4 py-3 border border-teacher-ink/10 rounded-xl text-sm resize-none focus:outline-none focus:border-teacher-gold focus:ring-2 focus:ring-teacher-gold/10 transition-all"
                  />
                  <div className="flex justify-between items-center mt-2 text-xs text-teacher-inkLight">
                    <span>{content.length} characters</span>
                    <span className={content.trim().length >= MIN_QUIZ_INPUT_LENGTH ? 'text-teacher-sage' : 'text-teacher-coral'}>
                      {content.trim().length >= MIN_QUIZ_INPUT_LENGTH ? 'Ready to generate' : 'Add a topic or short source text'}
                    </span>
                  </div>
                </div>
              )}

              {/* File Upload */}
              {inputMode === 'file' && (
                <div>
                  {!selectedFile ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragEnter={handleDragEnter}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                        isDragging
                          ? 'border-teacher-gold bg-teacher-gold/10 scale-[1.02]'
                          : 'border-teacher-ink/20 hover:border-teacher-gold hover:bg-teacher-gold/5'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf,.pdf,.ppt,.pptx"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center transition-all ${
                        isDragging ? 'bg-teacher-gold/20 scale-110' : 'bg-teacher-gold/10'
                      }`}>
                        <Upload className={`w-6 h-6 text-teacher-gold transition-transform ${isDragging ? 'scale-110' : ''}`} />
                      </div>
                      <p className="text-sm font-medium text-teacher-ink mb-1">
                        {isDragging ? 'Drop your file here!' : 'Drop your file here or click to browse'}
                      </p>
                      <p className="text-xs text-teacher-inkLight">
                        Supports PDF and PowerPoint (up to 10MB)
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-teacher-paper rounded-xl">
                        <div className="w-10 h-10 rounded-lg bg-teacher-coral/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-teacher-coral" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-teacher-ink truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-teacher-inkLight">
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                        <button
                          onClick={handleRemoveFile}
                          className="p-1.5 text-teacher-inkLight hover:text-teacher-coral hover:bg-teacher-coral/10 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={handleAnalyzeFile}
                        disabled={uploadingFile}
                        className="w-full py-2.5 px-4 bg-teacher-gold text-white font-medium rounded-xl hover:bg-teacher-goldLight disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                      >
                        {uploadingFile ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Extract Content
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Lesson Selection */}
              {inputMode === 'lesson' && (
                <div>
                  {loadingLessons ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 text-teacher-gold animate-spin" />
                    </div>
                  ) : existingLessons.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 text-teacher-inkLight/50" />
                      <p className="text-sm text-teacher-inkLight mb-3">No lessons found</p>
                      <Link
                        to={buildPath('/teacher/content/create')}
                        className="text-sm text-teacher-chalk hover:underline"
                      >
                        Create your first lesson
                      </Link>
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {existingLessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          onClick={() => handleSelectLesson(lesson)}
                          className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                            selectedLesson?.id === lesson.id
                              ? 'border-teacher-gold bg-teacher-gold/5'
                              : 'border-teacher-ink/10 hover:border-teacher-ink/20'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              selectedLesson?.id === lesson.id
                                ? 'bg-teacher-gold text-white'
                                : 'bg-teacher-chalk/10 text-teacher-chalk'
                            }`}>
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-teacher-ink text-sm truncate">
                                {lesson.title}
                              </p>
                              <p className="text-xs text-teacher-inkLight mt-0.5">
                                {lesson.subject && `${lesson.subject} • `}
                                {lesson.gradeLevel && `Grade ${lesson.gradeLevel} • `}
                                {new Date(lesson.updatedAt).toLocaleDateString()}
                              </p>
                            </div>
                            {selectedLesson?.id === lesson.id && (
                              <Check className="w-5 h-5 text-teacher-gold flex-shrink-0" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quiz Configuration */}
            <div className="teacher-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-teacher-ink">Quiz Settings</h3>
                {isDownloadPricing ? (
                  <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-teacher-chalk/10 text-teacher-chalk text-xs">
                    <Sparkles className="w-3 h-3" />
                    Free to generate
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-teacher-gold/10 text-teacher-gold text-xs">
                    <Zap className="w-3 h-3" />
                    ~{formatCredits(quizConfig.questionCount * 150)} credits
                  </div>
                )}
              </div>

              {/* Title */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                  Quiz Title
                </label>
                <input
                  type="text"
                  value={quizConfig.title}
                  onChange={(e) => setQuizConfig(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter quiz title..."
                  className="w-full px-3 py-2.5 border border-teacher-ink/10 rounded-xl text-sm focus:outline-none focus:border-teacher-gold focus:ring-2 focus:ring-teacher-gold/10 transition-all"
                />
              </div>

              {/* Question Count */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                  Number of Questions: <span className="text-teacher-ink font-semibold">{quizConfig.questionCount}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={quizConfig.questionCount}
                  onChange={(e) => setQuizConfig(prev => ({ ...prev, questionCount: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-teacher-ink/10 rounded-lg appearance-none cursor-pointer accent-teacher-gold"
                />
                <div className="flex justify-between text-xs text-teacher-inkLight mt-1">
                  <span>5</span>
                  <span>30</span>
                </div>
              </div>

              {/* Question Types */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-teacher-inkLight mb-2">
                  Question Types
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {QUESTION_TYPES.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => toggleQuestionType(value)}
                      className={`flex items-center gap-2 px-3 py-2 border rounded-xl text-sm transition-all ${
                        quizConfig.questionTypes.includes(value)
                          ? 'border-teacher-gold bg-teacher-gold/5 text-teacher-gold'
                          : 'border-teacher-ink/10 text-teacher-inkLight hover:border-teacher-ink/20'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="truncate">{label}</span>
                      {quizConfig.questionTypes.includes(value) && (
                        <Check className="w-3 h-3 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced Options Toggle */}
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm text-teacher-inkLight hover:text-teacher-ink transition-colors mb-4"
              >
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Advanced Options
              </button>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    {/* Difficulty */}
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-2">
                        Difficulty Level
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {DIFFICULTY_LEVELS.map(({ value, label, description }) => (
                          <button
                            key={value}
                            onClick={() => setQuizConfig(prev => ({ ...prev, difficulty: value }))}
                            className={`text-left p-3 border rounded-xl transition-all ${
                              quizConfig.difficulty === value
                                ? 'border-teacher-gold bg-teacher-gold/5'
                                : 'border-teacher-ink/10 hover:border-teacher-ink/20'
                            }`}
                          >
                            <p className={`font-medium text-sm ${
                              quizConfig.difficulty === value ? 'text-teacher-gold' : 'text-teacher-ink'
                            }`}>
                              {label}
                            </p>
                            <p className="text-xs text-teacher-inkLight mt-0.5">{description}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Grade Level */}
                    <div>
                      <label className="block text-sm font-medium text-teacher-inkLight mb-1.5">
                        Grade Level
                      </label>
                      <select
                        value={quizConfig.gradeLevel}
                        onChange={(e) => setQuizConfig(prev => ({ ...prev, gradeLevel: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-teacher-ink/10 rounded-xl text-sm bg-white focus:outline-none focus:border-teacher-gold focus:ring-2 focus:ring-teacher-gold/10 transition-all"
                      >
                        <option value="">Select grade level (optional)</option>
                        {GRADE_LEVELS.map(({ value, label }) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 bg-teacher-coral/10 border border-teacher-coral/20 rounded-xl flex items-start gap-2 text-teacher-coral text-sm">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Generate Button */}
              <div className="mt-4">
                <button
                  onClick={handleGenerateQuiz}
                  disabled={isQuizGenerateDisabled}
                  className="w-full py-3 px-6 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-white font-semibold rounded-xl hover:shadow-teacher-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating Quiz...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Quiz
                    </>
                  )}
                </button>
                {quizGenerateDisabledReason && (
                  <div className="mt-2 flex items-start gap-2 text-xs text-teacher-inkLight">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-teacher-gold" />
                    <span>{quizGenerateDisabledReason}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Preview */}
          <div>
            <div className="teacher-card p-5 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-teacher-ink">Quiz Preview</h3>
                {generatedQuiz && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRegenerateQuiz}
                      disabled={generating}
                      className="p-2 text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-lg transition-colors"
                      title="Regenerate"
                    >
                      <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                )}
              </div>

              {!generatedQuiz && !generating ? (
                <div className="text-center py-12">
                  <div className="relative w-20 h-20 mx-auto mb-4">
                    <OllieAvatar size="lg" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-teacher-gold flex items-center justify-center">
                      <FileQuestion className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <h4 className="font-medium text-teacher-ink mb-2">Ready to Create Your Quiz!</h4>
                  <p className="text-sm text-teacher-inkLight max-w-xs mx-auto">
                    Add your content on the left, configure your quiz settings, and I'll generate engaging questions for your students.
                  </p>
                </div>
              ) : generating ? (
                <div className="text-center py-12">
                  <div className="relative w-20 h-20 mx-auto mb-4">
                    <OllieAvatar size="lg" animate />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-teacher-gold flex items-center justify-center animate-pulse">
                      <Sparkles className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <h4 className="font-medium text-teacher-ink mb-2">Crafting Your Quiz...</h4>
                  <p className="text-sm text-teacher-inkLight">
                    Creating {quizConfig.questionCount} questions with varying difficulty
                  </p>
                  <div className="mt-4 w-48 h-2 mx-auto bg-teacher-ink/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teacher-gold to-teacher-goldLight animate-pulse" style={{ width: '60%' }} />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {/* Quiz Header */}
                  <div className="p-4 bg-gradient-to-r from-teacher-gold/10 to-teacher-goldLight/10 rounded-xl">
                    <h4 className="font-semibold text-teacher-ink">{generatedQuiz.title}</h4>
                    <div className="flex items-center gap-3 mt-2 text-sm text-teacher-inkLight">
                      <span>{generatedQuiz.questions?.length || 0} questions</span>
                      <span>•</span>
                      <span>{generatedQuiz.totalPoints || 0} points</span>
                      <span>•</span>
                      <span>~{generatedQuiz.estimatedTime || 10} min</span>
                    </div>
                  </div>

                  {/* Questions */}
                  {generatedQuiz.questions?.map((question, index) => {
                    const Icon = getQuestionIcon(question.type);
                    return (
                      <div key={question.id || index} className="p-4 border border-teacher-ink/10 rounded-xl">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0 text-teacher-chalk font-semibold text-sm">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-teacher-ink/5 rounded text-xs text-teacher-inkLight">
                                <Icon className="w-3 h-3" />
                                {QUESTION_TYPES.find(t => t.value === question.type)?.label || question.type}
                              </span>
                              <span className="text-xs text-teacher-inkLight">
                                {question.points || 1} pt{(question.points || 1) > 1 ? 's' : ''}
                              </span>
                            </div>
                            <p className="text-sm text-teacher-ink font-medium mb-3">
                              {question.question}
                            </p>

                            {/* Options for multiple choice */}
                            {question.options && (
                              <div className="space-y-2 mb-3">
                                {question.options.map((option, optIndex) => (
                                  <div
                                    key={optIndex}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                                      option === question.correctAnswer
                                        ? 'bg-teacher-sage/10 border border-teacher-sage/30 text-teacher-sage'
                                        : 'bg-teacher-paper text-teacher-inkLight'
                                    }`}
                                  >
                                    {option === question.correctAnswer ? (
                                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                    ) : (
                                      <div className="w-4 h-4 rounded-full border border-current flex-shrink-0" />
                                    )}
                                    <span>{option}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Answer for non-multiple choice */}
                            {!question.options && question.correctAnswer && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-teacher-sage/10 border border-teacher-sage/30 rounded-lg text-sm text-teacher-sage mb-3">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                <span>{question.correctAnswer}</span>
                              </div>
                            )}

                            {/* Explanation */}
                            {question.explanation && (
                              <div className="flex items-start gap-2 px-3 py-2 bg-teacher-gold/5 rounded-lg text-xs text-teacher-inkLight">
                                <Lightbulb className="w-3 h-3 mt-0.5 text-teacher-gold flex-shrink-0" />
                                <span>{question.explanation}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 flex items-center justify-center gap-4 text-sm text-teacher-inkLight">
          {isDownloadPricing ? (
            <>
              <Sparkles className="w-4 h-4 text-teacher-chalk" />
              <span>Generate and preview for free. 3 free downloads each month, then upgrade for unlimited.</span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-teacher-gold" />
                <span>
                  Available: {isTrialActive ? 'Unlimited' : formatCredits(quota?.credits?.remaining ?? 0)} credits
                </span>
              </div>
              <span>•</span>
              <span>Quiz generation uses approximately 1.5-2K credits</span>
            </>
          )}
        </div>
      </div>

      {/* First generation celebration */}
      <FirstGenerationCelebration
        toolType="quiz"
        show={showCelebration}
        onDismiss={() => setShowCelebration(false)}
      />

      {/* Sticky Action Bar - appears when quiz is generated */}
      <AnimatePresence>
        {generatedQuiz && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-teacher-ink/10 shadow-2xl"
          >
            <div className="max-w-5xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                {/* Quiz summary */}
                <div className="hidden sm:flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-gold to-teacher-goldLight flex items-center justify-center">
                    <FileQuestion className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-teacher-ink">{generatedQuiz.title || 'Generated Quiz'}</h4>
                    <p className="text-sm text-teacher-inkLight">
                      {generatedQuiz.questions?.length || 0} questions • {generatedQuiz.totalPoints || generatedQuiz.questions?.length || 0} points
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-3 flex-1 sm:flex-none justify-end">
                  <button
                    onClick={handleRegenerateQuiz}
                    disabled={generating}
                    className="px-4 py-2.5 border border-teacher-ink/20 text-teacher-ink font-medium rounded-xl hover:bg-teacher-paper disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Regenerate</span>
                  </button>
                  <button
                    onClick={handleSaveQuiz}
                    disabled={saving}
                    className="px-6 py-2.5 bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="hidden sm:inline">Saving...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Download Quiz
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Credit Limit Modal */}
      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...modalProps}
      />
      <DownloadPaywallModal
        isOpen={showPaywall}
        onClose={() => {
          setShowPaywall(false);
          setPaywallLoading(false);
        }}
        contentTitle={generatedQuiz?.title || quizConfig.title || 'Generated Quiz'}
        access={paywallContext?.access}
        prices={paywallContext?.prices}
        onSubscribe={handlePaywallSubscribe}
        loading={paywallLoading}
      />
    </TeacherLayout>
  );
};

export default GenerateQuizPage;
