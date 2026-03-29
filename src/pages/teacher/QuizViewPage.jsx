/**
 * QuizViewPage - Quiz Preview & Export
 *
 * Teacher-facing quiz preview page for reviewing questions before
 * exporting/downloading as PDF. Supports show/hide answers toggle,
 * single-question and list view modes, and separate quiz + answer key export.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { trackPurchase, getDownloadPrice } from '../../utils/analytics';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import ExportLoadingModal from '../../components/teacher/ExportLoadingModal';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import DownloadSelectionModal from '../../components/teacher/DownloadSelectionModal';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Check,
  Download,
  Share2,
  Loader2,
  Target,
  FileText,
  Mail,
  MessageCircle,
  Copy,
  CheckCircle,
  XCircle,
  ClipboardList,
  Lightbulb,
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
  showAnswer,
}) => {
  const typeConfig = QUESTION_TYPE_CONFIG[question.type] || QUESTION_TYPE_CONFIG.multiple_choice;
  const TypeIcon = typeConfig.icon;

  const renderOptions = () => {
    if (question.type === 'true_false') {
      return (
        <div className="grid grid-cols-2 gap-4">
          {['True', 'False'].map((option) => {
            const isCorrectAnswer = question.correctAnswer === option;
            const optionStyle = showAnswer && isCorrectAnswer
              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
              : 'bg-white border-teacher-ink/20';

            return (
              <div
                key={option}
                className={`relative p-6 rounded-2xl border-2 font-semibold text-lg cursor-default ${optionStyle}`}
              >
                <span className="flex items-center justify-center gap-3">
                  {option === 'True' ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                  {option}
                </span>
                {showAnswer && isCorrectAnswer && (
                  <span className="absolute top-2 right-2">
                    <Check className="w-5 h-5 text-emerald-600" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    if (question.type === 'fill_blank' || question.type === 'short_answer') {
      return (
        <div className="space-y-4">
          {!showAnswer && (
            <div className="w-full px-5 py-4 rounded-xl border-2 text-lg bg-gray-50 border-gray-200 text-teacher-inkLight">
              Answer hidden
            </div>
          )}
          {showAnswer && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl border-2 bg-emerald-50 border-emerald-200"
            >
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-emerald-700">Answer</p>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-semibold">{question.correctAnswer}</span>
                  </p>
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
          const isCorrectAnswer = question.correctAnswer === option;

          const optionStyle = showAnswer
            ? isCorrectAnswer
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-white border-teacher-ink/10'
            : 'bg-white border-teacher-ink/15';

          return (
            <div
              key={index}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left cursor-default ${optionStyle}`}
            >
              <span className={`
                w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0
                ${showAnswer && isCorrectAnswer
                  ? 'bg-emerald-500 text-white'
                  : 'bg-teacher-ink/10 text-teacher-inkLight'
                }
              `}>
                {optionLetter}
              </span>
              <span className={`flex-1 text-base ${
                showAnswer && isCorrectAnswer
                  ? 'text-emerald-800 font-medium'
                  : 'text-teacher-ink'
              }`}>
                {option}
              </span>
              {showAnswer && isCorrectAnswer && (
                <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              )}
            </div>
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
        {showAnswer && question.explanation && (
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

// Main QuizViewPage component
export default function QuizViewPage() {
  const { id } = useParams();
  const { buildPath } = useLocalizedPath();
  const { refreshQuota } = useTeacherAuth();

  // Data state
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quiz preview state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'single' or 'list'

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
  const [downloadNotice, setDownloadNotice] = useState(null);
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
          message: 'Payment received. We are still syncing your purchase. Please try downloading again in a moment.',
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

  useEffect(() => {
    if (!downloadNotice) return undefined;
    const timeoutId = window.setTimeout(() => {
      setDownloadNotice(null);
    }, 8000);
    return () => window.clearTimeout(timeoutId);
  }, [downloadNotice]);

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

    const triggerDownload = (blob, filename) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    };

    try {
      // Download quiz and answer key as separate PDFs
      const [quizResult, answerKeyResult] = await Promise.all([
        teacherAPI.exportContentPDF(id, { includeAnswers: false }),
        teacherAPI.exportContentPDF(id, { answerKeyOnly: true }),
      ]);

      setExportProgress({ status: 'complete', message: 'Downloads starting...' });
      refreshQuota?.();

      const quizTitle = content?.title || 'quiz';
      triggerDownload(
        quizResult.blob,
        quizResult.filename || `${quizTitle}.pdf`
      );

      // Small delay so browser doesn't block the second download
      setTimeout(() => {
        triggerDownload(
          answerKeyResult.blob,
          answerKeyResult.filename || `${quizTitle} - Answer Key.pdf`
        );
      }, 500);

      setDownloadNotice('Quiz download complete. Your quiz and answer key PDFs are in your browser downloads.');

      setTimeout(() => {
        setShowExportModal(false);
        setExportProgress(null);
      }, 2000);
    } catch (err) {
      console.error('Export error:', err);
      setExportProgress({ status: 'error', message: err.message || 'Download failed' });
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
      if (loading) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          goNext();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          goPrev();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentQuestion, totalQuestions]);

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
          <span className="hidden sm:inline">Download & share</span>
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
                    <div className="font-medium text-teacher-ink text-sm">Download PDF</div>
                    <div className="text-xs text-teacher-inkLight">Print, email, or share with students</div>
                  </div>
                </button>
              </div>
              <div className="px-3 py-2 bg-teacher-paper/50 border-t border-teacher-ink/5">
                <p className="text-xs text-teacher-inkLight">
                  Downloads quiz and answer key as separate PDFs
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
      description: 'Quiz + separate answer key PDF',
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

  return (
    <TeacherLayout
      title={content?.title || 'Quiz'}
      subtitle={`${totalQuestions} questions`}
      headerActions={headerActions}
    >
      <div className="max-w-5xl mx-auto pb-8">
        <AnimatePresence>
          {downloadNotice && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 shadow-sm"
            >
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
              <span className="text-sm font-medium">{downloadNotice}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiz toolbar */}
        <div className="bg-white rounded-2xl shadow-lg border border-teacher-ink/5 p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Question count */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-teacher-ink">
                {totalQuestions} questions
              </span>
              {totalPoints > 0 && (
                <span className="text-sm text-teacher-inkLight">
                  {totalPoints} points total
                </span>
              )}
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
                  title="Single question view"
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
                  title="All questions view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Show/hide answers toggle */}
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                  showAnswers
                    ? 'bg-teacher-gold/10 text-teacher-gold'
                    : 'bg-teacher-paper text-teacher-inkLight hover:text-teacher-ink'
                }`}
                title={showAnswers ? 'Hide answers' : 'Show answers'}
              >
                {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span className="text-sm font-medium hidden sm:inline">
                  {showAnswers ? 'Hide Answers' : 'Show Answers'}
                </span>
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

              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, index) => (
                  <QuestionNavPill
                    key={index}
                    number={index + 1}
                    status={currentQuestion === index ? 'answered' : 'unanswered'}
                    isActive={currentQuestion === index}
                    onClick={() => goToQuestion(index)}
                  />
                ))}
              </div>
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
                    showAnswer={showAnswers}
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
                    showAnswer={showAnswers}
                  />
                ))}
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
            <span>Navigate questions</span>
          </div>
        </div>
      </div>

      {/* Export loading modal */}
      <ExportLoadingModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        exportType="pdf"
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
