import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  GraduationCap,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Maximize2,
  MessageCircle,
  Minimize2,
  Paperclip,
  Plus,
  Settings2,
  Sparkles,
  Target,
  X,
  Wand2,
  BookMarked,
  ClipboardCheck,
  Shield,
  Heart,
  HelpCircle,
  Palette,
  ListChecks,
  Send,
  Zap,
} from 'lucide-react';
import Ollie from '../../components/Avatar/Ollie';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import StandardsPanel from '../../components/teacher/brainstorm/StandardsPanel';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import { brainstormAPI } from '../../services/api/brainstormAPI';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================

const CURRICULUM_OPTIONS = [
  { value: '', label: 'Any Curriculum', short: 'Any' },
  { value: 'BRITISH', label: 'British National', short: 'UK' },
  { value: 'AMERICAN', label: 'Common Core', short: 'US' },
  { value: 'IB', label: 'IB PYP', short: 'IB' },
  { value: 'INDIAN_CBSE', label: 'CBSE', short: 'CBSE' },
  { value: 'INDIAN_ICSE', label: 'ICSE', short: 'ICSE' },
  { value: 'ARABIC', label: 'Arabic', short: 'AR' },
];

const SUBJECT_OPTIONS = [
  { value: '', label: 'Any Subject', icon: BookOpen },
  { value: 'MATH', label: 'Math', icon: Target },
  { value: 'SCIENCE', label: 'Science', icon: Lightbulb },
  { value: 'ENGLISH', label: 'English', icon: BookMarked },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies', icon: Heart },
  { value: 'HISTORY', label: 'History', icon: BookOpen },
  { value: 'ART', label: 'Art', icon: Palette },
];

const QUICK_PROMPTS = [
  {
    id: 'differentiate',
    label: 'Differentiate',
    icon: Target,
    prompt: 'Help me think about how to differentiate instruction for diverse learners.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'engage',
    label: 'Engage Students',
    icon: Sparkles,
    prompt: 'I need ideas to make my lesson more engaging and interactive.',
    color: 'from-purple-500 to-pink-600',
  },
  {
    id: 'assess',
    label: 'Assessment Ideas',
    icon: ClipboardCheck,
    prompt: 'Help me brainstorm formative assessment strategies.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'manage',
    label: 'Classroom Tips',
    icon: Shield,
    prompt: 'I want to think through classroom management strategies.',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'inquiry',
    label: 'Spark Inquiry',
    icon: HelpCircle,
    prompt: 'Help me design inquiry questions that spark student curiosity.',
    color: 'from-rose-500 to-red-600',
  },
  {
    id: 'standards',
    label: 'Find Standards',
    icon: ListChecks,
    prompt: 'What curriculum standards does this lesson address?',
    color: 'from-cyan-500 to-blue-600',
  },
];

const isImageRequest = (message) => {
  const normalized = message.toLowerCase();
  const triggers = [
    'illustration', 'picture', 'image', 'diagram', 'sketch', 'drawing', 'draw',
    'visual', 'poster', 'infographic', 'worksheet', 'coloring', 'colouring',
  ];
  return triggers.some((trigger) => normalized.includes(trigger));
};

// Download image helper - fetches and downloads cross-origin images
const downloadImage = async (url, filename) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || `illustration-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    // Fallback: open in new tab if download fails
    window.open(url, '_blank');
  }
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// Floating Idea Card Component
const IdeaCard = ({ prompt, onSelect, disabled, delay = 0 }) => {
  const Icon = prompt.icon;

  return (
    <motion.button
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 25 }}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(prompt.prompt)}
      disabled={disabled}
      className="group relative overflow-hidden rounded-2xl p-4 text-left transition-all duration-300 disabled:opacity-50"
      style={{
        background: 'rgba(255,255,255,0.7)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(30,42,58,0.08)',
      }}
    >
      {/* Gradient hover overlay */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${prompt.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
      />

      {/* Icon with gradient background */}
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${prompt.color} text-white mb-3 shadow-lg`}>
        <Icon className="w-5 h-5" />
      </div>

      <h3 className="font-semibold text-teacher-ink text-sm mb-1">{prompt.label}</h3>
      <p className="text-xs text-teacher-inkLight line-clamp-2 leading-relaxed">
        {prompt.prompt}
      </p>

      {/* Subtle arrow indicator */}
      <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight className="w-4 h-4 text-teacher-inkLight" />
      </div>
    </motion.button>
  );
};

