/**
 * FlashcardViewPage - Standalone Flashcard Deck Viewer
 *
 * A dedicated, immersive experience for viewing and studying flashcard decks.
 * Features stunning flip animations, study mode, and progress tracking.
 *
 * Design Direction: Refined minimalism with warm, educational aesthetics
 * Typography: Distinctive serif headers + clean sans-serif body
 * Color: Warm teacher palette with gold accents for flashcard interactions
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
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
  Layers,
  RotateCcw,
  Shuffle,
  Play,
  Pause,
  Eye,
  EyeOff,
  Lightbulb,
  Check,
  X,
  Grid3X3,
  Maximize2,
  Download,
  Share2,
  Loader2,
  Tag,
  Sparkles,
  Volume2,
  VolumeX,
  Keyboard,
  Brain,
  Target,
  Zap,
  Trophy,
  Clock,
  BookOpen,
  GraduationCap,
  FileText,
  Mail,
  MessageCircle,
  Copy,
  CheckCircle,
  ExternalLink,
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

// Subject color themes for visual variety
const SUBJECT_THEMES = {
  MATH: {
    gradient: 'from-amber-500 via-orange-500 to-yellow-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    glow: 'shadow-amber-500/25',
  },
  SCIENCE: {
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    glow: 'shadow-emerald-500/25',
  },
  ENGLISH: {
    gradient: 'from-indigo-500 via-purple-500 to-pink-500',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    glow: 'shadow-indigo-500/25',
  },
  HISTORY: {
    gradient: 'from-rose-500 via-red-500 to-orange-500',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    glow: 'shadow-rose-500/25',
  },
  DEFAULT: {
    gradient: 'from-teacher-gold via-teacher-terracotta to-teacher-coral',
    bg: 'bg-teacher-gold/10',
    text: 'text-teacher-gold',
    border: 'border-teacher-gold/30',
    glow: 'shadow-teacher-gold/25',
  },
};

// Keyboard shortcut indicator
const KeyboardHint = ({ keys, action }) => (
  <div className="flex items-center gap-2 text-xs text-teacher-inkLight/60">
    <div className="flex gap-1">
      {keys.map((key, i) => (
        <kbd
          key={i}
          className="px-1.5 py-0.5 bg-white/80 border border-teacher-ink/10 rounded text-[10px] font-mono shadow-sm"
        >
          {key}
        </kbd>
      ))}
    </div>
    <span>{action}</span>
  </div>
);

// Progress ring component
const ProgressRing = ({ progress, size = 48, strokeWidth = 3 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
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
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          strokeDasharray: circumference,
        }}
      />
    </svg>
  );
};

// Individual flashcard with 3D flip animation
const FlashcardInteractive = ({
  card,
  index,
  total,
  theme,
  isFlipped,
  onFlip,
  showHint,
  onToggleHint,
}) => {
  const [localFlipped, setLocalFlipped] = useState(false);
  const flipped = isFlipped !== undefined ? isFlipped : localFlipped;

  const handleFlip = () => {
    if (onFlip) {
      onFlip();
    } else {
      setLocalFlipped(!localFlipped);
    }
  };

  return (
    <div
      className="w-full aspect-[4/3] perspective-[2000px] cursor-pointer group"
      onClick={handleFlip}
    >
      <motion.div
        className="w-full h-full relative"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{
          duration: 0.7,
          type: 'spring',
          stiffness: 80,
          damping: 15,
        }}
      >
        {/* Front of card */}
        <div
          className={`
            absolute inset-0 w-full h-full rounded-3xl overflow-hidden
            bg-gradient-to-br ${theme.gradient}
            shadow-2xl ${theme.glow}
            flex flex-col
            backface-hidden
          `}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Decorative pattern */}
          <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 20% 30%, white 1px, transparent 1px),
                                  radial-gradient(circle at 80% 70%, white 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
              }}
            />
          </div>

          {/* Card number badge */}
          <div className="absolute top-4 left-4 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
            <span className="text-white/90 text-sm font-semibold">
              {index + 1} / {total}
            </span>
          </div>

          {/* Category tag */}
          {card.category && (
            <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
              <Tag className="w-3.5 h-3.5 text-white/80" />
              <span className="text-white/90 text-xs font-medium">{card.category}</span>
            </div>
          )}

          {/* Front content */}
          <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-12">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <p className="text-xs uppercase tracking-[0.2em] text-white/60 font-semibold mb-4">
                Question
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-white leading-relaxed">
                {card.front || card.term}
              </h2>
            </motion.div>
          </div>

          {/* Hint button */}
          {card.hint && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleHint?.();
              }}
              className={`
                absolute bottom-4 left-4 right-4
                flex items-center justify-center gap-2
                px-4 py-3 rounded-xl
                ${showHint ? 'bg-white/30' : 'bg-white/15'}
                backdrop-blur-sm
                text-white text-sm font-medium
                transition-all duration-200
                hover:bg-white/25
              `}
            >
              <Lightbulb className="w-4 h-4" />
              {showHint ? card.hint : 'Show Hint'}
            </button>
          )}

          {/* Flip indicator */}
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5 text-white/50 text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tap to flip</span>
          </div>
        </div>

        {/* Back of card */}
        <div
          className={`
            absolute inset-0 w-full h-full rounded-3xl overflow-hidden
            bg-white border-2 ${theme.border}
            shadow-2xl
            flex flex-col
            backface-hidden
          `}
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {/* Header accent bar */}
          <div className={`h-2 bg-gradient-to-r ${theme.gradient}`} />

          {/* Answer label */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${theme.bg} flex items-center justify-center`}>
              <Check className={`w-4 h-4 ${theme.text}`} />
            </div>
            <span className={`text-xs uppercase tracking-wider font-semibold ${theme.text}`}>
              Answer
            </span>
          </div>

          {/* Back content */}
          <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-12 pt-16">
            <motion.div
              className="text-center max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <p className="text-xl sm:text-2xl lg:text-3xl font-serif font-medium text-teacher-ink leading-relaxed">
                {card.back || card.definition}
              </p>
            </motion.div>
          </div>

          {/* Additional info */}
          {card.explanation && (
            <div className="mx-6 mb-6 p-4 bg-teacher-paper rounded-xl border border-teacher-ink/5">
              <p className="text-sm text-teacher-inkLight leading-relaxed">
                {card.explanation}
              </p>
            </div>
          )}

          {/* Flip back indicator */}
          <div className="absolute bottom-4 right-4 flex items-center gap-1.5 text-teacher-inkLight/50 text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Tap to flip back</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Mini flashcard for grid view
const FlashcardMini = ({ card, index, theme, onClick, isActive }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.02, y: -2 }}
    whileTap={{ scale: 0.98 }}
    className={`
      relative w-full aspect-[3/2] rounded-xl overflow-hidden text-left
      transition-all duration-200
      ${isActive
        ? `ring-2 ring-offset-2 ring-teacher-gold shadow-lg`
        : 'hover:shadow-md'
      }
    `}
  >
    <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-90`} />
    <div className="relative p-4 flex flex-col h-full">
      <span className="text-xs text-white/60 font-medium mb-2">#{index + 1}</span>
      <p className="text-sm text-white font-medium line-clamp-3 flex-1">
        {card.front || card.term}
      </p>
      {card.category && (
        <span className="inline-flex items-center gap-1 text-[10px] text-white/70 mt-2">
          <Tag className="w-2.5 h-2.5" />
          {card.category}
        </span>
      )}
    </div>
  </motion.button>
);

