import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import ExportLoadingModal from '../../components/teacher/ExportLoadingModal';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import DownloadSelectionModal from '../../components/teacher/DownloadSelectionModal';
import SaveAsTemplateModal from '../../components/teacher/SaveAsTemplateModal';
import ShareContentModal from '../../components/teacher/sharing/ShareContentModal';
import RemixAttribution from '../../components/teacher/sharing/RemixAttribution';
import WeeklyPrepMaterialContent from '../../components/teacher/agent/WeeklyPrepMaterialContent';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';
import { trackPurchase, getDownloadPrice } from '../../utils/analytics';
import './ContentEditorPage.css';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
// import TeacherVoiceInput from '../../components/teacher/voice/TeacherVoiceInput';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import {
  Eye,
  BookOpen,
  FileQuestion,
  Layers,
  Clock,
  Target,
  CheckCircle,
  Lightbulb,
  ChevronDown,
  Globe,
  Play,
  Check,
  X,
  RotateCcw,
  Calculator,
  Beaker,
  Languages,
  Layout,
  MoreHorizontal,
  FileDown,
  Sparkles,
  Pencil,
} from 'lucide-react';

// Teacher Color Palette
const colors = {
  cream: '#FDF8F3',
  paper: '#FAF7F2',
  chalk: '#2D5A4A',
  chalkLight: '#3D7A6A',
  chalkDark: '#1E3D32',
  terracotta: '#C75B39',
  terracottaLight: '#E8846A',
  terracottaDark: '#9A4329',
  ink: '#1E2A3A',
  inkLight: '#3D4F66',
  gold: '#D4A853',
  goldLight: '#E8C97A',
  goldDark: '#B8923F',
  sage: '#7BAE7F',
  sageLight: '#A8D4AB',
  sageDark: '#5A8E5E',
  coral: '#E07B6B',
  coralLight: '#F09B8F',
  plum: '#7B5EA7',
  plumLight: '#9D85C4',
  plumDark: '#5C4680',
};

const WEEKLY_TEMPLATE_TYPES = new Set(['WARM_UP', 'WORKSHEET', 'ACTIVITY', 'HOMEWORK']);
const WEEKLY_TEMPLATE_LABELS = {
  WARM_UP: 'Warm-Up',
  WORKSHEET: 'Worksheet',
  ACTIVITY: 'Activity',
  HOMEWORK: 'Homework',
};

// Icons
const BackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const SaveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <polyline points="17,21 17,13 7,13 7,21" />
    <polyline points="7,3 7,8 15,8" />
  </svg>
);

const EditIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const GenerateIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
  </svg>
);

const SparklesIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3L14 9L20 9L15 13L17 20L12 16L7 20L9 13L4 9L10 9L12 3Z" />
  </svg>
);

const LessonIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
  </svg>
);

const QuizIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const FlashcardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M7 8h10M7 12h6" />
  </svg>
);

const StudyGuideIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14,2 14,8 20,8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10,9 9,9 8,9" />
  </svg>
);

const InfographicIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="M21 15l-5-5L5 21" />
    <path d="M14 14l3-3 4 4" />
  </svg>
);

const DeleteIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3,6 5,6 21,6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const DuplicateIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </svg>
);

const TemplateIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const SpinnerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin">
    <path d="M21 12a9 9 0 11-6.219-8.56" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const TokenIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 6v12M6 12h12"/>
  </svg>
);

const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22,4 12,14.01 9,11.01"/>
  </svg>
);

const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7,10 12,15 17,10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const FolderDownIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    <polyline points="12 11 12 17" />
    <polyline points="9 14 12 17 15 14" />
  </svg>
);

const PDFIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14,2 14,8 20,8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const PowerPointIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="14" rx="2" />
    <path d="M3 8h18" />
    <path d="M8 21h8" />
    <path d="M12 17v4" />
  </svg>
);

const GoogleDriveIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2L4.5 14h7l-1 8 8.5-12h-7l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Subject icons mapping
const subjectIcons = {
  MATH: Calculator,
  SCIENCE: Beaker,
  ENGLISH: BookOpen,
  ARABIC: Languages,
  SOCIAL_STUDIES: Globe,
  HISTORY: Globe,
  GEOGRAPHY: Globe,
};

// Subject colors mapping (matching SamplePreviewPage)
const subjectColors = {
  MATH: { gradient: 'from-teacher-gold to-teacher-goldLight', bg: 'bg-teacher-gold/10', text: 'text-teacher-gold', border: 'border-teacher-gold', raw: colors.gold, rawLight: colors.goldLight },
  SCIENCE: { gradient: 'from-teacher-sage to-teacher-sageLight', bg: 'bg-teacher-sage/10', text: 'text-teacher-sage', border: 'border-teacher-sage', raw: colors.sage, rawLight: colors.sageLight },
  ENGLISH: { gradient: 'from-teacher-chalk to-teacher-chalkLight', bg: 'bg-teacher-chalk/10', text: 'text-teacher-chalk', border: 'border-teacher-chalk', raw: colors.chalk, rawLight: colors.chalkLight },
  ARABIC: { gradient: 'from-teacher-plum to-teacher-plumLight', bg: 'bg-teacher-plum/10', text: 'text-teacher-plum', border: 'border-teacher-plum', raw: colors.plum, rawLight: colors.plumLight },
  SOCIAL_STUDIES: { gradient: 'from-teacher-terracotta to-teacher-terracottaLight', bg: 'bg-teacher-terracotta/10', text: 'text-teacher-terracotta', border: 'border-teacher-terracotta', raw: colors.terracotta, rawLight: colors.terracottaLight },
  HISTORY: { gradient: 'from-teacher-terracotta to-teacher-terracottaLight', bg: 'bg-teacher-terracotta/10', text: 'text-teacher-terracotta', border: 'border-teacher-terracotta', raw: colors.terracotta, rawLight: colors.terracottaLight },
  GEOGRAPHY: { gradient: 'from-teacher-terracotta to-teacher-terracottaLight', bg: 'bg-teacher-terracotta/10', text: 'text-teacher-terracotta', border: 'border-teacher-terracotta', raw: colors.terracotta, rawLight: colors.terracottaLight },
};