// Empty State / Welcome Screen
const WelcomeState = ({ onSelectPrompt, disabled }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      {/* Ollie Avatar */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative mb-8"
      >
        <Ollie size="xlarge" animation="thinking" />
        {/* Floating sparkles */}
        <motion.div
          animate={{ y: [-5, 5, -5], rotate: [0, 10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute -top-1 -right-1"
        >
          <Sparkles className="w-6 h-6 text-teacher-gold" />
        </motion.div>
        <motion.div
          animate={{ y: [5, -5, 5], rotate: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -bottom-1 -left-2"
        >
          <Zap className="w-5 h-5 text-teacher-terracotta" />
        </motion.div>
      </motion.div>

      {/* Welcome Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center max-w-lg mb-10"
      >
        <h2 className="text-2xl font-display font-bold text-teacher-ink mb-3">
          What's on your mind?
        </h2>
        <p className="text-teacher-inkLight leading-relaxed">
          Brainstorm lesson ideas, differentiation strategies, assessments,
          or talk through any classroom challenge you're facing.
        </p>
      </motion.div>

      {/* Quick Prompts Grid */}
      <div className="w-full max-w-2xl">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xs uppercase tracking-wider text-teacher-inkLight text-center mb-4 font-medium"
        >
          Quick Starters
        </motion.p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_PROMPTS.map((prompt, index) => (
            <IdeaCard
              key={prompt.id}
              prompt={prompt}
              onSelect={onSelectPrompt}
              disabled={disabled}
              delay={0.5 + index * 0.08}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Message Component with better styling
const Message = ({ message, isLatest }) => {
  const isUser = message.role === 'USER';
  const imageUrls = Array.isArray(message.imageUrls) ? message.imageUrls : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-[85%] md:max-w-2xl ${isUser ? 'order-1' : 'order-1'}`}>
        {/* Avatar and Name */}
        <div className={`flex items-center gap-2 mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
          {!isUser && (
            <img
              src="/assets/images/optimized/ollie-avatar-100.webp"
              alt="Ollie"
              className="w-7 h-7 rounded-full object-cover border-2 border-teacher-chalk/20"
            />
          )}
          <span className="text-xs font-medium text-teacher-inkLight">
            {isUser ? 'You' : 'Ollie'}
          </span>
          {isUser && (
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teacher-gold to-teacher-goldLight flex items-center justify-center">
              <MessageCircle className="w-3.5 h-3.5 text-white" />
            </div>
          )}
        </div>

        {/* Message Bubble */}
        <div
          className={`rounded-2xl px-5 py-4 ${
            isUser
              ? 'bg-gradient-to-br from-teacher-ink to-teacher-inkLight text-white rounded-tr-md'
              : 'bg-white border border-teacher-ink/10 text-teacher-ink rounded-tl-md shadow-teacher-sm'
          }`}
        >
          <div className="text-sm whitespace-pre-wrap leading-relaxed">
            {message.content}
          </div>

          {/* Images */}
          {imageUrls.length > 0 && (
            <div className="mt-4 space-y-3">
              {imageUrls.map((url, index) => (
                <div key={`${url}-${index}`} className="relative group">
                  <img
                    src={url}
                    alt="Generated illustration"
                    className="w-full rounded-xl border border-teacher-ink/10"
                    loading="lazy"
                  />
                  {/* Download button overlay */}
                  <button
                    onClick={() => downloadImage(url, `illustration-${index + 1}.png`)}
                    className="absolute top-3 right-3 p-2.5 rounded-xl bg-white/90 backdrop-blur-sm border border-teacher-ink/10 text-teacher-ink shadow-teacher opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white hover:shadow-teacher-lg"
                    title="Download image"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Thinking Indicator - context-aware loader that shows what Ollie is working on
const ThinkingIndicator = ({ statusMessage }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex items-start gap-3 mb-4"
  >
    <img
      src="/assets/images/optimized/ollie-avatar-100.webp"
      alt="Ollie"
      className="w-7 h-7 rounded-full object-cover border-2 border-teacher-chalk/20"
    />
    <div className="bg-white border border-teacher-ink/10 rounded-2xl rounded-tl-md px-5 py-4 shadow-teacher-sm">
      <div className="flex items-center gap-2">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
          className="w-2 h-2 rounded-full bg-teacher-chalk"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
          className="w-2 h-2 rounded-full bg-teacher-chalk"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
          className="w-2 h-2 rounded-full bg-teacher-chalk"
        />
        <motion.span
          key={statusMessage}
          initial={{ opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-sm text-teacher-inkLight ml-2"
        >
          {statusMessage}
        </motion.span>
      </div>
    </div>
  </motion.div>
);

// Context Panel (Collapsible Sidebar)
const ContextPanel = ({
  isOpen,
  onToggle,
  curriculumType,
  gradeLevel,
  subject,
  onCurriculumChange,
  onGradeChange,
  onSubjectChange,
  lessons,
  selectedLessonId,
  onSelectLesson,
  disabled,
  onSaveDefaults,
  savingDefaults,
}) => {
  const selectedLesson = lessons.find(l => l.id === selectedLessonId);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="flex-shrink-0 border-l border-teacher-ink/10 bg-white/50 backdrop-blur-sm overflow-hidden"
        >
          <div className="w-80 h-full flex flex-col">
            {/* Panel Header */}
            <div className="p-4 border-b border-teacher-ink/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-teacher-chalk" />
                <span className="font-semibold text-teacher-ink text-sm">Context</span>
              </div>
              <button
                onClick={onToggle}
                className="p-1.5 rounded-lg hover:bg-teacher-ink/5 transition-colors"
              >
                <X className="w-4 h-4 text-teacher-inkLight" />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Curriculum */}
              <div>
                <label className="text-xs uppercase tracking-wider text-teacher-inkLight font-medium block mb-2">
                  Curriculum
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                  <select
                    value={curriculumType || ''}
                    onChange={(e) => onCurriculumChange(e.target.value || null)}
                    disabled={disabled}
                    className="w-full appearance-none pl-10 pr-10 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 disabled:opacity-50"
                  >
                    {CURRICULUM_OPTIONS.map((opt) => (
                      <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                </div>
              </div>

              {/* Grade Level */}
              <div>
                <label className="text-xs uppercase tracking-wider text-teacher-inkLight font-medium block mb-2">
                  Grade Level
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                  <input
                    type="text"
                    value={gradeLevel || ''}
                    onChange={(e) => onGradeChange(e.target.value)}
                    disabled={disabled}
                    placeholder="e.g., 3rd Grade, Year 5"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="text-xs uppercase tracking-wider text-teacher-inkLight font-medium block mb-2">
                  Subject
                </label>
                <div className="relative">
                  <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                  <select
                    value={subject || ''}
                    onChange={(e) => onSubjectChange(e.target.value || null)}
                    disabled={disabled}
                    className="w-full appearance-none pl-10 pr-10 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 disabled:opacity-50"
                  >
                    {SUBJECT_OPTIONS.map((opt) => (
                      <option key={opt.value || 'none'} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                </div>
              </div>

              {/* Attached Lesson */}
              <div>
                <label className="text-xs uppercase tracking-wider text-teacher-inkLight font-medium block mb-2">
                  Attach Lesson
                </label>
                {selectedLesson ? (
                  <div className="bg-teacher-paper rounded-xl p-3 border border-teacher-ink/10">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-teacher-ink truncate">
                          {selectedLesson.title}
                        </p>
                        <p className="text-xs text-teacher-inkLight mt-0.5">
                          {selectedLesson.subject} • {selectedLesson.gradeLevel}
                        </p>
                      </div>
                      <button
                        onClick={() => onSelectLesson(null)}
                        disabled={disabled}
                        className="p-1 rounded-lg hover:bg-teacher-ink/5 transition-colors disabled:opacity-50"
                      >
                        <X className="w-4 h-4 text-teacher-inkLight" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <select
                    value=""
                    onChange={(e) => onSelectLesson(e.target.value || null)}
                    disabled={disabled || lessons.length === 0}
                    className="w-full appearance-none px-4 py-2.5 rounded-xl border border-dashed border-teacher-ink/20 bg-transparent text-sm text-teacher-inkLight focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 disabled:opacity-50"
                  >
                    <option value="">
                      {lessons.length === 0 ? 'No lessons available' : 'Select a lesson...'}
                    </option>
                    {lessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Save Defaults Button */}
              <button
                onClick={onSaveDefaults}
                disabled={savingDefaults || disabled}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-teacher-ink/10 text-sm font-medium text-teacher-ink hover:bg-teacher-paper transition-colors disabled:opacity-50"
              >
                <Wand2 className="w-4 h-4" />
                {savingDefaults ? 'Saving...' : 'Save as Defaults'}
              </button>
            </div>

            {disabled && (
              <div className="p-4 border-t border-teacher-ink/10 bg-teacher-gold/5">
                <p className="text-xs text-teacher-inkLight text-center">
                  Context is locked for this session. Start a new session to change.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Compact Context Bar (when panel is closed)
const CompactContextBar = ({ curriculumType, gradeLevel, subject, onOpenPanel }) => {
  const curriculum = CURRICULUM_OPTIONS.find(c => c.value === curriculumType);
  const subjectOpt = SUBJECT_OPTIONS.find(s => s.value === subject);

  const hasContext = curriculumType || gradeLevel || subject;

  if (!hasContext) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 px-4 py-2 bg-teacher-chalk/5 border-b border-teacher-ink/5"
    >
      <Settings2 className="w-3.5 h-3.5 text-teacher-chalk" />
      <div className="flex items-center gap-2 flex-wrap text-xs">
        {curriculum && curriculum.value && (
          <span className="px-2 py-0.5 rounded-full bg-teacher-chalk/10 text-teacher-chalk font-medium">
            {curriculum.short}
          </span>
        )}
        {gradeLevel && (
          <span className="px-2 py-0.5 rounded-full bg-teacher-gold/10 text-teacher-gold font-medium">
            {gradeLevel}
          </span>
        )}
        {subjectOpt && subjectOpt.value && (
          <span className="px-2 py-0.5 rounded-full bg-teacher-terracotta/10 text-teacher-terracotta font-medium">
            {subjectOpt.label}
          </span>
        )}
      </div>
      <button
        onClick={onOpenPanel}
        className="ml-auto text-xs text-teacher-inkLight hover:text-teacher-ink transition-colors"
      >
        Edit
      </button>
    </motion.div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BrainstormPageRedesign = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { buildPath } = useLocalizedPath();
  const { quota, refreshQuota } = useTeacherAuth();
  const {
    showLimitModal,
    setShowLimitModal,
    modalProps,
    checkCredits,
  } = useTeacherCreditLimit();

  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [curriculumType, setCurriculumType] = useState(null);
  const [gradeLevel, setGradeLevel] = useState('');
  const [subject, setSubject] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [standardsOpen, setStandardsOpen] = useState(false);
  const [standardsSearchResults, setStandardsSearchResults] = useState([]);
  const [searchingStandards, setSearchingStandards] = useState(false);
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [contextPanelOpen, setContextPanelOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [thinkingStatusIndex, setThinkingStatusIndex] = useState(0);

  // Get the last user message for context-aware loader
  const lastUserMessage = useMemo(
    () => [...messages].reverse().find((message) => message.role === 'USER'),
    [messages]
  );

  // Generate context-aware thinking status messages
  const thinkingStatusMessages = useMemo(() => {
    const raw = lastUserMessage?.content?.trim() || '';
    const snippet = raw.length > 60 ? `${raw.slice(0, 60).trim()}…` : raw;
    const acknowledgement = snippet
      ? `Got it — brainstorming about "${snippet}"…`
      : 'Ollie is thinking…';
    return [
      acknowledgement,
      'Pulling together a few strong angles…',
      'Shaping this into classroom-ready moves…',
    ];
  }, [lastUserMessage]);

  // Rotate through thinking status messages
  useEffect(() => {
    if (!sending) {
      setThinkingStatusIndex(0);
      return undefined;
    }
    setThinkingStatusIndex(0);
    const interval = setInterval(() => {
      setThinkingStatusIndex((prev) => (prev + 1) % thinkingStatusMessages.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [sending, thinkingStatusMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const standardsFromMessages = useMemo(() => {
    const map = new Map();
    messages.forEach((message) => {
      if (!message.standardReferences) return;
      let references = [];
      if (Array.isArray(message.standardReferences)) {
        references = message.standardReferences;
      } else if (typeof message.standardReferences === 'string') {
        try {
          const parsed = JSON.parse(message.standardReferences);
          if (Array.isArray(parsed)) references = parsed;
        } catch { /* ignore */ }
      }
      references.forEach((ref) => {
        if (!map.has(ref.id)) map.set(ref.id, ref);
      });
    });
    return Array.from(map.values());
  }, [messages]);

  const loadPreferences = useCallback(async () => {
    try {
      const response = await brainstormAPI.getPreferences();
      const data = response.data || response;
      setCurriculumType(data.preferredCurriculum || null);
      setGradeLevel(data.preferredGradeRange || '');
    } catch (err) {
      console.warn('Failed to load brainstorm preferences', err);
    }
  }, []);

  const loadLessons = useCallback(async () => {
    setLoadingLessons(true);
    try {
      const response = await teacherAPI.listContent({
        contentType: 'LESSON',
        limit: 50,
        sortBy: 'updatedAt',
        sortOrder: 'desc',
      });
      const lessonsData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setLessons(lessonsData);
    } catch (err) {
      console.warn('Failed to load lessons', err);
    } finally {
      setLoadingLessons(false);
    }
  }, []);

  const loadSession = useCallback(async () => {
    if (!sessionId) {
      setSession(null);
      setMessages((prev) => (prev.length ? prev : []));
      return;
    }
    setLoadingSession(true);
    setError(null);
    try {
      const response = await brainstormAPI.getSession(sessionId);
      const payload = response.data || response;
      const sessionData = payload.data || payload;
      setSession(sessionData);
      setMessages((prev) => {
        const incoming = sessionData.messages || [];
        if (incoming.length === 0 && prev.length > 0) return prev;
        const incomingIds = new Set(incoming.map((msg) => msg.id));
        const merged = [...incoming];
        prev.forEach((msg) => {
          if (!msg?.id || !incomingIds.has(msg.id)) merged.push(msg);
        });
        return merged.sort((a, b) => {
          const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return aTime - bTime;
        });
      });
      if (sessionData.curriculumType) setCurriculumType(sessionData.curriculumType);
      if (sessionData.gradeLevel) setGradeLevel(sessionData.gradeLevel);
      if (sessionData.subject) setSubject(sessionData.subject);
      if (sessionData.lessonId) setSelectedLessonId(sessionData.lessonId);
    } catch (err) {
      setError(err.message || 'Failed to load session');
    } finally {
      setLoadingSession(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadPreferences();
    loadLessons();
  }, [loadPreferences, loadLessons]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!selectedLessonId) return;
    const lesson = lessons.find((item) => item.id === selectedLessonId);
    if (!lesson) return;
    if (!subject && lesson.subject) setSubject(lesson.subject);
    if (!gradeLevel && lesson.gradeLevel) setGradeLevel(lesson.gradeLevel);
  }, [selectedLessonId, lessons, subject, gradeLevel]);

  const handleSaveDefaults = async () => {
    setSavingDefaults(true);
    try {
      await brainstormAPI.updatePreferences({
        preferredCurriculum: curriculumType || null,
        preferredGradeRange: gradeLevel || null,
      });
    } catch (err) {
      console.warn('Failed to save defaults', err);
    } finally {
      setSavingDefaults(false);
    }
  };

  const createSessionIfNeeded = useCallback(async () => {
    if (session) return session;
    const response = await brainstormAPI.createSession({
      curriculumType: curriculumType || undefined,
      gradeLevel: gradeLevel || undefined,
      subject: subject || undefined,
      lessonId: selectedLessonId || undefined,
    });
    const payload = response.data || response;
    const sessionData = payload.data || payload;
    setSession(sessionData);
    navigate(buildPath(`/teacher/brainstorm/${sessionData.id}`), { replace: true });
    return sessionData;
  }, [session, curriculumType, gradeLevel, subject, selectedLessonId, navigate, buildPath]);

  const handleSendMessage = useCallback(async (content) => {
    const needsImage = isImageRequest(content);
    if (!checkCredits('BRAINSTORM')) return;
    if (needsImage && !checkCredits('INFOGRAPHIC_GENERATION')) return;
    setSending(true);
    setError(null);
    const tempId = `temp-${Date.now()}`;
    const tempMessage = {
      id: tempId,
      role: 'USER',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMessage]);
    setInput('');
    try {
      const activeSession = await createSessionIfNeeded();
      const response = await brainstormAPI.sendMessage(activeSession.id, content);
      const payload = response.data || response;
      const data = payload.data || payload;
      setMessages((prev) => {
        const next = [...prev];
        const tempIndex = next.findIndex((m) => m.id === tempId);
        if (tempIndex !== -1) next[tempIndex] = data.userMessage;
        else next.push(data.userMessage);
        next.push(data.assistantMessage);
        return next;
      });
      await refreshQuota();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  }, [checkCredits, createSessionIfNeeded, refreshQuota]);

  const handleSearchStandards = async (query) => {
    if (!curriculumType || !subject) return;
    setSearchingStandards(true);
    try {
      const response = await brainstormAPI.searchStandards({
        curriculumType,
        subject,
        gradeLevel: gradeLevel || undefined,
        topic: query,
      });
      const payload = response.data || response;
      setStandardsSearchResults(payload.data || payload);
    } catch (err) {
      console.warn('Failed to search standards', err);
    } finally {
      setSearchingStandards(false);
    }
  };

  const handleNewSession = () => {
    setSession(null);
    setMessages([]);
    setSelectedLessonId(null);
    setInput('');
    loadPreferences();
    navigate(buildPath('/teacher/brainstorm'));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    handleSendMessage(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Header actions for TeacherLayout
  const headerActions = (
    <div className="flex items-center gap-2">
      <Link
        to={buildPath('/teacher/brainstorm/history')}
        className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm font-medium text-teacher-ink hover:bg-teacher-paper transition-colors"
      >
        <History className="w-4 h-4" />
        History
      </Link>
      <button
        type="button"
        onClick={handleNewSession}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white text-sm font-medium shadow-teacher hover:shadow-teacher-lg transition-all"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:inline">New Session</span>
      </button>
    </div>
  );

  const hasMessages = messages.length > 0;

  return (
    <TeacherLayout
      title="Brainstorm with Ollie"
      subtitle="Your curriculum-aware teaching partner"
      headerActions={headerActions}
    >
      <div className="h-[calc(100vh-200px)] min-h-[500px] flex flex-col">
        {/* Back link and session info */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <Link
            to={buildPath('/teacher/dashboard')}
            className="inline-flex items-center gap-2 text-sm text-teacher-inkLight hover:text-teacher-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            {session && (
              <span className="text-xs text-teacher-inkLight bg-teacher-paper px-2 py-1 rounded-lg">
                Session {session.id.slice(0, 8)}
              </span>
            )}
            <button
              onClick={() => setContextPanelOpen(!contextPanelOpen)}
              className={`p-2 rounded-xl border transition-colors ${
                contextPanelOpen
                  ? 'bg-teacher-chalk text-white border-teacher-chalk'
                  : 'border-teacher-ink/10 text-teacher-inkLight hover:bg-teacher-paper'
              }`}
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex rounded-2xl overflow-hidden bg-white/60 backdrop-blur-sm border border-teacher-ink/10 shadow-teacher">
          {/* Chat Column */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Compact Context Bar */}
            {!contextPanelOpen && (
              <CompactContextBar
                curriculumType={curriculumType}
                gradeLevel={gradeLevel}
                subject={subject}
                onOpenPanel={() => setContextPanelOpen(true)}
              />
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto">
              {loadingSession && messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="flex items-center gap-3 text-teacher-inkLight">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Loading session...</span>
                  </div>
                </div>
              ) : hasMessages ? (
                <div className="p-4 md:p-6">
                  {messages.map((message, index) => (
                    <Message
                      key={message.id || `${message.role}-${index}`}
                      message={message}
                      isLatest={index === messages.length - 1}
                    />
                  ))}
                  {sending && <ThinkingIndicator statusMessage={thinkingStatusMessages[thinkingStatusIndex]} />}
                  <div ref={messagesEndRef} />
                </div>
              ) : (
                <WelcomeState
                  onSelectPrompt={handleSendMessage}
                  disabled={sending}
                />
              )}
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mx-4 mb-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"
                >
                  <span>{error}</span>
                  <button
                    onClick={() => setError(null)}
                    className="ml-auto p-1 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Area */}
            <div className="p-4 border-t border-teacher-ink/10 bg-white/80">
              <form onSubmit={handleSubmit} className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder={hasMessages ? "Continue the conversation..." : "What would you like to brainstorm?"}
                    className="w-full resize-none px-4 py-3 pr-12 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink placeholder-teacher-inkLight/60 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/30 transition-all"
                    style={{ minHeight: '48px', maxHeight: '120px' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white flex items-center justify-center shadow-teacher hover:shadow-teacher-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </form>

              {/* Quick prompts hint when empty */}
              {!hasMessages && !sending && (
                <p className="text-xs text-teacher-inkLight text-center mt-3">
                  Press Enter to send, or click a quick starter above
                </p>
              )}
            </div>
          </div>

          {/* Context Panel */}
          <ContextPanel
            isOpen={contextPanelOpen}
            onToggle={() => setContextPanelOpen(false)}
            curriculumType={curriculumType}
            gradeLevel={gradeLevel}
            subject={subject}
            onCurriculumChange={setCurriculumType}
            onGradeChange={setGradeLevel}
            onSubjectChange={setSubject}
            lessons={lessons}
            selectedLessonId={selectedLessonId}
            onSelectLesson={setSelectedLessonId}
            disabled={!!session}
            onSaveDefaults={handleSaveDefaults}
            savingDefaults={savingDefaults}
          />
        </div>
      </div>

      {/* Standards Panel */}
      <StandardsPanel
        isOpen={standardsOpen}
        onClose={() => setStandardsOpen(false)}
        standards={standardsFromMessages}
        onSearch={handleSearchStandards}
        searchResults={standardsSearchResults}
        searching={searchingStandards}
      />

      {/* Credit Limit Modal */}
      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...modalProps}
      />
    </TeacherLayout>
  );
};

export default BrainstormPageRedesign;