// Study session stats overlay
const StudyStats = ({ stats, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center"
      onClick={(e) => e.stopPropagation()}
    >
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ repeat: 2, duration: 0.4 }}
        className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-teacher-gold to-teacher-terracotta flex items-center justify-center"
      >
        <Trophy className="w-10 h-10 text-white" />
      </motion.div>

      <h2 className="text-2xl font-serif font-bold text-teacher-ink mb-2">
        Session Complete!
      </h2>
      <p className="text-teacher-inkLight mb-8">
        You've reviewed all the cards in this deck
      </p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="p-4 bg-teacher-sage/10 rounded-2xl">
          <div className="text-2xl font-bold text-teacher-sage">{stats.cardsReviewed}</div>
          <div className="text-xs text-teacher-inkLight">Cards</div>
        </div>
        <div className="p-4 bg-teacher-gold/10 rounded-2xl">
          <div className="text-2xl font-bold text-teacher-gold">{stats.flips}</div>
          <div className="text-xs text-teacher-inkLight">Flips</div>
        </div>
        <div className="p-4 bg-teacher-chalk/10 rounded-2xl">
          <div className="text-2xl font-bold text-teacher-chalk">{stats.duration}s</div>
          <div className="text-xs text-teacher-inkLight">Time</div>
        </div>
      </div>

      <button
        onClick={onClose}
        className="w-full py-3 px-6 bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
      >
        Continue
      </button>
    </motion.div>
  </motion.div>
);