const ExportOptionsCard = ({
  contentType,
  content: cardContent,
  exporting,
  exportType,
  checkingDownloadAccess,
  checkingDownloadType,
  onExportPDF,
  onExportPPTX,
  onExportDrive,
  isEditing,
}) => {
  const canExportPptx =
    contentType === 'LESSON' ||
    contentType === 'FLASHCARD_DECK' ||
    contentType === 'WORKSHEET';
  const isCheckingPdf = checkingDownloadAccess && checkingDownloadType === 'pdf';
  const isCheckingPptx = checkingDownloadAccess && checkingDownloadType === 'pptx';
  const isCheckingDrive = checkingDownloadAccess && checkingDownloadType === 'drive';

  const duration = cardContent?.lessonContent?.estimatedDuration || cardContent?.estimatedDuration || 30;
  const sections = cardContent?.lessonContent?.sections?.length || 0;
  const questions = cardContent?.quizContent?.questions?.length || 0;
  const flashcards = cardContent?.flashcardContent?.cards?.length || 0;
  const SubjectIcon = subjectIcons[cardContent?.subject] || BookOpen;

  return (
    <div style={styles.actionCard}>
      {/* Quick Stats — compact horizontal grid */}
      {!isEditing && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px',
              background: `linear-gradient(135deg, ${(subjectColors[cardContent?.subject] || subjectColors.ENGLISH).raw}, ${(subjectColors[cardContent?.subject] || subjectColors.ENGLISH).rawLight})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <SubjectIcon style={{ width: '20px', height: '20px', color: 'white' }} />
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: colors.chalk }}>
                {cardContent?.subject?.replace('_', ' ') || 'Subject'}
              </div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: colors.ink, fontFamily: "'Fraunces', Georgia, serif" }}>
                {cardContent?.gradeLevel ? `Grade ${cardContent.gradeLevel}` : 'All Grades'}
              </div>
            </div>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px',
            padding: '12px', background: colors.paper, borderRadius: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: colors.inkLight }}>
              <Clock style={{ width: '14px', height: '14px' }} />
              <span><strong style={{ color: colors.ink }}>{duration}</strong> min</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: colors.inkLight }}>
              <BookOpen style={{ width: '14px', height: '14px' }} />
              <span><strong style={{ color: colors.ink }}>{sections}</strong> sections</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: colors.inkLight }}>
              <FileQuestion style={{ width: '14px', height: '14px' }} />
              <span><strong style={{ color: colors.ink }}>{questions}</strong> questions</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: colors.inkLight }}>
              <Layers style={{ width: '14px', height: '14px' }} />
              <span><strong style={{ color: colors.ink }}>{flashcards}</strong> cards</span>
            </div>
          </div>
          <div style={{ height: '1px', background: `${colors.ink}08`, margin: '0 0 16px 0' }} />
        </>
      )}

      {/* Export buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={styles.actionCardIconWrapper}>
          <DownloadIcon />
        </div>
        <h3 style={{ ...styles.actionCardTitle, margin: 0 }}>Download</h3>
      </div>
      <div style={styles.generateButtons}>
        <button
          onClick={onExportPDF}
          style={styles.generateButton}
          disabled={isCheckingPdf}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.borderColor = colors.coral;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = `${colors.ink}15`;
          }}
        >
          <span style={{...styles.generateIcon, background: `linear-gradient(135deg, ${colors.coral}, ${colors.coralLight})`}}>
            {(exporting && exportType === 'pdf') || isCheckingPdf ? <SpinnerIcon /> : <PDFIcon />}
          </span>
          <span style={styles.generateText}>
            <span style={styles.generateLabel}>Download PDF</span>
            <span style={styles.generateHint}>Printable handout or lesson</span>
          </span>
        </button>
        {canExportPptx && (
          <button
            onClick={onExportPPTX}
            style={styles.generateButton}
            disabled={isCheckingPptx}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = colors.terracotta;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = `${colors.ink}15`;
            }}
          >
            <span style={{...styles.generateIcon, background: `linear-gradient(135deg, ${colors.terracotta}, ${colors.terracottaLight})`}}>
              {(exporting && exportType === 'pptx') || isCheckingPptx ? <SpinnerIcon /> : <PowerPointIcon />}
            </span>
            <span style={styles.generateText}>
              <span style={styles.generateLabel}>Download PowerPoint</span>
              <span style={styles.generateHint}>Slides ready for class</span>
            </span>
          </button>
        )}
        <button
          onClick={onExportDrive}
          style={styles.generateButton}
          disabled={isCheckingDrive}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.borderColor = colors.sage;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = `${colors.ink}15`;
          }}
        >
          <span style={{...styles.generateIcon, background: `linear-gradient(135deg, ${colors.sage}, ${colors.sageLight})`}}>
            {(exporting && exportType === 'drive') || isCheckingDrive ? <SpinnerIcon /> : <GoogleDriveIcon />}
          </span>
          <span style={styles.generateText}>
              <span style={styles.generateLabel}>Open Google Slides</span>
              <span style={styles.generateHint}>Editable deck in your browser</span>
            </span>
          </button>
      </div>
    </div>
  );
};

// Flashcard component with flip animation - Mobile optimized
const FlashcardItem = ({ card, subjectColor, index }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const colorTheme = subjectColor || subjectColors.ENGLISH;
  const frontPath = card.front
    ? `flashcardContent.cards.${index}.front`
    : `flashcardContent.cards.${index}.term`;
  const backPath = card.back
    ? `flashcardContent.cards.${index}.back`
    : `flashcardContent.cards.${index}.definition`;

  return (
    <div
      className="relative h-40 sm:h-48 cursor-pointer perspective-1000"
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
            rounded-xl border-2 p-3 sm:p-4
            ${colorTheme.bg} ${colorTheme.border}
            flex flex-col items-center justify-center text-center
          `}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {card.category && (
            <span className={`text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide ${colorTheme.text} mb-1.5 sm:mb-2`}>
              {card.category}
            </span>
          )}
          <p
            className="font-medium text-teacher-ink text-xs sm:text-sm leading-relaxed px-1"

          >
            {card.front || card.term}
          </p>
          <p className="text-[10px] sm:text-xs text-teacher-inkLight mt-2 sm:mt-3">Tap to flip</p>
        </div>

        {/* Back */}
        <div
          className={`
            absolute inset-0 backface-hidden
            rounded-xl border-2 p-3 sm:p-4
            bg-gradient-to-br ${colorTheme.gradient} text-white
            flex flex-col items-center justify-center text-center
          `}
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <p
            className="font-medium text-xs sm:text-sm leading-relaxed px-1"

          >
            {card.back || card.definition}
          </p>
          {card.hint && (
            <p className="text-[10px] sm:text-xs mt-1.5 sm:mt-2 opacity-80">
              Hint:{' '}
              <span>
                {card.hint}
              </span>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// Interactive Quiz question component - Mobile optimized
const InteractiveQuizQuestion = ({ question, index, subjectColor, onAdjustDifficulty, isAdjusting }) => {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const colorTheme = subjectColor || subjectColors.ENGLISH;
  const isCorrect = selectedAnswer === question.correctAnswer;
  const difficulty = question.difficulty || 'medium';

  return (
    <div className="p-3 sm:p-5 border border-teacher-ink/10 rounded-xl bg-white">
      <div className="flex items-start gap-2 sm:gap-3 mb-3 sm:mb-4">
        <span className={`
          w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0
          ${colorTheme.bg} ${colorTheme.text} text-xs sm:text-sm font-bold
        `}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`
              text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide px-1.5 sm:px-2 py-0.5 rounded-full
              ${difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'}
            `}>
              {difficulty}
            </span>
            <span className="text-[9px] sm:text-[10px] text-teacher-inkLight">
              {question.points || 1} {(question.points || 1) === 1 ? 'pt' : 'pts'}
            </span>
            {/* Difficulty adjustment button */}
            {onAdjustDifficulty && (
              <button
                onClick={() => onAdjustDifficulty(index, difficulty === 'easy' || difficulty === 'medium' ? 'harder' : 'easier')}
                disabled={isAdjusting}
                className={`text-[9px] sm:text-[10px] font-medium px-2 py-0.5 rounded-full border transition-colors ${
                  difficulty === 'hard'
                    ? 'border-green-200 text-green-600 hover:bg-green-50'
                    : 'border-red-200 text-red-500 hover:bg-red-50'
                } disabled:opacity-40`}
              >
                {isAdjusting ? '...' : difficulty === 'hard' ? 'Make easier' : 'Make harder'}
              </button>
            )}
          </div>
          <p
            className="font-medium text-teacher-ink text-sm sm:text-base"
          >
            {question.question}
          </p>
        </div>
      </div>

      {/* Options - Responsive margin */}
      {question.options && (
        <div className="space-y-2 ml-0 sm:ml-11 mt-3">
          {question.options.map((option, i) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption = option === question.correctAnswer || i === question.correctIndex;
            const showResult = selectedAnswer !== null;

            return (
              <button
                key={i}
                onClick={() => !showResult && setSelectedAnswer(option)}
                disabled={showResult}
                className={`
                  w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border transition-all
                  ${showResult && isCorrectOption
                    ? 'bg-green-50 border-green-300 text-green-800'
                    : showResult && isSelected && !isCorrect
                      ? 'bg-red-50 border-red-300 text-red-800'
                      : isSelected
                        ? `${colorTheme.bg} ${colorTheme.border} ${colorTheme.text}`
                        : 'border-teacher-ink/10 hover:border-teacher-ink/20 hover:bg-teacher-paper/50'
                  }
                `}
              >
                <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                  <span className={`
                    w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-0
                    ${showResult && isCorrectOption
                      ? 'border-green-500 bg-green-500'
                      : showResult && isSelected && !isCorrect
                        ? 'border-red-500 bg-red-500'
                        : isSelected
                          ? `${colorTheme.border} ${colorTheme.bg}`
                          : 'border-teacher-ink/20'
                    }
                  `}>
                    {showResult && isCorrectOption && <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />}
                    {showResult && isSelected && !isCorrect && <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />}
                  </span>
                  <span
                    className="text-xs sm:text-sm flex-1"
                  >
                    {option}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Short answer - Responsive margin */}
      {question.type === 'short_answer' && (
        <div className="ml-0 sm:ml-11 space-y-2 mt-3">
          <input
            type="text"
            placeholder="Type your answer..."
            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-teacher-ink/10 focus:outline-none focus:border-teacher-chalk text-sm"
            disabled={selectedAnswer !== null}
          />
          {selectedAnswer !== null && (
            <p className="text-xs sm:text-sm text-teacher-ink">
              <strong>Answer:</strong>{' '}
              <span>
                {question.correctAnswer}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Explanation (shown after answering) - Responsive margin */}
      {selectedAnswer && question.explanation && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 sm:mt-4 ml-0 sm:ml-11 p-2.5 sm:p-3 rounded-lg bg-teacher-paper/50 border border-teacher-ink/5"
        >
          <p className="text-xs sm:text-sm text-teacher-inkLight">
            <strong className="text-teacher-ink">Explanation:</strong>{' '}
            <span>
              {question.explanation}
            </span>
          </p>
        </motion.div>
      )}

      {/* Reset button - Responsive margin */}
      {selectedAnswer && (
        <button
          onClick={() => setSelectedAnswer(null)}
          className="mt-2 sm:mt-3 ml-0 sm:ml-11 text-xs text-teacher-inkLight hover:text-teacher-ink flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          Try again
        </button>
      )}
    </div>
  );
};

// Section Editor component with edit, regenerate, reorder, delete
const LessonSectionEditor = ({
  section, index, totalSections, subjectColor, isExpanded, onToggle,
  onUpdate, onDelete, onMoveUp, onMoveDown, onRegenerate, isRegenerating,
}) => {
  const colorTheme = subjectColor || subjectColors.ENGLISH;
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(section.title);
  const [editedContent, setEditedContent] = useState(section.content);
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenInstruction, setRegenInstruction] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    setEditedTitle(section.title);
    setEditedContent(section.content);
    setIsEditing(false);
  }, [section.title, section.content]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [isEditing, editedContent]);

  const handleSaveEdit = () => {
    onUpdate(index, { ...section, title: editedTitle, content: editedContent });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedTitle(section.title);
    setEditedContent(section.content);
    setIsEditing(false);
  };

  const handleRegenerate = async () => {
    if (!regenInstruction.trim()) return;
    setShowRegenModal(false);
    await onRegenerate(index, regenInstruction);
    setRegenInstruction('');
  };

  return (
    <div className="border border-teacher-ink/10 rounded-xl overflow-hidden bg-white">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 sm:p-4 hover:bg-teacher-paper/50 transition-colors"
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 ${colorTheme.bg} ${colorTheme.text} font-bold text-sm sm:text-base`}>
            {index + 1}
          </div>
          <div className="text-left min-w-0 flex-1">
            <span className="font-semibold text-teacher-ink block text-sm sm:text-base truncate">{section.title}</span>
            {section.duration && (
              <span className="text-[10px] sm:text-xs text-teacher-inkLight flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3" />{section.duration} min
              </span>
            )}
          </div>
        </div>
        {isRegenerating && (
          <span className="text-[10px] sm:text-xs text-teacher-chalk flex items-center gap-1 mr-2">
            <RotateCcw className="w-3 h-3 animate-spin" /> Regenerating...
          </span>
        )}
        <ChevronDown className={`w-4 h-4 sm:w-5 sm:h-5 text-teacher-inkLight transition-transform flex-shrink-0 ml-2 ${isExpanded ? 'rotate-180' : ''}`} />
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
            <div className="p-3 sm:p-5 space-y-4 sm:space-y-5">
              {/* Edit Mode */}
              {isEditing ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Section Title</label>
                    <input
                      type="text"
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-teacher-ink/15 rounded-xl text-sm font-semibold text-teacher-ink focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-teacher-inkLight mb-1">Content</label>
                    <textarea
                      ref={textareaRef}
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="w-full px-3 py-2 border border-teacher-ink/15 rounded-xl text-sm text-teacher-inkLight leading-relaxed focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 resize-none min-h-[120px]"
                      rows={8}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveEdit}
                      className="px-4 py-2 bg-teacher-chalk text-white rounded-xl text-xs font-semibold hover:bg-teacher-chalkLight transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 border border-teacher-ink/15 text-teacher-inkLight rounded-xl text-xs font-medium hover:bg-teacher-paper transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* View Mode — Content */}
                  <div className="prose prose-sm max-w-none">
                    <div className="text-teacher-inkLight whitespace-pre-line leading-relaxed text-sm sm:text-base">
                      {section.content}
                    </div>
                  </div>

                  {/* Activities */}
                  {section.activities && section.activities.length > 0 && (
                    <div className={`p-3 sm:p-4 rounded-xl ${colorTheme.bg}`}>
                      <h4 className={`font-semibold ${colorTheme.text} mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base`}>
                        <Play className="w-4 h-4" /> Classroom Activity
                      </h4>
                      {section.activities.map((activity, i) => (
                        <div key={i} className="space-y-2">
                          <p className="font-medium text-teacher-ink text-sm sm:text-base">
                            {typeof activity === 'string' ? activity : activity.name}
                          </p>
                          {typeof activity !== 'string' && activity.description && (
                            <p className="text-xs sm:text-sm text-teacher-inkLight">{activity.description}</p>
                          )}
                          {typeof activity !== 'string' && activity.materials?.length > 0 && (
                            <div className="mt-2">
                              <span className="text-[10px] sm:text-xs font-semibold text-teacher-ink">Materials:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {activity.materials.map((material, j) => (
                                  <span key={j} className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 bg-white/50 rounded-full text-teacher-inkLight">{material}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {typeof activity !== 'string' && activity.discussionQuestions?.length > 0 && (
                            <div className="mt-2 sm:mt-3">
                              <span className="text-[10px] sm:text-xs font-semibold text-teacher-ink">Discussion Questions:</span>
                              <ul className="mt-1 space-y-1">
                                {activity.discussionQuestions.map((q, j) => (
                                  <li key={j} className="text-[10px] sm:text-xs text-teacher-inkLight flex items-start gap-2">
                                    <span className={colorTheme.text}>?</span>
                                    <span className="flex-1">{q}</span>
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
                  {section.teachingTips && (
                    <div className="p-3 sm:p-4 rounded-xl bg-teacher-gold/10 border border-teacher-gold/20">
                      <h4 className="font-semibold text-teacher-gold mb-2 flex items-center gap-2 text-sm sm:text-base">
                        <Lightbulb className="w-4 h-4" /> Teaching Tips
                      </h4>
                      {Array.isArray(section.teachingTips) ? (
                        <ul className="space-y-1">
                          {section.teachingTips.map((tip, i) => (
                            <li key={i} className="text-xs sm:text-sm text-teacher-inkLight flex items-start gap-2">
                              <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teacher-gold flex-shrink-0 mt-0.5" />
                              <span className="flex-1">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs sm:text-sm text-teacher-inkLight">{section.teachingTips}</p>
                      )}
                    </div>
                  )}

                  {/* Real World Connections */}
                  {section.realWorldConnections?.length > 0 && (
                    <div className="p-3 sm:p-4 rounded-xl bg-teacher-sage/10 border border-teacher-sage/20">
                      <h4 className="font-semibold text-teacher-sage mb-2 flex items-center gap-2 text-sm sm:text-base">
                        <Globe className="w-4 h-4" /> Real-World Connections
                      </h4>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {section.realWorldConnections.map((connection, i) => (
                          <span key={i} className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 bg-white/50 rounded-full text-teacher-inkLight">{connection}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Action Bar */}
              {!isEditing && (
                <div className="flex items-center flex-wrap gap-2 pt-3 border-t border-teacher-ink/5">
                  <button
                    onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-xl border border-teacher-ink/10 transition-colors"
                    title="Edit this section"
                  >
                    <Pencil className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowRegenModal(true); }}
                    disabled={isRegenerating}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-teacher-chalk hover:bg-teacher-chalk/5 rounded-xl border border-teacher-chalk/20 transition-colors disabled:opacity-50"
                    title="Regenerate this section with AI"
                  >
                    <RotateCcw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} /> AI Regenerate
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onMoveUp(index); }}
                    disabled={index === 0}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-xl border border-teacher-ink/10 transition-colors disabled:opacity-30"
                    title="Move up"
                  >
                    <ChevronDown className="w-4 h-4 rotate-180" /> Up
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onMoveDown(index); }}
                    disabled={index === totalSections - 1}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-xl border border-teacher-ink/10 transition-colors disabled:opacity-30"
                    title="Move down"
                  >
                    <ChevronDown className="w-4 h-4" /> Down
                  </button>
                  <div className="flex-1" />
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(true); }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl border border-red-200/50 transition-colors"
                    title="Delete section"
                  >
                    <X className="w-4 h-4" /> Delete Section
                  </button>
                </div>
              )}

              {/* Regenerate Modal */}
              {showRegenModal && (
                <div className="p-3 bg-teacher-chalk/5 border border-teacher-chalk/20 rounded-xl space-y-2">
                  <p className="text-xs font-medium text-teacher-chalk">What should change about this section?</p>
                  <textarea
                    value={regenInstruction}
                    onChange={(e) => setRegenInstruction(e.target.value)}
                    placeholder="e.g., Make it more interactive, add real-world examples, simplify for younger students..."
                    className="w-full px-3 py-2 text-xs border border-teacher-chalk/20 rounded-lg focus:outline-none focus:border-teacher-chalk resize-none"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleRegenerate}
                      disabled={!regenInstruction.trim()}
                      className="px-3 py-1.5 bg-teacher-chalk text-white rounded-lg text-xs font-medium hover:bg-teacher-chalkLight transition-colors disabled:opacity-50"
                    >
                      Regenerate
                    </button>
                    <button
                      onClick={() => { setShowRegenModal(false); setRegenInstruction(''); }}
                      className="px-3 py-1.5 text-xs text-teacher-inkLight hover:text-teacher-ink transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Delete Confirmation */}
              {showDeleteConfirm && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-red-700">Delete this section?</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { onDelete(index); setShowDeleteConfirm(false); }}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1 text-xs text-red-700 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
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

// Add Section Button
const AddSectionButton = ({ onAdd }) => {
  const [showOptions, setShowOptions] = useState(false);
  const [showAIForm, setShowAIForm] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAIAdd = async () => {
    if (!aiInstruction.trim()) return;
    setAdding(true);
    await onAdd(undefined, { useAI: true, instruction: aiInstruction });
    setAdding(false);
    setShowAIForm(false);
    setShowOptions(false);
    setAiInstruction('');
  };

  if (showAIForm) {
    return (
      <div className="mt-3 p-3 border border-teacher-chalk/20 bg-teacher-chalk/5 rounded-xl space-y-2">
        <p className="text-xs font-medium text-teacher-chalk">What should this section cover?</p>
        <textarea
          value={aiInstruction}
          onChange={(e) => setAiInstruction(e.target.value)}
          placeholder="e.g., Add a hands-on group activity for practicing multiplication..."
          className="w-full px-3 py-2 text-xs border border-teacher-chalk/20 rounded-lg focus:outline-none focus:border-teacher-chalk resize-none"
          rows={2}
          autoFocus
        />
        <div className="flex gap-2">
          <button
            onClick={handleAIAdd}
            disabled={adding || !aiInstruction.trim()}
            className="px-3 py-1.5 bg-teacher-chalk text-white rounded-lg text-xs font-medium hover:bg-teacher-chalkLight transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            {adding ? <RotateCcw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            {adding ? 'Generating...' : 'Generate Section'}
          </button>
          <button
            onClick={() => { setShowAIForm(false); setShowOptions(false); setAiInstruction(''); }}
            className="px-3 py-1.5 text-xs text-teacher-inkLight hover:text-teacher-ink transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (showOptions) {
    return (
      <div className="mt-3 flex items-center gap-2 justify-center">
        <button
          onClick={() => { onAdd(undefined, { useAI: false }); setShowOptions(false); }}
          className="px-4 py-2 border border-teacher-ink/15 text-teacher-inkLight rounded-xl text-xs font-medium hover:bg-teacher-paper transition-colors"
        >
          Blank Section
        </button>
        <button
          onClick={() => setShowAIForm(true)}
          className="px-4 py-2 bg-teacher-chalk/10 text-teacher-chalk border border-teacher-chalk/20 rounded-xl text-xs font-medium hover:bg-teacher-chalk/20 transition-colors flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Generate Section
        </button>
        <button
          onClick={() => setShowOptions(false)}
          className="px-3 py-2 text-xs text-teacher-inkLight hover:text-teacher-ink transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowOptions(true)}
      className="mt-3 w-full py-3 border-2 border-dashed border-teacher-ink/15 rounded-xl text-teacher-inkLight hover:border-teacher-chalk hover:text-teacher-chalk transition-colors flex items-center justify-center gap-2 text-xs sm:text-sm font-medium"
    >
      <span className="text-lg leading-none">+</span> Add Section
    </button>
  );
};

const contentTypeConfig = {
  LESSON: {
    icon: LessonIcon,
    label: 'Lesson',
    color: colors.chalk,
    lightColor: colors.chalkLight,
    gradient: `linear-gradient(135deg, ${colors.chalk}, ${colors.chalkLight})`
  },
  QUIZ: {
    icon: QuizIcon,
    label: 'Quiz',
    color: colors.plum,
    lightColor: colors.plumLight,
    gradient: `linear-gradient(135deg, ${colors.plum}, ${colors.plumLight})`
  },
  FLASHCARD_DECK: {
    icon: FlashcardIcon,
    label: 'Flashcards',
    color: colors.terracotta,
    lightColor: colors.terracottaLight,
    gradient: `linear-gradient(135deg, ${colors.terracotta}, ${colors.terracottaLight})`
  },
  STUDY_GUIDE: {
    icon: StudyGuideIcon,
    label: 'Study Guide',
    color: colors.gold,
    lightColor: colors.goldLight,
    gradient: `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`
  },
};

const statusConfig = {
  DRAFT: {
    label: 'Draft',
    color: colors.inkLight,
    bg: `${colors.ink}10`,
    borderColor: `${colors.ink}30`
  },
  REVIEW: {
    label: 'In Review',
    color: colors.gold,
    bg: `${colors.gold}20`,
    borderColor: colors.gold
  },
  PUBLISHED: {
    label: 'Published',
    color: colors.sage,
    bg: `${colors.sage}20`,
    borderColor: colors.sage
  },
  ARCHIVED: {
    label: 'Archived',
    color: '#9CA3AF',
    bg: '#F3F4F6',
    borderColor: '#D1D5DB'
  },
};

const subjectOptions = [
  'MATH', 'SCIENCE', 'ENGLISH', 'HISTORY', 'GEOGRAPHY',
  'ART', 'MUSIC', 'PHYSICAL_EDUCATION', 'COMPUTER_SCIENCE', 'OTHER'
];

const gradeLevelOptions = [
  'K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'
];

const WEEKLY_PREP_MATERIAL_MARKER_RE = /weekly_prep_material_id:([0-9a-f-]+)/i;

const extractWeeklyPrepMaterialId = (extractedText) => {
  const markerSource = String(extractedText || '');
  if (!markerSource) return null;
  const match = markerSource.match(WEEKLY_PREP_MATERIAL_MARKER_RE);
  return match?.[1] || null;
};

/**
 * Detect if user is on a mobile device
 */
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
};

/**
 * Download file from URL - works on mobile browsers
 * Mobile browsers don't support download attribute for cross-origin URLs,
 * so we fetch the file as a blob and create a local URL
 *
 * Returns: { success: boolean, fallbackNeeded: boolean }
 */
const downloadFile = async (url, filename) => {
  try {
    console.log('[Download] Fetching file as blob:', url);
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

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    }, 100);

    console.log('[Download] File download triggered successfully');
    return { success: true, fallbackNeeded: false };
  } catch (error) {
    console.error('[Download] Blob download failed:', error);

    // On desktop, try direct link as fallback
    if (!isMobileDevice()) {
      console.log('[Download] Trying direct link fallback (desktop)');
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true, fallbackNeeded: false };
    }

    // On mobile, signal that we need to show fallback UI
    console.log('[Download] Mobile fallback needed - direct user to Downloads page');
    return { success: false, fallbackNeeded: true };
  }
};


export default function ContentEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { buildPath } = useLocalizedPath();
  const { teacher, refreshQuota } = useTeacherAuth();
  const {
    showLimitModal,
    setShowLimitModal,
    modalProps: creditModalProps,
    checkCredits,
    showModal,
  } = useTeacherCreditLimit();

  // Hero moment after creation
  const [justCreated, setJustCreated] = useState(() => searchParams.get('justCreated') === 'true');

  const [content, setContent] = useState(null);
  const contentRef = useRef(null);
  useEffect(() => { contentRef.current = content; }, [content]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [successAction, setSuccessAction] = useState(null);
  const [driveLink, setDriveLink] = useState(null);

  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editedFields, setEditedFields] = useState({});

  // Generate modal
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateType, setGenerateType] = useState(null);
  const [generating, setGenerating] = useState(false);

  // Voice modal
  // const [showVoiceModal, setShowVoiceModal] = useState(false);

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Save as template modal
  const [showSaveAsTemplateModal, setShowSaveAsTemplateModal] = useState(false);

  // Share modal
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Export options modal (header)
  const [showExportOptionsModal, setShowExportOptionsModal] = useState(false);

  // More actions dropdown
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  // Expandable sections
  const [expandedSections, setExpandedSections] = useState({});

  // Tab navigation for content display (like SamplePreviewPage)
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedLessonSection, setExpandedLessonSection] = useState(0);
  const [regeneratingSection, setRegeneratingSection] = useState(null);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [checkingDownloadAccess, setCheckingDownloadAccess] = useState(false);
  const [checkingDownloadType, setCheckingDownloadType] = useState(null);
  const pptxPreflightRef = useRef(false);
  const successTimeoutRef = useRef(null);
  const downloadSuccessHandledRef = useRef(false);

  // Download paywall state
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);
  const [showDownloadSelector, setShowDownloadSelector] = useState(false);
  const [downloadSelectorAccess, setDownloadSelectorAccess] = useState(null);
  const [downloadSelectorDefaults, setDownloadSelectorDefaults] = useState([]);
  const [downloadSelectorLoading, setDownloadSelectorLoading] = useState(false);

  // Mobile UI state
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileExportMenu, setShowMobileExportMenu] = useState(false);

  // Downloads state - track if this content has any exports
  const [hasExports, setHasExports] = useState(false);
  const [checkingExports, setCheckingExports] = useState(true);

  function notifyDownload({
    fileName,
    fileType,
    emailSent,
    fallbackNeeded,
  }) {
    const resolvedFileType = fileType || 'File';
    const resolvedFileName = fileName || `${content?.title || 'Export'} - Orbit Learn`;
    const deliveryMessage = fallbackNeeded
      ? `We saved "${resolvedFileName}" in Downloads.`
      : `${resolvedFileType} download complete. "${resolvedFileName}" is in Downloads and your device's Downloads folder.`;
    const emailMessage = emailSent
      ? ' We also emailed you a link in case you need it later.'
      : '';

    setHasExports(true);
    showSuccessNotice(`${deliveryMessage}${emailMessage}`, {
      duration: 9000,
      action: createDownloadsAction(),
    });
  }
  const weeklyPrepMaterialId = useMemo(
    () => extractWeeklyPrepMaterialId(content?.extractedText),
    [content?.extractedText]
  );
  const isWeeklyPrepLinkedLesson = Boolean(weeklyPrepMaterialId) && content?.contentType === 'LESSON';

  // Auto-dismiss hero moment and clean URL
  useEffect(() => {
    if (!justCreated) return;
    // Clean the URL param without navigation
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('justCreated');
    setSearchParams(newParams, { replace: true });
    // Auto-dismiss after 4 seconds
    const timer = setTimeout(() => setJustCreated(false), 4000);
    return () => clearTimeout(timer);
  }, [justCreated, searchParams, setSearchParams]);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close mobile export menu when clicking outside
  useEffect(() => {
    if (!showMobileExportMenu) return;
    const handleClickOutside = () => setShowMobileExportMenu(false);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showMobileExportMenu]);

  // Close more actions menu when clicking outside
  useEffect(() => {
    if (!showMoreMenu) return;
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMoreMenu]);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    fetchContent();
  }, [id]);

  useEffect(() => {
    if (!id || !content?.contentType) return;

    const detailPath = getTeacherContentDetailPath(buildPath, {
      id,
      contentType: content.contentType,
    });

    if (detailPath !== window.location.pathname) {
      navigate(`${detailPath}${window.location.search}`, { replace: true });
    }
  }, [buildPath, content?.contentType, id, navigate]);

  useEffect(() => {
    if (!id) return;
    if (!content) return;
    if (downloadSuccessHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('downloadSuccess') !== '1') return;
    const paramContentId = params.get('contentId');
    if (paramContentId && paramContentId !== id) return;
    const requestedExport = params.get('export');
    const purchasedProduct = params.get('productType');
    const checkoutSessionId = params.get('session_id');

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

    const openSelector = async () => {
      showSuccessNotice(
        'Payment received. Finalizing your download - this can take up to a minute.',
        { duration: 25000 }
      );

      if (checkoutSessionId) {
        try {
          await teacherAPI.confirmDownloadPurchase(checkoutSessionId);
        } catch (error) {
          if (isSessionExpiredError(error)) {
            showSuccessNotice('Your session expired. Please sign in again to start your download.', { duration: 6000 });
            return;
          }
          console.error('Failed to confirm download purchase:', error);
        }
      }

      if (purchasedProduct === 'pdf') {
        const { access, error } = await waitForDownloadAccess('pdf');
        if (error === 'SESSION_EXPIRED') {
          showSuccessNotice('Your session expired. Please sign in again to start your download.', { duration: 6000 });
          return;
        }
        if (!access) {
          return;
        }
        clearSuccessNotice();
        await handleExportPDF({ skipAccessCheck: true });
        return;
      }

      const waitType = requestedExport || 'pptx';
      const { access, error } = await waitForDownloadAccess(waitType);
      if (error === 'SESSION_EXPIRED') {
        showSuccessNotice('Your session expired. Please sign in again to start your download.', { duration: 6000 });
        return;
      }
      if (!access) {
        return;
      }

      clearSuccessNotice();
      const options = getDownloadSelectionOptions(access);
      if (!options.length) return;
      let defaults = requestedExport
        ? options.filter(option => option.id === requestedExport).map(option => option.id)
        : options.map(option => option.id);
      if (purchasedProduct === 'bundle') {
        defaults = options.map(option => option.id);
      }
      setDownloadSelectorAccess(access);
      setDownloadSelectorDefaults(defaults.length ? defaults : options.map(option => option.id));
      setShowDownloadSelector(true);
    };

    openSelector();
  }, [id, content]);

  // Check if this content has any exports
  useEffect(() => {
    const checkExports = async () => {
      if (!id) return;
      try {
        setCheckingExports(true);
        // Fetch downloads and check if any match this content ID
        const response = await teacherAPI.getDownloads(1, 100);
        if (response.success) {
          const exportList = response.data?.exports || response.data?.downloads || [];
          const contentExports = exportList.filter(
            d => d.contentId === id
          );
          setHasExports(contentExports.length > 0);
        }
      } catch (err) {
        console.error('Failed to check exports:', err);
        setHasExports(false);
      } finally {
        setCheckingExports(false);
      }
    };
    checkExports();
  }, [id]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await teacherAPI.getContent(id);
      if (response.success) {
        setContent(response.data);
        setEditedFields({
          title: response.data.title,
          description: response.data.description || '',
          subject: response.data.subject || '',
          gradeLevel: response.data.gradeLevel || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const handleShareUpdated = (updatedContent) => {
    if (!updatedContent) return;
    setContent((prev) => (prev ? { ...prev, ...updatedContent } : prev));
  };

  const handleCancelEdit = () => {
    if (!content) return;
    setIsEditing(false);
    setEditedFields({
      title: content.title,
      description: content.description || '',
      subject: content.subject || '',
      gradeLevel: content.gradeLevel || '',
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      const updateData = {
        title: editedFields.title,
        description: editedFields.description || null,
        subject: editedFields.subject || null,
        gradeLevel: editedFields.gradeLevel || null,
      };

      const response = await teacherAPI.updateContent(id, updateData);
      if (response.success) {
        setContent(response.data);
        setIsEditing(false);
        showSuccessNotice('Content saved successfully!', { duration: 3000 });
      }
    } catch (err) {
      setError(err.message || 'Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      setSaving(true);
      const response = await teacherAPI.updateContentStatus(id, newStatus);
      if (response.success) {
        setContent(response.data);
        showSuccessNotice(`Content ${newStatus.toLowerCase()} successfully!`, { duration: 3000 });
      }
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const handleApproveLesson = async () => {
    try {
      setSaving(true);
      setError(null);

      const response = isWeeklyPrepLinkedLesson
        ? await teacherAPI.approveWeeklyPrepLesson(id)
        : await teacherAPI.updateContentStatus(id, 'PUBLISHED');

      if (response.success) {
        setContent(response.data);
        showSuccessNotice(
          isWeeklyPrepLinkedLesson
            ? 'Lesson approved and synced to your planning workspace.'
            : 'Content published successfully!',
          { duration: 3000 }
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to approve lesson');
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    try {
      setSaving(true);
      const response = await teacherAPI.duplicateContent(id);
      if (response.success) {
        navigate(getTeacherContentDetailPath(buildPath, {
          id: response.data.id,
          contentType: response.data.contentType,
        }));
      }
    } catch (err) {
      setError(err.message || 'Failed to duplicate content');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await teacherAPI.deleteContent(id);
      navigate(buildPath('/teacher/content'));
    } catch (err) {
      setError(err.message || 'Failed to delete content');
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const clearSuccessNotice = () => {
    setSuccessMessage(null);
    setSuccessAction(null);
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
      successTimeoutRef.current = null;
    }
  };

  const showSuccessNotice = (message, { action = null, duration = 3000, preserveDriveLink = false } = {}) => {
    setSuccessMessage(message);
    setSuccessAction(action);
    if (!preserveDriveLink) {
      setDriveLink(null);
    }
    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current);
    }
    if (typeof duration === 'number' && duration > 0) {
      const actionRef = action;
      successTimeoutRef.current = setTimeout(() => {
        setSuccessMessage((current) => (current === message ? null : current));
        setSuccessAction((currentAction) => (currentAction === actionRef ? null : currentAction));
      }, duration);
    }
  };

  const createDownloadsAction = () => ({
    label: 'View Downloads',
    onClick: () => {
      clearSuccessNotice();
      navigate(buildPath('/teacher/downloads'));
    },
  });

  // ============================================
  // SECTION MANAGEMENT HANDLERS
  // ============================================

  const handleSectionUpdate = useCallback(async (index, updatedSection) => {
    let savedLessonContent;
    setContent((prev) => {
      if (!prev) return prev;
      const lc = prev.lessonContent || {};
      const sections = [...(lc.sections || [])];
      sections[index] = updatedSection;
      savedLessonContent = { ...lc, sections };
      return { ...prev, lessonContent: savedLessonContent };
    });
    try {
      if (savedLessonContent) {
        await teacherAPI.updateContent(id, { lessonContent: savedLessonContent });
      }
      showSuccessNotice('Section updated.', { duration: 2000 });
    } catch {
      // Revert — re-fetch would be better but inline revert is simpler
    }
  }, [id, showSuccessNotice]);

  const handleSectionDelete = useCallback(async (index) => {
    let savedLessonContent;
    setContent((prev) => {
      if (!prev) return prev;
      const lc = prev.lessonContent || {};
      const sections = [...(lc.sections || [])];
      sections.splice(index, 1);
      savedLessonContent = { ...lc, sections };
      return { ...prev, lessonContent: savedLessonContent };
    });
    try {
      if (savedLessonContent) {
        await teacherAPI.updateContent(id, { lessonContent: savedLessonContent });
      }
      showSuccessNotice('Section removed.', { duration: 2000 });
    } catch {
      // Revert — re-fetch would be better but inline revert is simpler
    }
  }, [id, showSuccessNotice]);

  const handleSectionMoveUp = useCallback(async (index) => {
    if (index === 0) return;
    let savedLessonContent;
    setContent((prev) => {
      if (!prev) return prev;
      const lc = prev.lessonContent || {};
      const sections = [...(lc.sections || [])];
      [sections[index - 1], sections[index]] = [sections[index], sections[index - 1]];
      savedLessonContent = { ...lc, sections };
      return { ...prev, lessonContent: savedLessonContent };
    });
    setExpandedLessonSection(index - 1);
    try {
      if (savedLessonContent) {
        await teacherAPI.updateContent(id, { lessonContent: savedLessonContent });
      }
    } catch {
      // Silent — order visually updated, persist may have failed
    }
  }, [id]);

  const handleSectionMoveDown = useCallback(async (index) => {
    let savedLessonContent;
    setContent((prev) => {
      if (!prev) return prev;
      const lc = prev.lessonContent || {};
      const sections = [...(lc.sections || [])];
      if (index >= sections.length - 1) return prev;
      [sections[index], sections[index + 1]] = [sections[index + 1], sections[index]];
      savedLessonContent = { ...lc, sections };
      return { ...prev, lessonContent: savedLessonContent };
    });
    setExpandedLessonSection(index + 1);
    try {
      if (savedLessonContent) {
        await teacherAPI.updateContent(id, { lessonContent: savedLessonContent });
      }
    } catch {
      // Silent — order visually updated, persist may have failed
    }
  }, [id]);

  const handleSectionRegenerate = useCallback(async (index, instruction) => {
    // Read from ref for latest content (avoids stale closure)
    const latest = contentRef.current;
    const section = latest?.lessonContent?.sections?.[index];
    if (!section) return;

    setRegeneratingSection(index);
    try {
      const result = await teacherAPI.regenerateSection(id, {
        sectionIndex: index,
        instruction,
        currentContent: section.content,
        currentTitle: section.title,
      });

      if (result?.success && result.data) {
        setContent((prev) => {
          if (!prev) return prev;
          const lc = prev.lessonContent || {};
          const sections = [...(lc.sections || [])];
          sections[index] = { ...sections[index], ...result.data };
          const newLessonContent = { ...lc, sections };
          teacherAPI.updateContent(id, { lessonContent: newLessonContent }).catch(() => {});
          return { ...prev, lessonContent: newLessonContent };
        });
        showSuccessNotice('Section regenerated with AI.', { duration: 2000 });
      }
    } catch {
      showSuccessNotice('Failed to regenerate section. Please try again.', { duration: 3000 });
    } finally {
      setRegeneratingSection(null);
    }
  }, [id, showSuccessNotice]);

  const handleAddSection = useCallback(async (position, options = {}) => {
    const { useAI = false, title, instruction } = options;

    try {
      let newSection;
      if (useAI) {
        const result = await teacherAPI.addSection(id, { title, instruction, position, useAI: true });
        if (result?.success) newSection = result.data;
      } else {
        newSection = { title: title || 'New Section', content: '', activities: [] };
      }

      if (newSection) {
        setContent((prev) => {
          if (!prev) return prev;
          const lc = prev.lessonContent || {};
          const sections = [...(lc.sections || [])];
          const insertAt = position ?? sections.length;
          sections.splice(insertAt, 0, newSection);
          const newLessonContent = { ...lc, sections };
          teacherAPI.updateContent(id, { lessonContent: newLessonContent }).catch(() => {});
          setExpandedLessonSection(insertAt);
          return { ...prev, lessonContent: newLessonContent };
        });
        showSuccessNotice('Section added.', { duration: 2000 });
      }
    } catch {
      showSuccessNotice('Failed to add section. Please try again.', { duration: 3000 });
    }
  }, [id, showSuccessNotice]);

  // ============================================
  // QUIZ QUESTION HANDLERS
  // ============================================

  const [adjustingQuestionIndex, setAdjustingQuestionIndex] = useState(null);
  const [addingQuestions, setAddingQuestions] = useState(false);

  const handleAdjustQuestionDifficulty = useCallback(async (questionIndex, targetDifficulty) => {
    const question = content?.quizContent?.questions?.[questionIndex];
    if (!question) return;

    setAdjustingQuestionIndex(questionIndex);
    try {
      const result = await teacherAPI.adjustQuestionDifficulty(id, {
        questionIndex,
        currentDifficulty: question.difficulty || 'medium',
        targetDifficulty,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
      });

      if (result?.success && result.data) {
        setContent((prev) => {
          if (!prev) return prev;
          const qc = prev.quizContent || {};
          const questions = [...(qc.questions || [])];
          questions[questionIndex] = { ...questions[questionIndex], ...result.data };
          const newQuizContent = { ...qc, questions };
          teacherAPI.updateContent(id, { quizContent: newQuizContent }).catch(() => {});
          return { ...prev, quizContent: newQuizContent };
        });
      }
    } catch {
      showSuccessNotice('Failed to adjust question. Please try again.', { duration: 3000 });
    } finally {
      setAdjustingQuestionIndex(null);
    }
  }, [id, content, showSuccessNotice]);

  const handleAddQuizQuestions = useCallback(async () => {
    setAddingQuestions(true);
    try {
      const result = await teacherAPI.addQuizQuestions(id, { count: 3 });

      if (result?.success && result.data?.questions?.length) {
        setContent((prev) => {
          if (!prev) return prev;
          const qc = prev.quizContent || {};
          const existingQuestions = qc.questions || [];
          const newQuizContent = { ...qc, questions: [...existingQuestions, ...result.data.questions] };
          teacherAPI.updateContent(id, { quizContent: newQuizContent }).catch(() => {});
          return { ...prev, quizContent: newQuizContent };
        });
        showSuccessNotice(`Added ${result.data.questions.length} new questions.`, { duration: 2000 });
      }
    } catch {
      showSuccessNotice('Failed to add questions. Please try again.', { duration: 3000 });
    } finally {
      setAddingQuestions(false);
    }
  }, [id, showSuccessNotice]);

  const handleExportBackground = (type) => {
    const label = type === 'pptx' ? 'PowerPoint' : type === 'pdf' ? 'PDF' : null;
    const message = type === 'drive'
      ? 'Saving to Google Drive in the background. You can leave this page and come back when it is ready.'
      : label
        ? `${label} download is running in the background. You can leave this page. We will save it in Downloads and email you when it is ready.`
        : 'Download is running in the background. You can leave this page. We will save it in Downloads and email you when it is ready.';
    setShowExportModal(false);
    showSuccessNotice(message, {
      duration: 6000,
      action: type === 'drive' ? null : createDownloadsAction(),
    });
  };

  const getPptxExports = async () => {
    if (!id) return null;
    try {
      const response = await teacherAPI.getDownloads(1, 100);
      if (!response.success) return null;
      const exportList = response.data?.exports || response.data?.downloads || [];
      return exportList.filter((exportItem) => {
        const format = String(exportItem.format || '').toUpperCase();
        return exportItem.contentId === id && format === 'PPTX';
      });
    } catch (err) {
      console.error('Failed to check PPTX export status:', err);
      return null;
    }
  };

  const getPdfExports = async () => {
    if (!id) return null;
    try {
      const response = await teacherAPI.getDownloads(1, 100);
      if (!response.success) return null;
      const exportList = response.data?.exports || response.data?.downloads || [];
      return exportList.filter((exportItem) => {
        const format = String(exportItem.format || '').toUpperCase();
        return exportItem.contentId === id && format === 'PDF';
      });
    } catch (err) {
      console.error('Failed to check PDF export status:', err);
      return null;
    }
  };

  const isContentUpdatedSinceExport = (exportItem) => {
    if (!content?.updatedAt) return false;
    const exportTimestamp = new Date(exportItem.completedAt || exportItem.createdAt || 0).getTime();
    const contentTimestamp = new Date(content.updatedAt).getTime();
    if (!exportTimestamp || !contentTimestamp) return false;
    return contentTimestamp > exportTimestamp;
  };

  const showPptxExportBlockedMessage = (exportItem) => {
    if (!exportItem) return;
    const fileName = exportItem.filename || `${content?.title || 'Lesson'} - Orbit Learn.pptx`;
    const isComplete = exportItem.status === 'COMPLETED';
    const message = isComplete
      ? `PowerPoint already complete. "${fileName}" is in Downloads and your device's Downloads folder. Edit the lesson to download a new version.`
      : `PowerPoint download is already running. We will add "${fileName}" to Downloads and your device's Downloads folder when it is ready.`;
    showSuccessNotice(message, {
      duration: 7000,
      action: createDownloadsAction(),
    });
  };

  const showPdfExportBlockedMessage = (exportItem) => {
    if (!exportItem) return;
    const fileName = exportItem.filename || `${content?.title || 'Lesson'} - Orbit Learn.pdf`;
    const isComplete = exportItem.status === 'COMPLETED';
    const message = isComplete
      ? `PDF already complete. "${fileName}" is in Downloads. Edit the lesson to download a new version.`
      : `PDF download is already running. We will add "${fileName}" to Downloads when it is ready.`;
    showSuccessNotice(message, {
      duration: 7000,
      action: createDownloadsAction(),
    });
  };

  const handleBeforePdfExport = async () => {
    const exports = await getPdfExports();
    if (!exports || exports.length === 0) return true;
    const getMostRecent = (items) => items.reduce((latest, item) => {
      const latestTime = latest ? new Date(latest.completedAt || latest.createdAt || 0).getTime() : 0;
      const itemTime = new Date(item.completedAt || item.createdAt || 0).getTime();
      return itemTime > latestTime ? item : latest;
    }, null);

    const inProgressExport = getMostRecent(
      exports.filter((exportItem) => exportItem.status === 'QUEUED' || exportItem.status === 'PROCESSING')
    );
    if (inProgressExport) {
      showPdfExportBlockedMessage(inProgressExport);
      return false;
    }

    const latestCompletedExport = getMostRecent(
      exports.filter((exportItem) => exportItem.status === 'COMPLETED')
    );
    if (!latestCompletedExport) return true;
    if (isContentUpdatedSinceExport(latestCompletedExport)) {
      return true;
    }
    showPdfExportBlockedMessage(latestCompletedExport);
    return false;
  };

  const handleBeforePptxExport = async () => {
    const exports = await getPptxExports();
    if (!exports || exports.length === 0) return true;
    const getMostRecent = (items) => items.reduce((latest, item) => {
      const latestTime = latest ? new Date(latest.completedAt || latest.createdAt || 0).getTime() : 0;
      const itemTime = new Date(item.completedAt || item.createdAt || 0).getTime();
      return itemTime > latestTime ? item : latest;
    }, null);

    const inProgressExport = getMostRecent(
      exports.filter((exportItem) => exportItem.status === 'QUEUED' || exportItem.status === 'PROCESSING')
    );
    if (inProgressExport) {
      showPptxExportBlockedMessage(inProgressExport);
      return false;
    }

    const latestCompletedExport = getMostRecent(
      exports.filter((exportItem) => exportItem.status === 'COMPLETED')
    );
    if (!latestCompletedExport) return true;
    if (isContentUpdatedSinceExport(latestCompletedExport)) {
      return true;
    }
    showPptxExportBlockedMessage(latestCompletedExport);
    return false;
  };

  const notifyDownloadReady = (download) => {
    notifyDownload({
      ...download,
      emailSent: download.emailSent ?? Boolean(teacher?.email),
    });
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

  const waitForDownloadAccess = async (type, attempts = 12, delayMs = 2000) => {
    if (!id) return { access: null, error: null };
    const requiredProduct = getRequiredProductForExport(type);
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

  const getDownloadSelectionOptions = (access) => {
    if (!access) return [];
    const canBundle = access.isSubscriber || access.hasBundle;
    const canPdf = canBundle || access.hasPdf;
    const canPptx = ['LESSON', 'FLASHCARD_DECK', 'WORKSHEET'].includes(content?.contentType);
    const options = [];
    if (canPdf) {
      options.push({
        id: 'pdf',
        label: 'PDF Download',
        description: 'Print-ready PDF',
        icon: FileDown,
      });
    }
    if (canBundle && canPptx) {
      options.push({
        id: 'pptx',
        label: 'PowerPoint',
        description: 'Editable .pptx slides',
        icon: Layout,
      });
    }
    if (canBundle) {
      options.push({
        id: 'drive',
        label: 'Google Slides',
        description: 'Editable in your browser',
        icon: Globe,
      });
    }
    return options;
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
    setCheckingDownloadType(type);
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
      // Fail open to avoid blocking exports on access check errors
      return true;
    } finally {
      setCheckingDownloadAccess(false);
      setCheckingDownloadType(null);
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
    if (exporting) {
      handleExportBackground(exportType);
      return;
    }
    if (checkingDownloadAccess) {
      return;
    }
    if (!skipAccessCheck) {
      const canDownload = await ensureDownloadAccess('pdf');
      if (!canDownload) {
        return;
      }
    }
    const shouldExport = await handleBeforePdfExport();
    if (!shouldExport) {
      return;
    }
    setExporting(true);
    setExportType('pdf');
    setShowExportModal(true);
    try {
      // Queue the async export
      console.log('[Export] Starting async PDF export for:', id);
      const queueResponse = await teacherAPI.exportContentPDFAsync(id, {
        includeAnswers: true,
        includeTeacherNotes: true,
        paperSize: 'letter',
        colorScheme: 'color',
      });
      console.log('[Export] Queue response:', queueResponse);

      if (!queueResponse.success) {
        throw new Error(queueResponse.error || 'Failed to queue export');
      }

      const exportId = queueResponse.data?.exportId;
      console.log('[Export] Export ID:', exportId);

      // Poll for completion
      const maxAttempts = 60;
      let attempts = 0;

      while (attempts < maxAttempts) {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000));

        try {
          const statusResponse = await teacherAPI.getDownload(exportId);
          const exportData = statusResponse.data;
          console.log('[Export] Poll attempt', attempts, '- Status:', exportData?.status);

          if (exportData?.status === 'COMPLETED' && exportData?.downloadUrl) {
            console.log('[Export] Export completed! Downloading from:', exportData.downloadUrl);
            const filename = exportData.filename || `${content?.title || 'Export'} - Orbit Learn.pdf`;
            const downloadResult = await downloadFile(exportData.downloadUrl, filename);
            refreshQuota?.();

            notifyDownloadReady({
              exportId: exportData?.id || exportId,
              fileName: filename,
              fileType: 'PDF',
              emailSent: exportData.emailSent,
              downloadUrl: exportData.downloadUrl,
              fallbackNeeded: downloadResult.fallbackNeeded,
            });
            return;
          } else if (exportData?.status === 'FAILED') {
            throw new Error(exportData.errorMessage || 'Export failed');
          }
        } catch (pollError) {
          console.error('Poll error:', pollError);
        }
      }

      // Timed out
      showSuccessNotice(
        'Your PDF is still being generated. You can leave this page and check Downloads or your email when it is ready.',
        { duration: 5000, action: createDownloadsAction() }
      );
    } catch (err) {
      setError(err.message || 'Failed to download PDF');
    } finally {
      setExporting(false);
      setExportType(null);
      setShowExportModal(false);
    }
  };

  const handleExportPPTX = async () => {
    const canExportPptxForContent = ['LESSON', 'FLASHCARD_DECK', 'WORKSHEET'].includes(content?.contentType);
    if (!canExportPptxForContent) {
      showSuccessNotice(
        'PowerPoint export is currently available for lessons, worksheets, and flashcard decks.',
        { duration: 5000 }
      );
      return;
    }

    if (exporting) {
      handleExportBackground(exportType);
      return;
    }
    if (checkingDownloadAccess) {
      return;
    }
    if (pptxPreflightRef.current) return;
    pptxPreflightRef.current = true;
    const canProceed = await handleBeforePptxExport();
    pptxPreflightRef.current = false;
    if (!canProceed) return;
    const canDownload = await ensureDownloadAccess('pptx');
    if (!canDownload) {
      return;
    }
    setExporting(true);
    setExportType('pptx');
    setShowExportModal(true);
    try {
      // Queue the async export
      console.log('[Export] Starting async PPTX export for:', id);
      const queueResponse = await teacherAPI.exportContentPPTXAsync(id, {
        theme: 'professional',
        slideStyle: 'focused',
        includeAnswers: true,
        includeTeacherNotes: true,
        includeInfographic: true,
      });
      console.log('[Export] Queue response:', queueResponse);

      if (!queueResponse.success) {
        throw new Error(queueResponse.error || 'Failed to queue export');
      }

      const exportId = queueResponse.data?.exportId;
      console.log('[Export] Export ID:', exportId);

      // Poll for completion
      const maxAttempts = 60;
      let attempts = 0;

      while (attempts < maxAttempts) {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000));

        try {
          const statusResponse = await teacherAPI.getDownload(exportId);
          const exportData = statusResponse.data;
          console.log('[Export] Poll attempt', attempts, '- Status:', exportData?.status);

          if (exportData?.status === 'COMPLETED' && exportData?.downloadUrl) {
            console.log('[Export] Export completed! Downloading from:', exportData.downloadUrl);
            const filename = exportData.filename || `${content?.title || 'Export'} - Orbit Learn.pptx`;
            const downloadResult = await downloadFile(exportData.downloadUrl, filename);
            refreshQuota?.();

            notifyDownloadReady({
              exportId: exportData?.id || exportId,
              fileName: filename,
              fileType: 'PowerPoint',
              emailSent: exportData.emailSent,
              downloadUrl: exportData.downloadUrl,
              fallbackNeeded: downloadResult.fallbackNeeded,
            });
            return;
          } else if (exportData?.status === 'FAILED') {
            throw new Error(exportData.errorMessage || 'Export failed');
          }
        } catch (pollError) {
          console.error('Poll error:', pollError);
        }
      }

      // Timed out
      showSuccessNotice(
        'Your PowerPoint is still being generated. You can leave this page and check Downloads or your email when it is ready.',
        { duration: 5000, action: createDownloadsAction() }
      );
    } catch (err) {
      setError(err.message || 'Failed to download PowerPoint');
    } finally {
      setExporting(false);
      setExportType(null);
      setShowExportModal(false);
    }
  };

  const handleSaveToDrive = async () => {
    if (exporting) {
      handleExportBackground(exportType);
      return;
    }
    if (checkingDownloadAccess) {
      return;
    }
    const canDownload = await ensureDownloadAccess('drive');
    if (!canDownload) {
      return;
    }
    setExporting(true);
    setExportType('drive');
    setShowExportModal(true);
    try {
      // First check if connected
      const statusResponse = await teacherAPI.getGoogleDriveStatus();
      if (!statusResponse.data?.connected) {
        // Need to connect first - open OAuth flow
        const authResponse = await teacherAPI.getGoogleDriveAuthUrl();
        if (authResponse.data?.authUrl) {
          const width = 600;
          const height = 700;
          const left = window.screenX + (window.outerWidth - width) / 2;
          const top = window.screenY + (window.outerHeight - height) / 2;

          // Set up listener for OAuth callback BEFORE opening popup
          const handleOAuthCallback = async (event) => {
            if (event.origin !== window.location.origin) return;
            if (event.data?.type !== 'google-drive-callback') return;

            window.removeEventListener('message', handleOAuthCallback);

            if (event.data.error) {
              setError('Google Drive authorization was denied.');
              setExporting(false);
              setExportType(null);
              return;
            }

            if (event.data.code) {
              try {
                // Exchange the code for tokens
                const callbackResponse = await teacherAPI.connectGoogleDrive(event.data.code);
                if (callbackResponse.success) {
                  // Now save to Drive
                  const saveResponse = await teacherAPI.saveToGoogleSlides(id, {
                    includeAnswers: true,
                    includeTeacherNotes: true,
                  });
                  if (saveResponse.success) {
                    refreshQuota?.();
                    if (saveResponse.data?.webViewLink) {
                      setDriveLink(saveResponse.data.webViewLink);
                    }
                    showSuccessNotice('Google Slides presentation is ready!', { duration: null, preserveDriveLink: true });
                  }
                }
              } catch (callbackErr) {
                setError(callbackErr.message || 'Failed to complete Google Drive connection');
              } finally {
                setExporting(false);
                setExportType(null);
              }
            }
          };

          window.addEventListener('message', handleOAuthCallback);

          window.open(
            authResponse.data.authUrl,
            'google-drive-auth',
            `width=${width},height=${height},left=${left},top=${top}`
          );

          // Don't set error, just wait for callback
          return;
        }
        return;
      }

      const response = await teacherAPI.saveToGoogleSlides(id, {
        includeAnswers: true,
        includeTeacherNotes: true,
      });
      if (response.success) {
        refreshQuota?.();
        if (response.data?.webViewLink) {
          setDriveLink(response.data.webViewLink);
        }
        showSuccessNotice('Google Slides presentation is ready!', { duration: null, preserveDriveLink: true });
      }
    } catch (err) {
      setError(err.message || 'Failed to create Google Slides');
    } finally {
      setExporting(false);
      setExportType(null);
      setShowExportModal(false);
    }
  };

  const handleDownloadSelection = async (selected) => {
    if (!Array.isArray(selected)) return;
    const choices = selected.filter(Boolean);
    setShowDownloadSelector(false);
    if (!choices.length) return;
    setDownloadSelectorLoading(true);
    try {
      for (const choice of choices) {
        if (choice === 'pdf') {
          await handleExportPDF();
        } else if (choice === 'pptx') {
          await handleExportPPTX();
        } else if (choice === 'drive') {
          await handleSaveToDrive();
        }
      }
    } finally {
      setDownloadSelectorLoading(false);
    }
  };

  const handleGenerate = async (type, options = {}) => {
    try {
      setGenerating(true);
      setError(null);

      let response;
      // Extract content from various possible sources
      let sourceContent = content.extractedText || '';

      // If no extracted text, build from lesson content
      if (!sourceContent && content.lessonContent) {
        const lc = content.lessonContent;
        const parts = [];

        if (lc.title) parts.push(lc.title);
        if (lc.summary) parts.push(lc.summary);

        // Extract from sections
        if (lc.sections && Array.isArray(lc.sections)) {
          lc.sections.forEach(section => {
            if (section.title) parts.push(section.title);
            if (section.content) parts.push(section.content);
          });
        }

        // Extract vocabulary
        if (lc.vocabulary && Array.isArray(lc.vocabulary)) {
          lc.vocabulary.forEach(v => {
            if (v.term && v.definition) {
              parts.push(`${v.term}: ${v.definition}`);
            }
          });
        }

        // Extract key concepts
        if (lc.objectives && Array.isArray(lc.objectives)) {
          parts.push(...lc.objectives);
        }

        sourceContent = parts.join('\n\n');
      }

      if (!sourceContent) {
        setError('No content available to generate from. Please ensure the lesson has content.');
        setGenerating(false);
        return;
      }

      if (type === 'quiz') {
        response = await teacherAPI.generateQuiz(id, {
          content: sourceContent,
          questionCount: options.questionCount || 10,
          difficulty: options.difficulty || 'medium',
          gradeLevel: content.gradeLevel,
        }, true);
      } else if (type === 'flashcards') {
        response = await teacherAPI.generateFlashcards(id, {
          content: sourceContent,
          cardCount: options.cardCount || 20,
          includeHints: options.includeHints !== false,
          gradeLevel: content.gradeLevel,
        }, true);
      } else if (type === 'study-guide') {
        response = await teacherAPI.generateStudyGuide(id, {
          content: sourceContent,
          format: options.format || 'detailed',
          includeKeyTerms: options.includeKeyTerms !== false,
          includeReviewQuestions: options.includeReviewQuestions !== false,
          gradeLevel: content.gradeLevel,
        });
      }

      if (response?.success) {
        showSuccessNotice(
          `${type.charAt(0).toUpperCase() + type.slice(1)} generated successfully!`,
          { duration: 3000 }
        );
        fetchContent(); // Refresh to show updated content
      }
    } catch (err) {
      setError(err.message || `Failed to generate ${type}`);
    } finally {
      setGenerating(false);
      setShowGenerateModal(false);
      setGenerateType(null);
    }
  };

  const openGenerateModal = useCallback((type) => {
    if (generating || !type) return;
    setGenerateType(type);
    setShowGenerateModal(true);
  }, [generating]);

  const downloadSelectionOptions = getDownloadSelectionOptions(downloadSelectorAccess);

  if (loading) {
    return (
      <div style={styles.container} className="content-editor-container">
          <motion.div
            style={styles.loadingContainer}
            className="content-editor-loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div style={styles.loadingSpinner}>
              <SpinnerIcon />
            </div>
            <span style={styles.loadingText}>Loading content...</span>
          </motion.div>
        </div>
    );
  }

  if (error && !content) {
    return (
      <div style={styles.container} className="content-editor-container">
          <motion.div
            style={styles.errorContainer}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div style={styles.errorIcon}>!</div>
            <h2 style={styles.errorTitle}>Something went wrong</h2>
            <p style={styles.errorText}>{error}</p>
            <Link to={buildPath('/teacher/content')} style={styles.backLinkButton}>
              <BackIcon /> Back to Content
            </Link>
          </motion.div>
        </div>
    );
  }

  const TypeIcon = contentTypeConfig[content?.contentType]?.icon || LessonIcon;
  const typeConfig = contentTypeConfig[content?.contentType] || contentTypeConfig.LESSON;
  const statusInfo = statusConfig[content?.status] || statusConfig.DRAFT;

  return (
      <div style={styles.container} className="content-editor-container">
      {/* Header Navigation */}
      <motion.div
        style={styles.header}
        className="content-editor-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Link to={buildPath('/teacher/content')} style={styles.backLink} className="content-editor-back-link">
          <BackIcon />
          <span>Back to Content</span>
        </Link>

        <div style={styles.headerActions} className="content-editor-header-actions">
          {!isEditing ? (
            <>
              {/* Study Mode button for flashcard decks */}
              {content?.contentType === 'FLASHCARD_DECK' && (
                <Link
                  to={buildPath(`/teacher/flashcards/${id}`)}
                  style={{
                    ...styles.primaryButton,
                    background: `linear-gradient(135deg, ${colors.terracotta}, ${colors.terracottaLight})`,
                    textDecoration: 'none',
                    display: 'inline-flex',
                  }}
                  className="header-study-button"
                >
                  <Play className="w-4 h-4" style={{ marginRight: '6px' }} /> Study Mode
                </Link>
              )}
              {/* Take Quiz button for quiz content */}
              {content?.contentType === 'QUIZ' && content?.quizContent?.questions?.length > 0 && (
                <Link
                  to={buildPath(`/teacher/quiz/${id}`)}
                  style={{
                    ...styles.primaryButton,
                    background: `linear-gradient(135deg, ${colors.chalk}, ${colors.chalkLight})`,
                    textDecoration: 'none',
                    display: 'inline-flex',
                  }}
                  className="header-quiz-button"
                >
                  <Play className="w-4 h-4" style={{ marginRight: '6px' }} /> Take Quiz
                </Link>
              )}
              {/* Primary: Export */}
              <button
                onClick={() => setShowExportOptionsModal(true)}
                style={styles.primaryButton}
                className="header-export-button"
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = `0 5px 0 ${colors.chalkDark}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = `0 4px 0 ${colors.chalkDark}`;
                }}
              >
                <DownloadIcon /> Download
              </button>
              {/* Secondary: Edit */}
              <button
                onClick={() => setIsEditing(true)}
                style={styles.secondaryButton}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = `0 4px 0 ${colors.inkLight}40`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = `0 3px 0 ${colors.inkLight}30`;
                }}
              >
                <EditIcon /> Edit
              </button>
              {/* More actions dropdown */}
              <div ref={moreMenuRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  style={styles.secondaryButton}
                  className="header-more-button"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 4px 0 ${colors.inkLight}40`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = `0 3px 0 ${colors.inkLight}30`;
                  }}
                >
                  <MoreHorizontal className="w-4 h-4" /> More
                </button>
                {showMoreMenu && (
                  <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    background: 'white',
                    borderRadius: '12px',
                    border: `1px solid ${colors.ink}12`,
                    boxShadow: '0 8px 24px rgba(30,42,58,0.12), 0 2px 8px rgba(30,42,58,0.08)',
                    minWidth: '200px',
                    zIndex: 50,
                    overflow: 'hidden',
                    padding: '6px 0',
                  }}>
                    <button
                      onClick={() => { navigate(buildPath('/teacher/downloads')); setShowMoreMenu(false); }}
                      style={styles.moreMenuItem}
                      onMouseEnter={(e) => e.currentTarget.style.background = colors.paper}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <FolderDownIcon /> Downloads
                    </button>
                    <button
                      onClick={() => { handleDuplicate(); setShowMoreMenu(false); }}
                      style={styles.moreMenuItem}
                      disabled={saving}
                      onMouseEnter={(e) => e.currentTarget.style.background = colors.paper}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <DuplicateIcon /> Duplicate
                    </button>
                    <button
                      onClick={() => { setShowSaveAsTemplateModal(true); setShowMoreMenu(false); }}
                      style={styles.moreMenuItem}
                      onMouseEnter={(e) => e.currentTarget.style.background = colors.paper}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <TemplateIcon /> Save as Template
                    </button>
                    <div style={{ height: '1px', background: `${colors.ink}10`, margin: '6px 0' }} />
                    <button
                      onClick={() => { setShowDeleteModal(true); setShowMoreMenu(false); }}
                      style={{ ...styles.moreMenuItem, color: colors.coral }}
                      onMouseEnter={(e) => e.currentTarget.style.background = `${colors.coral}08`}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <DeleteIcon /> Delete
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                onClick={handleCancelEdit}
                style={styles.secondaryButton}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={styles.primaryButton}
                disabled={saving}
              >
                {saving ? <SpinnerIcon /> : <SaveIcon />} Save Changes
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* Success/Error Messages */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={styles.successBanner}
            className="content-editor-banner"
          >
            <CheckCircleIcon />
            <span>{successMessage}</span>
            {driveLink && (
              <a
                href={driveLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setTimeout(() => {
                    clearSuccessNotice();
                    setDriveLink(null);
                  }, 500);
                }}
                style={{
                  marginLeft: '12px',
                  padding: '6px 12px',
                  background: 'white',
                  color: colors.sage,
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Open in Drive →
              </a>
            )}
            {successAction && (
              <button
                type="button"
                onClick={successAction.onClick}
                style={{
                  marginLeft: driveLink ? '8px' : '12px',
                  padding: '6px 12px',
                  background: 'white',
                  color: colors.chalk,
                  borderRadius: '6px',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                {successAction.label} →
              </button>
            )}
            <button
              onClick={() => {
                clearSuccessNotice();
                setDriveLink(null);
              }}
              style={{
                marginLeft: driveLink || successAction ? '8px' : '12px',
                background: 'transparent',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: '4px',
                opacity: 0.8,
              }}
            >
              ✕
            </button>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={styles.errorBanner}
          >
            <span>{error}</span>
            <button onClick={() => setError(null)} style={styles.dismissButton}>×</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero moment after content creation */}
      <AnimatePresence>
        {justCreated && content && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            style={{
              background: `linear-gradient(135deg, ${colors.chalk} 0%, ${colors.chalkLight} 100%)`,
              borderRadius: '16px',
              padding: '24px 28px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              color: 'white',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{
              position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px',
              borderRadius: '50%', background: 'rgba(255,255,255,0.06)',
            }} />
            <div style={{
              width: '48px', height: '48px', borderRadius: '14px',
              background: 'rgba(255,255,255,0.15)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <CheckCircle style={{ width: '24px', height: '24px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Fraunces', Georgia, serif", fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>
                Ollie created your {content.contentType === 'FLASHCARD_DECK' ? 'flashcards' : content.contentType === 'QUIZ' ? 'quiz' : 'lesson'}!
              </div>
              <div style={{ fontSize: '14px', opacity: 0.85, lineHeight: 1.4 }}>
                {content.lessonContent?.sections?.length ? `${content.lessonContent.sections.length} sections` : ''}
                {content.quizContent?.questions?.length ? `${content.lessonContent?.sections?.length ? ' · ' : ''}${content.quizContent.questions.length} quiz questions` : ''}
                {content.flashcardContent?.cards?.length ? `${(content.lessonContent?.sections?.length || content.quizContent?.questions?.length) ? ' · ' : ''}${content.flashcardContent.cards.length} flashcards` : ''}
                {' — ready for your review'}
              </div>
            </div>
            <button
              onClick={() => setJustCreated(false)}
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: '4px', fontSize: '18px' }}
            >
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {content?.remixedFromId && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-4"
        >
          <RemixAttribution remixedFrom={content.remixedFrom} remixedFromId={content.remixedFromId} />
        </motion.div>
      )}

      {/* Content Header Card */}
      <motion.div
        style={styles.contentHeader}
        className="content-editor-content-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div style={styles.typeIconWrapper}>
          <div style={{ ...styles.typeIcon, background: typeConfig.gradient }} className="content-editor-type-icon">
            <TypeIcon />
          </div>
        </div>

        <div style={styles.contentMeta}>
          {isEditing ? (
            <input
              type="text"
              value={editedFields.title}
              onChange={(e) => setEditedFields({ ...editedFields, title: e.target.value })}
              style={styles.titleInput}
              className="content-editor-title-input"
              placeholder="Content title"
            />
          ) : (
            <h1 style={styles.contentTitle} className="content-editor-title">{content.title}</h1>
          )}

          <div style={styles.metaRow} className="content-editor-meta-row">
            <span style={{
              ...styles.typeBadge,
              backgroundColor: `${typeConfig.color}15`,
              color: typeConfig.color,
              borderColor: `${typeConfig.color}40`
            }}>
              <TypeIcon style={{ width: 14, height: 14 }} />
              {typeConfig.label}
            </span>
            <span style={{
              ...styles.statusBadge,
              backgroundColor: statusInfo.bg,
              color: statusInfo.color,
              borderColor: statusInfo.borderColor
            }}>
              {statusInfo.label}
            </span>
            {content.subject && (
              <span style={styles.metaTag}>
                {content.subject.replace('_', ' ')}
              </span>
            )}
            {content.gradeLevel && (
              <span style={styles.metaTag}>
                Grade {content.gradeLevel}
              </span>
            )}
          </div>
        </div>

        {/* Status Actions */}
        <div style={styles.statusActions} className="content-editor-status-actions">
          {content.status === 'DRAFT' && (
            <button
              onClick={isWeeklyPrepLinkedLesson ? handleApproveLesson : () => setShareModalOpen(true)}
              style={styles.publishButton}
              disabled={saving}
            >
              {isWeeklyPrepLinkedLesson ? 'Approve' : 'Publish'}
            </button>
          )}
          {content.status === 'PUBLISHED' && (
            <button
              onClick={() => handleStatusChange('ARCHIVED')}
              style={styles.archiveButton}
              disabled={saving}
            >
              Archive
            </button>
          )}
          {content.status === 'ARCHIVED' && (
            <button
              onClick={() => handleStatusChange('DRAFT')}
              style={styles.restoreButton}
              disabled={saving}
            >
              Restore to Draft
            </button>
          )}
        </div>
      </motion.div>

      {/* ==========================================
          MOBILE ACTION BAR & STATS (Only visible on mobile)
          Replaces the large sidebar cards with compact inline UI
          ========================================== */}
      {isMobile && !isEditing && content && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mobile-action-bar"
        >
          {/* Compact Stats Chips */}
          <div className="mobile-action-bar-stats">
            <div className="mobile-stat-chip">
              <Clock className="w-3.5 h-3.5" />
              <span className="mobile-stat-chip-value">
                {content?.lessonContent?.estimatedDuration || content?.estimatedDuration || 30}
              </span>
              <span>min</span>
            </div>
            <div className="mobile-stat-chip">
              <BookOpen className="w-3.5 h-3.5" />
              <span className="mobile-stat-chip-value">
                {content?.lessonContent?.sections?.length || 0}
              </span>
              <span>sec</span>
            </div>
            {content?.quizContent?.questions?.length > 0 && (
              <div className="mobile-stat-chip">
                <FileQuestion className="w-3.5 h-3.5" />
                <span className="mobile-stat-chip-value">
                  {content.quizContent.questions.length}
                </span>
                <span>Q</span>
              </div>
            )}
            {content?.flashcardContent?.cards?.length > 0 && (
              <div className="mobile-stat-chip">
                <Layers className="w-3.5 h-3.5" />
                <span className="mobile-stat-chip-value">
                  {content.flashcardContent.cards.length}
                </span>
              </div>
            )}
          </div>

          {/* Compact Action Buttons */}
          <div className="mobile-action-buttons">
            {/* Export Menu Button */}
            <div className="mobile-export-menu" onClick={(e) => e.stopPropagation()}>
              <button
                className="mobile-action-btn"
                onClick={() => setShowMobileExportMenu(!showMobileExportMenu)}
                aria-label="Download and share options"
              >
                {checkingDownloadAccess ? <SpinnerIcon /> : <FileDown />}
              </button>

              {/* Export Dropdown */}
              <AnimatePresence>
                {showMobileExportMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="mobile-export-dropdown"
                  >
                    <button
                      className="mobile-export-item"
                      onClick={() => {
                        setShowMobileExportMenu(false);
                        handleExportPDF();
                      }}
                    >
                      <span className="mobile-export-item-icon pdf">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14,2 14,8 20,8" />
                        </svg>
                      </span>
                      Download PDF
                    </button>
                    {(content?.contentType === 'LESSON' || content?.contentType === 'FLASHCARD_DECK' || content?.contentType === 'WORKSHEET') && (
                      <button
                        className="mobile-export-item"
                        onClick={() => {
                          setShowMobileExportMenu(false);
                          handleExportPPTX();
                        }}
                      >
                        <span className="mobile-export-item-icon pptx">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="14" rx="2" />
                            <path d="M3 8h18" />
                          </svg>
                        </span>
                        PowerPoint
                      </button>
                    )}
                    <button
                      className="mobile-export-item"
                      onClick={() => {
                        setShowMobileExportMenu(false);
                        handleSaveToDrive();
                      }}
                    >
                      <span className="mobile-export-item-icon drive">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 2L4.5 14h7l-1 8 8.5-12h-7l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Google Slides
                    </button>
                    {/* Divider */}
                    <div style={{ height: '1px', background: '#e5e7eb', margin: '6px 0' }} />
                    {/* View Exports Button */}
                    <button
                      className="mobile-export-item"
                      onClick={() => {
                        setShowMobileExportMenu(false);
                        navigate(buildPath('/teacher/downloads'));
                      }}
                    >
                      <span className="mobile-export-item-icon downloads" style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                          <polyline points="12 11 12 17" />
                          <polyline points="9 14 12 17 15 14" />
                        </svg>
                      </span>
                      Downloads
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Content Grid */}
        <div style={styles.contentGrid} className="content-editor-grid">
        {/* Left Column - Details with Tabbed Interface */}
        <motion.div
          style={styles.detailsColumn}
          className="content-editor-details-column"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          {/* Edit Mode Fields */}
          {isEditing && (
            <>
              {/* Description */}
              <div style={styles.section} className="content-editor-section">
                <h3 style={styles.sectionTitle} className="content-editor-section-title">
                  <span style={styles.sectionTitleIcon}>📝</span>
                  Description
                </h3>
                <textarea
                  value={editedFields.description}
                  onChange={(e) => setEditedFields({ ...editedFields, description: e.target.value })}
                  style={styles.descriptionInput}
                  placeholder="Add a description..."
                  rows={4}
                />
              </div>

              {/* Subject & Grade */}
              <div style={styles.section} className="content-editor-section">
                <h3 style={styles.sectionTitle} className="content-editor-section-title">
                  <span style={styles.sectionTitleIcon}>⚙️</span>
                  Details
                </h3>
                <div style={styles.formRow} className="content-editor-form-row">
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Subject</label>
                    <select
                      value={editedFields.subject}
                      onChange={(e) => setEditedFields({ ...editedFields, subject: e.target.value })}
                      style={styles.select}
                    >
                      <option value="">Select subject</option>
                      {subjectOptions.map(s => (
                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Grade Level</label>
                    <select
                      value={editedFields.gradeLevel}
                      onChange={(e) => setEditedFields({ ...editedFields, gradeLevel: e.target.value })}
                      style={styles.select}
                    >
                      <option value="">Select grade</option>
                      {gradeLevelOptions.map(g => (
                        <option key={g} value={g}>Grade {g}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div style={styles.inlineEditActions}>
                <button
                  onClick={handleCancelEdit}
                  style={styles.secondaryButton}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  style={styles.primaryButton}
                  disabled={saving}
                >
                  {saving ? <SpinnerIcon /> : <SaveIcon />} Save Changes
                </button>
              </div>
            </>
          )}

          {/* Tab Navigation - Only show when not editing */}
          {!isEditing && (
            <>
              {(() => {
                const currentSubjectColor = subjectColors[content?.subject] || subjectColors.ENGLISH;
                const lessonContent = content?.lessonContent;
                const quizContent = content?.quizContent;
                const flashcardContent = content?.flashcardContent;
                const weeklyTemplateType = String(lessonContent?.weeklyMaterialType || '').toUpperCase();
                const hasWeeklyTemplate = WEEKLY_TEMPLATE_TYPES.has(weeklyTemplateType);
                const weeklyTemplateLabel = WEEKLY_TEMPLATE_LABELS[weeklyTemplateType] || 'Material';
                const summaryPath = lessonContent?.summary ? 'lessonContent.summary' : 'content.description';

                const tabs = [
                  { id: 'overview', label: 'Overview', icon: Eye },
                  { id: 'lesson', label: hasWeeklyTemplate ? `${weeklyTemplateLabel} Template` : 'Full Lesson', icon: BookOpen },
                  { id: 'quiz', label: 'Quiz', icon: FileQuestion, count: quizContent?.questions?.length },
                  { id: 'flashcards', label: 'Flashcards', icon: Layers, count: flashcardContent?.cards?.length },
                ];

                return (
                  <div className="space-y-6">
                    {/* Tab Navigation - Horizontally Scrollable Pills */}
                    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar">
                      {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                              flex items-center gap-2 whitespace-nowrap
                              px-4 py-2.5 rounded-full font-medium
                              text-sm transition-all duration-200
                              flex-shrink-0
                              ${isActive
                                ? 'bg-teacher-chalk text-white shadow-md'
                                : 'bg-white text-teacher-inkLight border border-teacher-ink/10 hover:border-teacher-ink/20 hover:text-teacher-ink'
                              }
                            `}
                          >
                            <Icon className={`w-4 h-4 ${isActive ? 'text-white' : ''}`} />
                            <span>{tab.label}</span>
                            {tab.count > 0 && (
                              <span className={`
                                text-xs px-2 py-0.5 rounded-full font-semibold
                                ${isActive ? 'bg-white/20 text-white' : `${currentSubjectColor.bg} ${currentSubjectColor.text}`}
                              `}>
                                {tab.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Tab Content - Mobile Optimized */}
                    <AnimatePresence mode="wait">
                      {/* OVERVIEW TAB */}
                      {activeTab === 'overview' && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-4 sm:space-y-6"
                        >
                          {/* Description Card */}
                          <div className="teacher-card p-4 sm:p-6">
                            <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-2 sm:mb-3">
                              {hasWeeklyTemplate ? `About This ${weeklyTemplateLabel}` : 'About This Lesson'}
                            </h3>
                            <p
                              className="text-teacher-inkLight leading-relaxed text-sm sm:text-base"

                            >
                              {lessonContent?.summary || content?.description || 'No description provided.'}
                            </p>
                          </div>

                          {hasWeeklyTemplate && (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4">
                                {weeklyTemplateLabel} Preview
                              </h3>
                              <WeeklyPrepMaterialContent
                                materialType={weeklyTemplateType}
                                content={lessonContent}
                                compact={false}
                                showRawFallback
                              />
                            </div>
                          )}

                          {/* Learning Objectives */}
                          {!hasWeeklyTemplate && lessonContent?.objectives && lessonContent.objectives.length > 0 && (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4 flex items-center gap-2">
                                <Target className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-chalk" />
                                Learning Objectives
                              </h3>
                              <ul className="space-y-2 sm:space-y-3">
                                {lessonContent.objectives.map((objective, i) => (
                                  <li key={i} className="flex items-start gap-2 sm:gap-3">
                                    <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-sage flex-shrink-0 mt-0.5" />
                                    <span
                                      className="text-teacher-inkLight text-sm sm:text-base"
                                    >
                                      {objective}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Standards Covered */}
                          {!hasWeeklyTemplate && lessonContent?.standardsCovered && lessonContent.standardsCovered.length > 0 && (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4 flex items-center gap-2">
                                <Target className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-terracotta" />
                                Standards Covered
                              </h3>
                              <div className="flex flex-wrap gap-2">
                                {[...lessonContent.standardsCovered]
                                  .sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0))
                                  .map((std, i) => (
                                    <div
                                      key={i}
                                      className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-default ${
                                        std.isPrimary
                                          ? 'bg-teacher-chalk/10 text-teacher-chalk border-teacher-chalk/20'
                                          : 'bg-gray-100 text-gray-600 border-gray-200'
                                      }`}
                                      title={`${std.description}\nAlignment: ${Math.round((std.alignmentStrength || 0) * 100)}%`}
                                    >
                                      <span className="font-mono">{std.notation}</span>
                                      {std.isPrimary && <span className="ml-1.5 opacity-60">Primary</span>}
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {/* Vocabulary Preview */}
                          {!hasWeeklyTemplate && lessonContent?.vocabulary && lessonContent.vocabulary.length > 0 && (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4 flex items-center gap-2">
                                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-gold" />
                                <span className="truncate">Key Vocabulary ({lessonContent.vocabulary.length})</span>
                              </h3>
                              <div className="space-y-2 sm:space-y-3">
                                {lessonContent.vocabulary.slice(0, 5).map((vocab, i) => (
                                  <div key={i} className="p-2.5 sm:p-3 rounded-lg bg-teacher-paper/50">
                                    <p
                                      className={`font-semibold text-sm sm:text-base ${currentSubjectColor.text}`}

                                    >
                                      {vocab.term}
                                    </p>
                                    <p
                                      className="text-xs sm:text-sm text-teacher-inkLight mt-1"

                                    >
                                      {vocab.definition}
                                    </p>
                                    {vocab.example && (
                                      <p className="text-[10px] sm:text-xs text-teacher-inkLight mt-1 italic">
                                        Example:{' '}
                                        <span>
                                          {vocab.example}
                                        </span>
                                      </p>
                                    )}
                                  </div>
                                ))}
                                {lessonContent.vocabulary.length > 5 && (
                                  <p className="text-xs sm:text-sm text-teacher-inkLight text-center">
                                    + {lessonContent.vocabulary.length - 5} more terms in full lesson
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Prerequisites */}
                          {!hasWeeklyTemplate && lessonContent?.prerequisites && lessonContent.prerequisites.length > 0 && (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-2 sm:mb-3">
                                Prerequisites
                              </h3>
                              <ul className="space-y-1.5 sm:space-y-2">
                                {lessonContent.prerequisites.map((prereq, i) => (
                                  <li key={i} className="text-xs sm:text-sm text-teacher-inkLight flex items-start gap-2">
                                    <span className={`${currentSubjectColor.text} flex-shrink-0`}>→</span>
                                    <span
                                      className="flex-1"
                                    >
                                      {prereq}
                                    </span>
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
                          className="space-y-3 sm:space-y-4"
                        >
                          {hasWeeklyTemplate ? (
                            <div className="teacher-card p-4 sm:p-6">
                              <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4">
                                {weeklyTemplateLabel} Template
                              </h3>
                              <WeeklyPrepMaterialContent
                                materialType={weeklyTemplateType}
                                content={lessonContent}
                                compact={false}
                                showRawFallback
                              />
                            </div>
                          ) : (
                            <>
                              <div className="teacher-card p-3 sm:p-4">
                                <div className="flex items-center justify-between gap-2">
                                  <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink">
                                    Lesson Sections
                                  </h3>
                                  <span className="text-xs sm:text-sm text-teacher-inkLight whitespace-nowrap">
                                    {lessonContent?.sections?.length || 0} sections
                                  </span>
                                </div>
                              </div>

                              <div className="space-y-2 sm:space-y-3">
                                {lessonContent?.sections?.map((section, i) => (
                                  <LessonSectionEditor
                                    key={`section-${i}-${section.title}`}
                                    section={section}
                                    index={i}
                                    totalSections={lessonContent.sections.length}
                                    subjectColor={currentSubjectColor}
                                    isExpanded={expandedLessonSection === i}
                                    onToggle={() => setExpandedLessonSection(expandedLessonSection === i ? -1 : i)}
                                    onUpdate={handleSectionUpdate}
                                    onDelete={handleSectionDelete}
                                    onMoveUp={handleSectionMoveUp}
                                    onMoveDown={handleSectionMoveDown}
                                    onRegenerate={handleSectionRegenerate}
                                    isRegenerating={regeneratingSection === i}
                                  />
                                ))}
                              </div>

                              {/* Add Section */}
                              <AddSectionButton onAdd={handleAddSection} />

                              {/* Teacher Notes */}
                              {lessonContent?.teacherNotes && (
                                <div className="teacher-card p-4 sm:p-6 bg-gradient-to-br from-teacher-plum/5 to-transparent">
                                  <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-2 sm:mb-3 flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-plum" />
                                    Teacher Notes
                                  </h3>
                                  <p
                                    className="text-xs sm:text-sm text-teacher-inkLight leading-relaxed"

                                  >
                                    {lessonContent.teacherNotes}
                                  </p>
                                </div>
                              )}

                              {/* Summary Points */}
                              {lessonContent?.summaryPoints && lessonContent.summaryPoints.length > 0 && (
                                <div className="teacher-card p-4 sm:p-6">
                                  <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink mb-3 sm:mb-4">
                                    Key Takeaways
                                  </h3>
                                  <ul className="space-y-1.5 sm:space-y-2">
                                    {lessonContent.summaryPoints.map((point, i) => (
                                      <li key={i} className="flex items-start gap-2 sm:gap-3">
                                        <CheckCircle className={`w-4 h-4 sm:w-5 sm:h-5 ${currentSubjectColor.text} flex-shrink-0 mt-0.5`} />
                                        <span
                                          className="text-teacher-inkLight text-xs sm:text-sm flex-1"
                                        >
                                          {point}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </>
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
                          className="space-y-3 sm:space-y-4"
                        >
                          <div className="teacher-card p-3 sm:p-4">
                            <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                              <div className="min-w-0 flex-1">
                                <h3
                                  className="font-display text-base sm:text-lg font-semibold text-teacher-ink truncate"

                                >
                                  {quizContent?.title || 'Assessment Quiz'}
                                </h3>
                                <p className="text-xs sm:text-sm text-teacher-inkLight">
                                  {quizContent?.estimatedTime || 15} min · {quizContent?.totalPoints || quizContent?.questions?.length || 0} pts
                                </p>
                              </div>
                              <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap ${currentSubjectColor.bg} ${currentSubjectColor.text}`}>
                                {quizContent?.questions?.length || 0} Q
                              </span>
                            </div>
                          </div>

                          {quizContent?.questions?.length > 0 ? (
                            <div className="space-y-3 sm:space-y-4">
                              {quizContent.questions.map((question, i) => (
                                <InteractiveQuizQuestion
                                  key={question.id || i}
                                  question={question}
                                  index={i}
                                  subjectColor={currentSubjectColor}
                                  onAdjustDifficulty={handleAdjustQuestionDifficulty}
                                  isAdjusting={adjustingQuestionIndex === i}
                                />
                              ))}

                              {/* Add More Questions */}
                              <button
                                type="button"
                                onClick={handleAddQuizQuestions}
                                disabled={addingQuestions}
                                className="w-full py-3 border-2 border-dashed border-teacher-ink/15 rounded-xl text-teacher-inkLight hover:border-teacher-plum hover:text-teacher-plum transition-colors flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                              >
                                {addingQuestions ? (
                                  <><RotateCcw className="w-4 h-4 animate-spin" /> Generating...</>
                                ) : (
                                  <><span className="text-lg leading-none">+</span> Add 3 More Questions</>
                                )}
                              </button>
                            </div>
                          ) : (
                            <div className="teacher-card p-6 sm:p-8 text-center">
                              <FileQuestion className="w-10 h-10 sm:w-12 sm:h-12 text-teacher-inkLight mx-auto mb-3 sm:mb-4" />
                              <p className="text-teacher-ink text-sm sm:text-base font-semibold">No quiz yet.</p>
                              <p className="text-xs sm:text-sm text-teacher-inkLight mt-1 max-w-md mx-auto">
                                Generate a quiz from this lesson without leaving the page.
                              </p>
                              <button
                                type="button"
                                onClick={() => openGenerateModal('quiz')}
                                disabled={generating}
                                className="mt-4 inline-flex items-center gap-2 rounded-full bg-teacher-plum px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-teacher-plum/90 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <SparklesIcon />
                                {generating && generateType === 'quiz' ? 'Generating Quiz...' : 'Generate Quiz'}
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* FLASHCARDS TAB */}
                      {activeTab === 'flashcards' && (
                        <motion.div
                          key="flashcards"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="space-y-3 sm:space-y-4"
                        >
                          <div className="teacher-card p-3 sm:p-4">
                            <div className="flex items-start sm:items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                              <div className="min-w-0 flex-1">
                                <h3
                                  className="font-display text-base sm:text-lg font-semibold text-teacher-ink truncate"

                                >
                                  {flashcardContent?.title || 'Flashcard Deck'}
                                </h3>
                                <p className="text-xs sm:text-sm text-teacher-inkLight">
                                  Tap any card to flip
                                </p>
                              </div>
                              <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap ${currentSubjectColor.bg} ${currentSubjectColor.text}`}>
                                {flashcardContent?.cards?.length || 0} Cards
                              </span>
                            </div>
                          </div>

                          {flashcardContent?.cards?.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                              {flashcardContent.cards.map((card, i) => (
                                <FlashcardItem
                                  key={card.id || i}
                                  card={card}
                                  index={i}
                                  subjectColor={currentSubjectColor}
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="teacher-card p-6 sm:p-8 text-center">
                              <Layers className="w-10 h-10 sm:w-12 sm:h-12 text-teacher-inkLight mx-auto mb-3 sm:mb-4" />
                              <p className="text-teacher-ink text-sm sm:text-base font-semibold">No flashcards yet.</p>
                              <p className="text-xs sm:text-sm text-teacher-inkLight mt-1 max-w-md mx-auto">
                                Generate a flashcard deck from this lesson without leaving the page.
                              </p>
                              <button
                                type="button"
                                onClick={() => openGenerateModal('flashcards')}
                                disabled={generating}
                                className="mt-4 inline-flex items-center gap-2 rounded-full bg-teacher-terracotta px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-teacher-terracotta/90 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <SparklesIcon />
                                {generating && generateType === 'flashcards' ? 'Generating Flashcards...' : 'Generate Flashcards'}
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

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
                  </div>
                );
              })()}
            </>
          )}

          {/* Source Text */}
          {content.extractedText && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                <span style={styles.sectionTitleIcon}>📄</span>
                Source Text
              </h3>
              <div style={styles.sourceText}>
                {content.extractedText.substring(0, 500)}
                {content.extractedText.length > 500 && '...'}
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Column - Actions & Info */}
        <motion.div
          style={styles.actionsColumn}
          className="content-editor-actions-column"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          {/* Export & Stats (combined card) */}
          <ExportOptionsCard
            contentType={content?.contentType}
            content={content}
            exporting={exporting}
            exportType={exportType}
            checkingDownloadAccess={checkingDownloadAccess}
            checkingDownloadType={checkingDownloadType}
            onExportPDF={handleExportPDF}
            onExportPPTX={handleExportPPTX}
            onExportDrive={handleSaveToDrive}
            isEditing={isEditing}
          />

          {/* Info Card (Hidden on mobile for cleaner view) */}
          <div style={styles.infoCard} className="desktop-quick-stats">
            <h3 style={styles.infoCardTitle}>
              <span style={styles.infoIcon}>ℹ️</span>
              Information
            </h3>
            <div style={styles.infoList}>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>
                  <CalendarIcon /> Created
                </span>
                <span style={styles.infoValue}>
                  {new Date(content.createdAt).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                  })}
                </span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>
                  <CalendarIcon /> Updated
                </span>
                <span style={styles.infoValue}>
                  {new Date(content.updatedAt).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                  })}
                </span>
              </div>
              {content.publishedAt && (
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>
                    <CheckCircleIcon /> Published
                  </span>
                  <span style={styles.infoValue}>
                    {new Date(content.publishedAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </span>
                </div>
              )}
              {content.tokensUsed > 0 && (
                <div style={styles.infoRowHighlight}>
                  <span style={styles.infoLabel}>
                    <TokenIcon /> Tokens Used
                  </span>
                  <span style={styles.infoValueBold}>
                    {content.tokensUsed.toLocaleString()}
                  </span>
                </div>
              )}
              {content.template && (
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Template</span>
                  <span style={styles.infoValue}>{content.template.name}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
        </div>

      {/* Generate Modal */}
      <AnimatePresence>
        {showGenerateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => { setShowGenerateModal(false); setGenerateType(null); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              style={styles.modal}
              className="content-editor-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <div style={{
                  ...styles.modalIconWrapper,
                  background: generateType === 'quiz' ? `linear-gradient(135deg, ${colors.plum}, ${colors.plumLight})` :
                              generateType === 'flashcards' ? `linear-gradient(135deg, ${colors.terracotta}, ${colors.terracottaLight})` :
                              `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`
                }}>
                  {generateType === 'quiz' ? <QuizIcon /> :
                   generateType === 'flashcards' ? <FlashcardIcon /> :
                   <StudyGuideIcon />}
                </div>
                <h2 style={styles.modalTitle}>
                  Generate {generateType === 'study-guide' ? 'Study Guide' : generateType?.charAt(0).toUpperCase() + generateType?.slice(1)}
                </h2>
              </div>
              <p style={styles.modalDescription}>
                AI will analyze your content and generate {generateType === 'quiz' ? 'engaging quiz questions' : generateType === 'flashcards' ? 'study flashcards' : 'a comprehensive study guide'}.
              </p>

              <div style={styles.modalActions}>
                <button
                  onClick={() => { setShowGenerateModal(false); setGenerateType(null); }}
                  style={styles.modalSecondaryButton}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleGenerate(generateType)}
                  style={styles.modalPrimaryButton}
                  disabled={generating}
                >
                  {generating ? <><SpinnerIcon /> Generating...</> : <><SparklesIcon /> Generate</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              style={styles.modal}
              className="content-editor-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={styles.modalHeader}>
                <div style={{...styles.modalIconWrapper, background: `linear-gradient(135deg, ${colors.coral}, #F87171)`}}>
                  <DeleteIcon />
                </div>
                <h2 style={{...styles.modalTitle, color: colors.coral}}>Delete Content</h2>
              </div>
              <p style={styles.modalDescription}>
                Are you sure you want to delete <strong>"{content.title}"</strong>? This action cannot be undone.
              </p>

              <div style={styles.modalActions}>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  style={styles.modalSecondaryButton}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  style={styles.modalDangerButton}
                  disabled={deleting}
                >
                  {deleting ? <><SpinnerIcon /> Deleting...</> : <><DeleteIcon /> Delete</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save as Template Modal */}
      <AnimatePresence>
        {showSaveAsTemplateModal && content && (
          <SaveAsTemplateModal
            isOpen={showSaveAsTemplateModal}
            onClose={(success) => {
              setShowSaveAsTemplateModal(false);
              if (success) {
                showSuccessNotice('Template saved successfully!', { duration: 3000 });
              }
            }}
            contentId={id}
            contentType={content.contentType}
            contentTitle={content.title}
          />
        )}
      </AnimatePresence>

      {content && (
        <ShareContentModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          content={content}
          onUpdated={handleShareUpdated}
        />
      )}

      {/* Header Export Options Modal */}
      <AnimatePresence>
        {showExportOptionsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => setShowExportOptionsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              style={styles.exportOptionsModal}
              className="content-editor-modal export-options-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowExportOptionsModal(false)}
                style={styles.exportOptionsCloseButton}
                aria-label="Close export options"
              >
                <X className="w-4 h-4" />
              </button>
              <ExportOptionsCard
                contentType={content?.contentType}
                exporting={exporting}
                exportType={exportType}
                checkingDownloadAccess={checkingDownloadAccess}
                checkingDownloadType={checkingDownloadType}
                onExportPDF={() => {
                  setShowExportOptionsModal(false);
                  handleExportPDF();
                }}
                onExportPPTX={() => {
                  setShowExportOptionsModal(false);
                  handleExportPPTX();
                }}
                onExportDrive={() => {
                  setShowExportOptionsModal(false);
                  handleSaveToDrive();
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Loading Modal for sidebar exports */}
      <ExportLoadingModal
        isOpen={exporting && showExportModal}
        exportType={exportType}
        contentTitle={content?.title}
        onContinueInBackground={() => handleExportBackground(exportType)}
      />

      <DownloadSelectionModal
        isOpen={showDownloadSelector}
        onClose={() => {
          setShowDownloadSelector(false);
        }}
        title="Choose your downloads"
        subtitle={content?.title ? `"${content.title}"` : 'Select the files you want'}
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

      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...creditModalProps}
      />

      </div>
  );
}

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1280px',
    margin: '0 auto',
    fontFamily: 'Outfit, sans-serif',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '120px 20px',
    gap: '16px',
  },
  loadingSpinner: {
    width: '48px',
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: colors.chalk,
  },
  loadingText: {
    color: colors.inkLight,
    fontSize: '15px',
    fontWeight: '500',
  },
  errorContainer: {
    textAlign: 'center',
    padding: '80px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  errorIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: `${colors.coral}20`,
    color: colors.coral,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: '700',
  },
  errorTitle: {
    color: colors.coral,
    fontSize: '20px',
    fontWeight: '600',
    fontFamily: 'Fraunces, serif',
    margin: 0,
  },
  errorText: {
    color: colors.inkLight,
    fontSize: '15px',
    margin: 0,
  },
  backLinkButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    backgroundColor: colors.chalk,
    color: 'white',
    textDecoration: 'none',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    marginTop: '8px',
    boxShadow: `0 4px 0 ${colors.chalkDark}`,
    transition: 'all 0.15s ease',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  backLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: colors.inkLight,
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
    padding: '8px 12px',
    borderRadius: '8px',
    transition: 'all 0.15s ease',
  },
  headerActions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    background: `linear-gradient(135deg, ${colors.chalk}, ${colors.chalkLight})`,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: `0 4px 0 ${colors.chalkDark}`,
    transition: 'all 0.15s ease',
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 18px',
    backgroundColor: 'white',
    color: colors.ink,
    border: `2px solid ${colors.ink}20`,
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: `0 3px 0 ${colors.inkLight}30`,
    transition: 'all 0.15s ease',
  },
  moreMenuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '10px 16px',
    background: 'transparent',
    color: colors.ink,
    border: 'none',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    textAlign: 'left',
  },
  disabledButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 18px',
    backgroundColor: '#f5f5f5',
    color: '#9ca3af',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'not-allowed',
    boxShadow: 'none',
    transition: 'all 0.15s ease',
    opacity: 0.7,
  },
  dangerButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 18px',
    backgroundColor: `${colors.coral}10`,
    color: colors.coral,
    border: `2px solid ${colors.coral}30`,
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: `0 3px 0 ${colors.coral}70`,
    transition: 'all 0.15s ease',
  },
  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '14px 20px',
    backgroundColor: `${colors.sage}15`,
    color: colors.sageDark,
    borderRadius: '12px',
    marginBottom: '20px',
    fontWeight: '600',
    border: `2px solid ${colors.sage}40`,
  },
  errorBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 20px',
    backgroundColor: `${colors.coral}15`,
    color: colors.coral,
    borderRadius: '12px',
    marginBottom: '20px',
    fontWeight: '500',
    border: `2px solid ${colors.coral}40`,
  },
  dismissButton: {
    background: 'none',
    border: 'none',
    fontSize: '22px',
    cursor: 'pointer',
    color: colors.coral,
    lineHeight: 1,
  },
  contentHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '20px',
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: `1px solid ${colors.ink}10`,
    marginBottom: '24px',
    boxShadow: `0 4px 12px ${colors.ink}08`,
    position: 'relative',
    overflow: 'hidden',
  },
  typeIconWrapper: {
    flexShrink: 0,
  },
  typeIcon: {
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  contentMeta: {
    flex: 1,
    minWidth: 0,
  },
  contentTitle: {
    fontSize: '26px',
    fontWeight: '700',
    color: colors.ink,
    margin: '0 0 14px 0',
    fontFamily: 'Fraunces, serif',
    lineHeight: 1.3,
  },
  titleInput: {
    fontSize: '24px',
    fontWeight: '700',
    color: colors.ink,
    width: '100%',
    padding: '10px 14px',
    border: `2px solid ${colors.chalk}`,
    borderRadius: '10px',
    marginBottom: '14px',
    fontFamily: 'Fraunces, serif',
    outline: 'none',
    boxShadow: `0 0 0 4px ${colors.chalk}20`,
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  typeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    border: '1.5px solid',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    border: '1.5px solid',
  },
  metaTag: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 12px',
    backgroundColor: colors.paper,
    color: colors.inkLight,
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  statusActions: {
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '6px',
  },
  publishButton: {
    padding: '12px 24px',
    background: `linear-gradient(135deg, ${colors.sage}, ${colors.sageLight})`,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: `0 4px 0 ${colors.sageDark}`,
    transition: 'all 0.15s ease',
  },
  archiveButton: {
    padding: '12px 24px',
    backgroundColor: colors.inkLight,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: `0 4px 0 ${colors.ink}`,
    transition: 'all 0.15s ease',
  },
  restoreButton: {
    padding: '12px 24px',
    background: `linear-gradient(135deg, ${colors.chalk}, ${colors.chalkLight})`,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: `0 4px 0 ${colors.chalkDark}`,
    transition: 'all 0.15s ease',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: '24px',
  },
  detailsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  actionsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  section: {
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: `1px solid ${colors.ink}10`,
    boxShadow: `0 2px 8px ${colors.ink}06`,
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '17px',
    fontWeight: '700',
    color: colors.ink,
    margin: '0 0 16px 0',
    fontFamily: 'Fraunces, serif',
  },
  sectionTitleIcon: {
    fontSize: '18px',
  },
  description: {
    color: colors.inkLight,
    lineHeight: '1.7',
    margin: 0,
    fontSize: '15px',
  },
  descriptionInput: {
    width: '100%',
    padding: '14px',
    border: `2px solid ${colors.ink}15`,
    borderRadius: '10px',
    fontSize: '15px',
    lineHeight: '1.6',
    resize: 'vertical',
    fontFamily: 'Outfit, sans-serif',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  inlineEditActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '8px',
    paddingTop: '8px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: colors.ink,
  },
  select: {
    padding: '12px 14px',
    border: `2px solid ${colors.ink}15`,
    borderRadius: '10px',
    fontSize: '14px',
    backgroundColor: 'white',
    fontFamily: 'Outfit, sans-serif',
    cursor: 'pointer',
    outline: 'none',
  },
  contentPreview: {
    backgroundColor: colors.paper,
    borderRadius: '12px',
    padding: '20px',
  },
  previewTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: colors.ink,
    margin: '0 0 16px 0',
    fontFamily: 'Fraunces, serif',
  },
  previewSection: {
    marginBottom: '20px',
  },
  objectivesHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
    color: colors.ink,
    fontWeight: '600',
  },
  objectivesIcon: {
    fontSize: '16px',
  },
  objectivesList: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  objectiveItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '10px 14px',
    backgroundColor: `${colors.sage}10`,
    borderRadius: '8px',
    marginBottom: '8px',
    fontSize: '14px',
    color: colors.ink,
    lineHeight: '1.5',
  },
  objectiveCheck: {
    color: colors.sage,
    fontWeight: '700',
    flexShrink: 0,
  },
  sectionsLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
    color: colors.ink,
    fontWeight: '600',
  },
  sectionPreview: {
    padding: '18px',
    backgroundColor: 'white',
    borderRadius: '12px',
    marginTop: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  sectionPreviewHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  sectionNumber: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: colors.chalk,
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: '700',
    flexShrink: 0,
  },
  sectionPreviewTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: colors.ink,
    margin: 0,
    flex: 1,
  },
  expandIcon: {
    fontSize: '10px',
    color: colors.inkLight,
    transition: 'transform 0.2s ease',
  },
  expandIconLarge: {
    fontSize: '12px',
    color: colors.inkLight,
    transition: 'transform 0.2s ease',
  },
  sectionDuration: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    color: colors.inkLight,
    backgroundColor: colors.paper,
    padding: '4px 10px',
    borderRadius: '6px',
    marginTop: '10px',
    marginLeft: '40px',
  },
  sectionPreviewContent: {
    fontSize: '14px',
    color: colors.inkLight,
    margin: '14px 0 0 40px',
    lineHeight: '1.6',
  },
  clickToExpand: {
    color: colors.chalk,
    fontSize: '13px',
    fontWeight: '500',
  },
  sectionFullContent: {
    marginTop: '16px',
    marginLeft: '40px',
    paddingTop: '16px',
    borderTop: `1px solid ${colors.ink}10`,
  },
  sectionContentText: {
    fontSize: '14px',
    color: colors.ink,
    lineHeight: '1.7',
    margin: 0,
    whiteSpace: 'pre-wrap',
  },
  activitiesSection: {
    marginTop: '16px',
    padding: '14px',
    backgroundColor: `${colors.sage}10`,
    borderRadius: '10px',
    borderLeft: `4px solid ${colors.sage}`,
  },
  subHeading: {
    fontSize: '13px',
    color: colors.sageDark,
    display: 'block',
    marginBottom: '10px',
    fontWeight: '600',
  },
  activityList: {
    margin: 0,
    paddingLeft: '20px',
  },
  activityItem: {
    fontSize: '13px',
    color: colors.sageDark,
    marginBottom: '6px',
    lineHeight: '1.5',
  },
  tipsSection: {
    marginTop: '14px',
    padding: '14px',
    backgroundColor: `${colors.gold}15`,
    borderRadius: '10px',
    borderLeft: `4px solid ${colors.gold}`,
  },
  tipText: {
    fontSize: '13px',
    color: colors.goldDark,
    margin: 0,
    lineHeight: '1.5',
  },
  vocabularyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '14px',
    backgroundColor: 'white',
    borderRadius: '10px',
    cursor: 'pointer',
    border: `1px solid ${colors.ink}10`,
    transition: 'all 0.2s',
  },
  vocabIcon: {
    fontSize: '16px',
  },
  vocabularyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '12px',
    marginTop: '14px',
  },
  vocabularyCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    padding: '14px',
    backgroundColor: `${colors.plum}10`,
    borderRadius: '10px',
    borderLeft: `4px solid ${colors.plum}`,
  },
  vocabularyTerm: {
    fontSize: '14px',
    fontWeight: '700',
    color: colors.plum,
  },
  vocabularyDefinition: {
    fontSize: '13px',
    color: colors.plumDark,
    lineHeight: '1.5',
  },
  assessmentList: {
    marginTop: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  assessmentQuestion: {
    display: 'flex',
    gap: '14px',
    padding: '16px',
    backgroundColor: 'white',
    borderRadius: '12px',
    border: `1px solid ${colors.ink}10`,
  },
  questionContent: {
    flex: 1,
  },
  questionText: {
    fontSize: '14px',
    color: colors.ink,
    margin: '0 0 12px 0',
    fontWeight: '500',
    lineHeight: '1.5',
  },
  optionsList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  optionItem: {
    fontSize: '13px',
    color: colors.ink,
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid transparent',
    transition: 'all 0.2s',
  },
  questionNumber: {
    backgroundColor: colors.plum,
    color: 'white',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '700',
    flexShrink: 0,
    height: 'fit-content',
  },
  // Quiz section styles
  quizSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    marginBottom: '16px',
  },
  quizSectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '17px',
    fontWeight: '700',
    color: colors.ink,
    fontFamily: 'Fraunces, serif',
  },
  quizIcon: {
    fontSize: '20px',
  },
  sectionIconBadge: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    color: 'white',
    flexShrink: 0,
  },
  quizPreview: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  quizQuestionCard: {
    backgroundColor: colors.paper,
    borderRadius: '14px',
    padding: '20px',
    border: `1px solid ${colors.ink}08`,
  },
  quizQuestionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '14px',
  },
  quizQuestionNumber: {
    background: `linear-gradient(135deg, ${colors.plum}, ${colors.plumLight})`,
    color: 'white',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '700',
  },
  questionType: {
    fontSize: '12px',
    fontWeight: '600',
    color: colors.inkLight,
    backgroundColor: 'white',
    padding: '5px 10px',
    borderRadius: '6px',
  },
  questionPoints: {
    fontSize: '13px',
    color: colors.terracotta,
    fontWeight: '700',
    marginLeft: 'auto',
    backgroundColor: `${colors.terracotta}15`,
    padding: '4px 10px',
    borderRadius: '6px',
  },
  quizQuestionText: {
    fontSize: '15px',
    fontWeight: '600',
    color: colors.ink,
    margin: '0 0 16px 0',
    lineHeight: '1.5',
  },
  quizOptionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  quizOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1.5px solid',
    fontSize: '14px',
    transition: 'all 0.2s',
  },
  quizOptionLetter: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: '700',
    flexShrink: 0,
  },
  correctBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    fontWeight: '700',
    color: colors.sage,
    backgroundColor: `${colors.sage}20`,
    padding: '4px 10px',
    borderRadius: '6px',
  },
  quizAnswerBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    backgroundColor: `${colors.sage}15`,
    borderRadius: '10px',
    border: `2px solid ${colors.sage}40`,
  },
  answerLabel: {
    fontSize: '13px',
    fontWeight: '700',
    color: colors.sageDark,
  },
  correctAnswerText: {
    fontSize: '14px',
    fontWeight: '600',
    color: colors.sage,
  },
  quizExplanation: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '14px',
    padding: '14px',
    backgroundColor: `${colors.gold}12`,
    borderRadius: '10px',
    fontSize: '13px',
    color: colors.goldDark,
    lineHeight: '1.6',
    borderLeft: `4px solid ${colors.gold}`,
  },
  explanationLabel: {
    fontWeight: '700',
    color: colors.gold,
  },
  flashcardGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  flashcardPreview: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    gap: '12px',
    alignItems: 'stretch',
    padding: '16px',
    backgroundColor: colors.paper,
    borderRadius: '12px',
    border: `1px solid ${colors.ink}08`,
  },
  flashcardFront: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '14px',
    backgroundColor: `${colors.terracotta}12`,
    borderRadius: '10px',
    color: colors.terracotta,
    fontSize: '14px',
    lineHeight: '1.5',
  },
  flashcardLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'white',
    backgroundColor: colors.terracotta,
    padding: '2px 8px',
    borderRadius: '4px',
    width: 'fit-content',
  },
  flashcardDivider: {
    display: 'flex',
    alignItems: 'center',
    color: colors.inkLight,
    fontSize: '18px',
  },
  flashcardBack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '14px',
    backgroundColor: `${colors.sage}12`,
    borderRadius: '10px',
    color: colors.sageDark,
    fontSize: '14px',
    lineHeight: '1.5',
  },
  flashcardLabelBack: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'white',
    backgroundColor: colors.sage,
    padding: '2px 8px',
    borderRadius: '4px',
    width: 'fit-content',
  },
  moreText: {
    color: colors.chalk,
    fontSize: '14px',
    fontWeight: '600',
    marginTop: '8px',
    marginBottom: 0,
    cursor: 'pointer',
    padding: '12px',
    backgroundColor: `${colors.chalk}10`,
    borderRadius: '10px',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  sourceText: {
    backgroundColor: colors.paper,
    padding: '18px',
    borderRadius: '12px',
    fontSize: '14px',
    color: colors.ink,
    lineHeight: '1.7',
    whiteSpace: 'pre-wrap',
    fontFamily: 'monospace',
  },
  // Action card styles
  actionCard: {
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: `1px solid ${colors.ink}10`,
    boxShadow: `0 2px 8px ${colors.ink}06`,
  },
  actionCardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    marginBottom: '20px',
  },
  actionCardIconWrapper: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    background: `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    flexShrink: 0,
  },
  actionCardTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: colors.ink,
    margin: 0,
    fontFamily: 'Fraunces, serif',
  },
  actionCardDescription: {
    color: colors.inkLight,
    fontSize: '13px',
    margin: '4px 0 0 0',
  },
  generateButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  generateButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px',
    backgroundColor: 'white',
    color: colors.ink,
    border: `2px solid ${colors.ink}15`,
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s ease',
  },
  generateIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    flexShrink: 0,
  },
  generateText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  generateLabel: {
    fontWeight: '600',
    color: colors.ink,
  },
  generateHint: {
    fontSize: '12px',
    color: colors.inkLight,
  },
  // Info card styles
  infoCard: {
    padding: '24px',
    backgroundColor: 'white',
    borderRadius: '16px',
    border: `1px solid ${colors.ink}10`,
    boxShadow: `0 2px 8px ${colors.ink}06`,
  },
  infoCardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: '700',
    color: colors.ink,
    margin: '0 0 18px 0',
    fontFamily: 'Fraunces, serif',
  },
  infoIcon: {
    fontSize: '16px',
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: `1px solid ${colors.ink}08`,
  },
  infoRowHighlight: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px',
    margin: '8px -14px',
    backgroundColor: `${colors.gold}12`,
    borderRadius: '10px',
  },
  infoLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: colors.inkLight,
    fontSize: '14px',
  },
  infoValue: {
    color: colors.ink,
    fontSize: '14px',
    fontWeight: '600',
  },
  infoValueBold: {
    color: colors.gold,
    fontSize: '15px',
    fontWeight: '700',
  },
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(30, 42, 58, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  exportOptionsModal: {
    position: 'relative',
    width: '92%',
    maxWidth: '520px',
    padding: 0,
    backgroundColor: 'transparent',
  },
  exportOptionsCloseButton: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '32px',
    height: '32px',
    borderRadius: '999px',
    border: `1px solid ${colors.ink}15`,
    backgroundColor: 'white',
    color: colors.inkLight,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: `0 2px 6px ${colors.ink}12`,
    transition: 'all 0.15s ease',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '28px',
    maxWidth: '420px',
    width: '90%',
    boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '16px',
  },
  modalIconWrapper: {
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    flexShrink: 0,
  },
  modalTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: colors.ink,
    margin: 0,
    fontFamily: 'Fraunces, serif',
  },
  modalDescription: {
    color: colors.inkLight,
    fontSize: '15px',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  modalSecondaryButton: {
    padding: '12px 20px',
    backgroundColor: 'white',
    color: colors.ink,
    border: `2px solid ${colors.ink}20`,
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  modalPrimaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    background: `linear-gradient(135deg, ${colors.chalk}, ${colors.chalkLight})`,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: `0 4px 0 ${colors.chalkDark}`,
    transition: 'all 0.15s ease',
  },
  modalDangerButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    background: `linear-gradient(135deg, ${colors.coral}, #F87171)`,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 4px 0 #DC2626',
    transition: 'all 0.15s ease',
  },
  infographicContainer: {
    marginTop: '14px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  infographicImage: {
    maxWidth: '100%',
    maxHeight: '500px',
    borderRadius: '14px',
    border: `2px solid ${colors.ink}10`,
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
  },
  infographicHint: {
    fontSize: '13px',
    color: colors.inkLight,
    margin: 0,
  },
};

// Add responsive styles via media query
if (typeof window !== 'undefined' && window.innerWidth < 1024) {
  styles.contentGrid.gridTemplateColumns = '1fr';
  styles.actionsColumn.order = -1;
}