// Main Page Component
const FlashcardViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { refreshQuota } = useTeacherAuth();

  // Data state
  const [content, setContent] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [viewMode, setViewMode] = useState('carousel'); // 'carousel' | 'grid' | 'study'
  const [isShuffled, setIsShuffled] = useState(false);
  const [originalOrder, setOriginalOrder] = useState([]);

  // Study session state
  const [studyStartTime, setStudyStartTime] = useState(null);
  const [flipCount, setFlipCount] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [studyStats, setStudyStats] = useState(null);

  // Auto-play state
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoPlayInterval, setAutoPlayInterval] = useState(5000);

  // Export state
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkingDownloadAccess, setCheckingDownloadAccess] = useState(false);
  const exportMenuRef = useRef(null);

  // Download paywall state
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);
  const [showDownloadSelector, setShowDownloadSelector] = useState(false);
  const [downloadSelectorDefaults, setDownloadSelectorDefaults] = useState([]);
  const [downloadSelectorLoading, setDownloadSelectorLoading] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(null);
  const downloadSuccessHandledRef = useRef(false);

  // Share state
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const shareMenuRef = useRef(null);

  // Load flashcard content
  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        const result = await teacherAPI.getContent(id);

        if (result.success && result.data) {
          setContent(result.data);

          // Extract flashcards from content
          let flashcardData = [];
          if (result.data.flashcardContent?.cards) {
            flashcardData = result.data.flashcardContent.cards;
          } else if (result.data.flashcards) {
            flashcardData = result.data.flashcards;
          }

          setCards(flashcardData);
          setOriginalOrder(flashcardData);
          setStudyStartTime(Date.now());
        } else {
          setError('Failed to load flashcard deck');
        }
      } catch (err) {
        console.error('Error loading content:', err);
        setError(err.message || 'Failed to load flashcard deck');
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
      setShowExportModal(true);
      if (checkoutSessionId) {
        try {
          await teacherAPI.confirmDownloadPurchase(checkoutSessionId);
        } catch (error) {
          if (isSessionExpiredError(error)) {
            alert('Your session expired. Please sign in again to start your download.');
            setShowExportModal(false);
            return;
          }
          console.error('Failed to confirm download purchase:', error);
        }
      }
      const { access, error } = await waitForDownloadAccess();
      if (error === 'SESSION_EXPIRED') {
        alert('Your session expired. Please sign in again to start your download.');
        setShowExportModal(false);
        return;
      }
      if (!access) {
        alert('Payment received. We are still syncing your purchase. Please try downloading again in a moment.');
        setShowExportModal(false);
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

  // Get theme based on subject
  const theme = useMemo(() => {
    const subject = content?.subject?.toUpperCase();
    return SUBJECT_THEMES[subject] || SUBJECT_THEMES.DEFAULT;
  }, [content?.subject]);

  // Current card
  const currentCard = cards[currentIndex];

  // Navigation handlers
  const goToNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      setShowHint(false);
    } else if (viewMode === 'study') {
      // End of study session
      const duration = Math.round((Date.now() - studyStartTime) / 1000);
      setStudyStats({
        cardsReviewed: cards.length,
        flips: flipCount,
        duration,
      });
      setShowStats(true);
    }
  }, [currentIndex, cards.length, viewMode, studyStartTime, flipCount]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
      setShowHint(false);
    }
  }, [currentIndex]);

  const goToCard = useCallback((index) => {
    setCurrentIndex(index);
    setIsFlipped(false);
    setShowHint(false);
    if (viewMode === 'grid') {
      setViewMode('carousel');
    }
  }, [viewMode]);

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
    setFlipCount(prev => prev + 1);
  }, []);

  // Shuffle cards
  const handleShuffle = useCallback(() => {
    if (isShuffled) {
      setCards(originalOrder);
      setIsShuffled(false);
    } else {
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setCards(shuffled);
      setIsShuffled(true);
    }
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards, originalOrder, isShuffled]);

  // Reset deck
  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setFlipCount(0);
    setStudyStartTime(Date.now());
  }, []);

  // Close menus when clicking outside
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

  // Export PDF handler
  const handleExportPDF = useCallback(async ({ skipAccessCheck } = {}) => {
    if (isExporting || !id) return;
    if (checkingDownloadAccess) return;

    if (!skipAccessCheck) {
      const canDownload = await ensureDownloadAccess('pdf');
      if (!canDownload) return;
    }

    setIsExporting(true);
    setExportType('pdf');
    setShowExportModal(true);
    setShowExportMenu(false);

    try {
      // Queue async export
      const queueResponse = await teacherAPI.exportContentPDFAsync(id, {
        includeAnswers: true,
        includeTeacherNotes: false,
        paperSize: 'letter',
        colorScheme: 'color',
      });

      if (!queueResponse.success) {
        throw new Error(queueResponse.error || 'Failed to queue export');
      }

      const exportId = queueResponse.data?.exportId;

      // Poll for completion
      const maxAttempts = 30;
      let attempts = 0;

      while (attempts < maxAttempts) {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 3000));

        const statusResponse = await teacherAPI.getDownload(exportId);
        const exportData = statusResponse.data;

        if (exportData?.status === 'COMPLETED' && exportData?.downloadUrl) {
          const filename = exportData.filename || `${content?.title || 'Flashcards'} - Orbit Learn.pdf`;
          const downloadResult = await downloadFile(exportData.downloadUrl, filename);
          if (!downloadResult.success) {
            throw downloadResult.error || new Error('Failed to download PDF');
          }
          refreshQuota?.();
          setDownloadNotice(`Flashcard PDF download complete. "${filename}" is in your browser downloads.`);
          break;
        } else if (exportData?.status === 'FAILED') {
          throw new Error(exportData.errorMessage || 'Export failed');
        }
      }
    } catch (error) {
      console.error('PDF export error:', error);
      alert(error.message?.includes('already in progress')
        ? 'A download is already in progress. Check Downloads.'
        : 'Failed to download PDF. Please try again.');
    } finally {
      setIsExporting(false);
      setExportType(null);
      setShowExportModal(false);
    }
  }, [id, isExporting, content?.title, refreshQuota]);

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
  const getShareUrl = useCallback(() => {
    return window.location.href;
  }, []);

  const getShareText = useCallback(() => {
    return `Check out this flashcard deck: ${content?.title || 'Flashcards'} - Study with Orbit Learn!`;
  }, [content?.title]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  }, [getShareUrl]);

  const handleShare = useCallback(async (method) => {
    const url = getShareUrl();
    const text = getShareText();

    switch (method) {
      case 'copy':
        handleCopyLink();
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(content?.title || 'Flashcards')}&body=${encodeURIComponent(text + '\n\n' + url)}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`);
        break;
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({ title: content?.title || 'Flashcards', text, url });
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
  }, [getShareUrl, getShareText, handleCopyLink, content?.title]);

  // Auto-play functionality
  useEffect(() => {
    if (autoPlay && viewMode === 'carousel') {
      const timer = setInterval(() => {
        if (isFlipped) {
          goToNext();
        } else {
          handleFlip();
        }
      }, autoPlayInterval / 2);

      return () => clearInterval(timer);
    }
  }, [autoPlay, isFlipped, autoPlayInterval, goToNext, handleFlip, viewMode]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case 'ArrowRight':
        case 'd':
          goToNext();
          break;
        case 'ArrowLeft':
        case 'a':
          goToPrev();
          break;
        case ' ':
        case 'Enter':
          e.preventDefault();
          handleFlip();
          break;
        case 's':
          handleShuffle();
          break;
        case 'r':
          handleReset();
          break;
        case 'g':
          setViewMode(viewMode === 'grid' ? 'carousel' : 'grid');
          break;
        case 'h':
          if (currentCard?.hint) setShowHint(prev => !prev);
          break;
        case 'Escape':
          navigate(buildPath('/teacher/content'));
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, handleFlip, handleShuffle, handleReset, viewMode, currentCard, navigate, buildPath]);

  const downloadSelectionOptions = [
    {
      id: 'pdf',
      label: 'Flashcards PDF',
      description: 'Printable cards',
      icon: Download,
    },
  ];

  // Loading state
  if (loading) {
    return (
      <TeacherLayout title="Loading..." hideBreadcrumbs>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 mx-auto mb-4"
            >
              <Layers className="w-full h-full text-teacher-gold" />
            </motion.div>
            <p className="text-teacher-inkLight">Loading flashcards...</p>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  // Error state
  if (error || !content) {
    return (
      <TeacherLayout title="Error" hideBreadcrumbs>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-teacher-coral/10 flex items-center justify-center">
              <X className="w-10 h-10 text-teacher-coral" />
            </div>
            <h2 className="text-xl font-serif font-bold text-teacher-ink mb-2">
              Unable to Load Flashcards
            </h2>
            <p className="text-teacher-inkLight mb-6">{error || 'Flashcard deck not found'}</p>
            <Link
              to={buildPath('/teacher/content?type=FLASHCARD_DECK')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My Flashcards
            </Link>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  // Empty deck state
  if (cards.length === 0) {
    return (
      <TeacherLayout title={content.title || 'Flashcard Deck'} hideBreadcrumbs>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-teacher-paper flex items-center justify-center">
              <Layers className="w-10 h-10 text-teacher-inkLight" />
            </div>
            <h2 className="text-xl font-serif font-bold text-teacher-ink mb-2">
              No Cards in This Deck
            </h2>
            <p className="text-teacher-inkLight mb-6">
              This flashcard deck doesn't have any cards yet.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                to={buildPath('/teacher/flashcards')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-teacher-chalk text-white font-medium rounded-xl hover:bg-teacher-chalkLight transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Generate Flashcards
              </Link>
            </div>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  // Calculate progress
  const progress = ((currentIndex + 1) / cards.length) * 100;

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
          disabled={isExporting || checkingDownloadAccess}
          className="teacher-btn-secondary flex items-center gap-2"
        >
          {isExporting || checkingDownloadAccess ? (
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
                  disabled={isExporting || checkingDownloadAccess}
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
                    <div className="text-xs text-teacher-inkLight">Print or share a study set</div>
                  </div>
                </button>

              </div>
              <div className="px-3 py-2 bg-teacher-paper/50 border-t border-teacher-ink/5">
                <p className="text-xs text-teacher-inkLight">
                  Save all {cards.length} cards as a printable PDF in Downloads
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
              className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-teacher-ink/10 shadow-xl z-50 overflow-hidden"
            >
              <div className="p-1.5">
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

      {/* All Decks Link */}
      <Link
        to={buildPath('/teacher/content?type=FLASHCARD_DECK')}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        <Layers className="w-4 h-4" />
        <span className="hidden sm:inline">All Decks</span>
      </Link>
    </div>
  );

  return (
    <TeacherLayout
      title={content.title || 'Flashcard Deck'}
      subtitle={`${cards.length} cards${content.subject ? ` · ${content.subject}` : ''}`}
      headerActions={headerActions}
      hideBreadcrumbs
    >
      <div className="max-w-6xl mx-auto">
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

        {/* Controls Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-white rounded-2xl border border-teacher-ink/5 shadow-sm"
        >
          {/* Left: View mode toggles */}
          <div className="flex items-center gap-2">
            <div className="flex bg-teacher-paper rounded-xl p-1">
              <button
                onClick={() => setViewMode('carousel')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'carousel'
                    ? 'bg-white text-teacher-ink shadow-sm'
                    : 'text-teacher-inkLight hover:text-teacher-ink'
                }`}
              >
                <Maximize2 className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-teacher-ink shadow-sm'
                    : 'text-teacher-inkLight hover:text-teacher-ink'
                }`}
              >
                <Grid3X3 className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Grid</span>
              </button>
            </div>
          </div>

          {/* Center: Progress */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <ProgressRing progress={progress} size={36} />
              <div className="text-sm">
                <span className="font-semibold text-teacher-ink">{currentIndex + 1}</span>
                <span className="text-teacher-inkLight"> / {cards.length}</span>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleShuffle}
              className={`p-2.5 rounded-xl transition-all ${
                isShuffled
                  ? 'bg-teacher-gold/10 text-teacher-gold'
                  : 'text-teacher-inkLight hover:bg-teacher-paper hover:text-teacher-ink'
              }`}
              title="Shuffle (S)"
            >
              <Shuffle className="w-5 h-5" />
            </button>
            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl text-teacher-inkLight hover:bg-teacher-paper hover:text-teacher-ink transition-all"
              title="Reset (R)"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              className={`p-2.5 rounded-xl transition-all ${
                autoPlay
                  ? 'bg-teacher-sage/10 text-teacher-sage'
                  : 'text-teacher-inkLight hover:bg-teacher-paper hover:text-teacher-ink'
              }`}
              title={autoPlay ? 'Pause Auto-play' : 'Auto-play'}
            >
              {autoPlay ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
          </div>
        </motion.div>

        {/* Main Content Area */}
        <AnimatePresence mode="wait">
          {viewMode === 'carousel' && currentCard && (
            <motion.div
              key="carousel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              {/* Card Container */}
              <div className="flex items-center justify-center gap-4">
                {/* Previous button */}
                <button
                  onClick={goToPrev}
                  disabled={currentIndex === 0}
                  className={`
                    hidden sm:flex items-center justify-center
                    w-14 h-14 rounded-full
                    bg-white border border-teacher-ink/10 shadow-lg
                    transition-all duration-200
                    ${currentIndex === 0
                      ? 'opacity-30 cursor-not-allowed'
                      : 'hover:scale-105 hover:shadow-xl hover:border-teacher-gold/30'
                    }
                  `}
                >
                  <ChevronLeft className="w-6 h-6 text-teacher-ink" />
                </button>

                {/* Flashcard */}
                <div className="w-full max-w-2xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentIndex}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FlashcardInteractive
                        card={currentCard}
                        index={currentIndex}
                        total={cards.length}
                        theme={theme}
                        isFlipped={isFlipped}
                        onFlip={handleFlip}
                        showHint={showHint}
                        onToggleHint={() => setShowHint(!showHint)}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Next button */}
                <button
                  onClick={goToNext}
                  disabled={currentIndex === cards.length - 1}
                  className={`
                    hidden sm:flex items-center justify-center
                    w-14 h-14 rounded-full
                    bg-white border border-teacher-ink/10 shadow-lg
                    transition-all duration-200
                    ${currentIndex === cards.length - 1
                      ? 'opacity-30 cursor-not-allowed'
                      : 'hover:scale-105 hover:shadow-xl hover:border-teacher-gold/30'
                    }
                  `}
                >
                  <ChevronRight className="w-6 h-6 text-teacher-ink" />
                </button>
              </div>

              {/* Mobile Navigation */}
              <div className="flex sm:hidden items-center justify-center gap-4 mt-6">
                <button
                  onClick={goToPrev}
                  disabled={currentIndex === 0}
                  className={`
                    flex items-center justify-center
                    w-12 h-12 rounded-full
                    bg-white border border-teacher-ink/10 shadow-md
                    ${currentIndex === 0 ? 'opacity-30' : ''}
                  `}
                >
                  <ChevronLeft className="w-5 h-5 text-teacher-ink" />
                </button>
                <div className="px-4 py-2 bg-white rounded-full border border-teacher-ink/10 shadow-sm">
                  <span className="font-semibold text-teacher-ink">{currentIndex + 1}</span>
                  <span className="text-teacher-inkLight"> / {cards.length}</span>
                </div>
                <button
                  onClick={goToNext}
                  disabled={currentIndex === cards.length - 1}
                  className={`
                    flex items-center justify-center
                    w-12 h-12 rounded-full
                    bg-white border border-teacher-ink/10 shadow-md
                    ${currentIndex === cards.length - 1 ? 'opacity-30' : ''}
                  `}
                >
                  <ChevronRight className="w-5 h-5 text-teacher-ink" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="mt-8 max-w-2xl mx-auto">
                <div className="h-2 bg-teacher-ink/10 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${theme.gradient}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {viewMode === 'grid' && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {cards.map((card, index) => (
                <FlashcardMini
                  key={card.id || index}
                  card={card}
                  index={index}
                  theme={theme}
                  onClick={() => goToCard(index)}
                  isActive={index === currentIndex}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Keyboard Shortcuts Help */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="hidden lg:flex items-center justify-center gap-6 mt-8 py-4 border-t border-teacher-ink/5"
        >
          <div className="flex items-center gap-2 text-teacher-inkLight/60">
            <Keyboard className="w-4 h-4" />
            <span className="text-xs font-medium">Keyboard Shortcuts</span>
          </div>
          <KeyboardHint keys={['←', '→']} action="Navigate" />
          <KeyboardHint keys={['Space']} action="Flip" />
          <KeyboardHint keys={['S']} action="Shuffle" />
          <KeyboardHint keys={['R']} action="Reset" />
          <KeyboardHint keys={['G']} action="Grid View" />
          <KeyboardHint keys={['H']} action="Hint" />
        </motion.div>
      </div>

      {/* Study Stats Modal */}
      <AnimatePresence>
        {showStats && studyStats && (
          <StudyStats stats={studyStats} onClose={() => setShowStats(false)} />
        )}
      </AnimatePresence>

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

      {/* Export Loading Modal */}
      <ExportLoadingModal
        isOpen={isExporting && showExportModal}
        exportType={exportType}
        contentTitle={content?.title || 'Flashcards'}
        onContinueInBackground={() => setShowExportModal(false)}
      />
    </TeacherLayout>
  );
};

export default FlashcardViewPage;
