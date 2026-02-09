import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  ClipboardCheck,
  Layers,
  ClipboardList,
  Target,
  MessageSquare,
  ArrowRight,
  Calendar,
  BarChart3,
  FileBarChart,
  Mail,
  Mic,
  Gamepad2,
  Bot,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Lightbulb,
  CalendarCheck,
  Rocket,
  TrendingUp,
  ChevronRight,
  Send,
  FileText,
  GraduationCap,
} from 'lucide-react';
import { agentAPI } from '../../../services/api/agentAPI';
import { teacherAPI } from '../../../services/api/teacherAPI';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

/* ─────────────────────────────────────────────
   Animation Variants
   ───────────────────────────────────────────── */

const orchestrate = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const riseUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeScale = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

const slideIn = {
  hidden: { opacity: 0, x: -12 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─────────────────────────────────────────────
   Helpers
   ───────────────────────────────────────────── */

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const SUGGESTION_CONFIG = {
  standards_gap: { icon: AlertTriangle, accent: 'teacher-coral', bg: 'bg-red-50/80', border: 'border-teacher-coral/20' },
  pacing_alert: { icon: Clock, accent: 'teacher-terracotta', bg: 'bg-orange-50/80', border: 'border-teacher-terracotta/20' },
  onboarding_nudge: { icon: Rocket, accent: 'teacher-plum', bg: 'bg-purple-50/80', border: 'border-teacher-plum/20' },
  content_idea: { icon: Lightbulb, accent: 'teacher-gold', bg: 'bg-amber-50/80', border: 'border-teacher-gold/20' },
  review_reminder: { icon: CalendarCheck, accent: 'teacher-sage', bg: 'bg-green-50/80', border: 'border-teacher-sage/20' },
  style_learned: { icon: Sparkles, accent: 'teacher-chalk', bg: 'bg-emerald-50/80', border: 'border-teacher-chalk/20' },
  style_conflict: { icon: AlertTriangle, accent: 'teacher-gold', bg: 'bg-amber-50/80', border: 'border-teacher-gold/20' },
  weekly_improvement: { icon: TrendingUp, accent: 'teacher-sage', bg: 'bg-green-50/80', border: 'border-teacher-sage/20' },
};

const PREP_STATUS_CONFIG = {
  GENERATING: { label: 'Generating...', color: 'text-teacher-gold', bg: 'bg-teacher-gold/10', icon: Loader2, animate: true },
  READY: { label: 'Ready for review', color: 'text-teacher-chalk', bg: 'bg-teacher-chalk/10', icon: CheckCircle2 },
  REVIEWING: { label: 'In review', color: 'text-teacher-plum', bg: 'bg-teacher-plum/10', icon: FileBarChart },
  APPROVED: { label: 'Approved', color: 'text-teacher-sage', bg: 'bg-teacher-sage/10', icon: CheckCircle2 },
  FAILED: { label: 'Failed', color: 'text-teacher-coral', bg: 'bg-teacher-coral/10', icon: AlertTriangle },
};

/* ─────────────────────────────────────────────
   Sub-Components
   ───────────────────────────────────────────── */

/** Conversational Chat Input — the heart of the dashboard */
const DashboardChatInput = ({ onSend }) => {
  const { t } = useTranslation('teacher');
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  const QUICK_PROMPTS = [
    { key: 'lesson', label: 'Create a lesson', icon: BookOpen, template: 'Create a lesson about ' },
    { key: 'quiz', label: 'Make a quiz', icon: ClipboardCheck, template: 'Generate a quiz on ' },
    { key: 'week', label: 'Plan my week', icon: Calendar, template: 'Help me plan this week' },
    { key: 'flashcards', label: 'Flashcards', icon: Layers, template: 'Make flashcards for ' },
    { key: 'subPlan', label: 'Sub plan', icon: ClipboardList, template: 'Create a sub plan for ' },
  ];

  const handleSubmit = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <motion.div
      variants={riseUp}
      className="relative"
    >
      <div
        className={`
          relative rounded-2xl bg-white border-2 transition-all duration-300 overflow-hidden
          shadow-teacher-sm
          ${isFocused
            ? 'border-teacher-chalk/40 shadow-teacher ring-4 ring-teacher-chalk/5'
            : 'border-teacher-ink/8 hover:border-teacher-ink/15 hover:shadow-teacher'}
        `}
      >
        {/* Input area */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </div>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={t('agent.chat.placeholder', 'Ask Ollie anything — lessons, quizzes, planning help...')}
            className="flex-1 text-sm sm:text-base text-teacher-ink placeholder:text-teacher-inkLight/50 bg-transparent outline-none font-sans"
          />
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleSubmit}
            disabled={!value.trim()}
            className={`
              flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center
              transition-all duration-200
              ${value.trim()
                ? 'bg-teacher-chalk text-white shadow-md shadow-teacher-chalk/20 hover:bg-teacher-chalkLight'
                : 'bg-teacher-ink/5 text-teacher-inkLight/40 cursor-not-allowed'}
            `}
          >
            <Send className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </motion.button>
        </div>

        {/* Quick prompt chips */}
        <div className="px-4 sm:px-5 pb-3.5 -mt-1">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {QUICK_PROMPTS.map((prompt) => {
              const Icon = prompt.icon;
              return (
                <motion.button
                  key={prompt.key}
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setValue(prompt.template);
                    inputRef.current?.focus();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-paper border border-teacher-ink/6 text-xs font-medium text-teacher-inkLight whitespace-nowrap hover:bg-teacher-gold/8 hover:text-teacher-ink hover:border-teacher-gold/20 transition-colors"
                >
                  <Icon className="w-3 h-3" />
                  {prompt.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/** Weekly Prep Status Card */
const WeeklyPrepCard = ({ prep, buildPath }) => {
  if (!prep) return null;

  const config = PREP_STATUS_CONFIG[prep.status] || PREP_STATUS_CONFIG.READY;
  const StatusIcon = config.icon;
  const progress = prep.totalMaterials > 0
    ? Math.round((prep.generatedCount / prep.totalMaterials) * 100)
    : 0;
  const weekLabel = prep.weekStart
    ? new Date(prep.weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'This week';

  return (
    <motion.div variants={riseUp}>
      <Link
        to={buildPath(`/teacher/agent/weekly-prep/${prep.id}`)}
        className="group block"
      >
        <div className="relative overflow-hidden rounded-xl bg-white border border-teacher-ink/6 p-4 hover:shadow-teacher hover:border-teacher-chalk/20 transition-all duration-300">
          {/* Header row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teacher-chalk/8 flex items-center justify-center">
                <Calendar className="w-4.5 h-4.5 text-teacher-chalk" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-teacher-ink">Weekly Prep</h4>
                <p className="text-xs text-teacher-inkLight">Week of {weekLabel}</p>
              </div>
            </div>
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg}`}>
              <StatusIcon className={`w-3.5 h-3.5 ${config.color} ${config.animate ? 'animate-spin' : ''}`} />
              <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
            </div>
          </div>

          {/* Progress bar (for GENERATING status) */}
          {prep.status === 'GENERATING' && (
            <div className="mb-2">
              <div className="flex items-center justify-between text-xs text-teacher-inkLight mb-1.5">
                <span>{prep.generatedCount} of {prep.totalMaterials} materials</span>
                <span className="font-mono text-teacher-chalk">{progress}%</span>
              </div>
              <div className="h-1.5 bg-teacher-ink/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-teacher-chalk to-teacher-sage rounded-full"
                />
              </div>
            </div>
          )}

          {/* Materials ready count for READY status */}
          {(prep.status === 'READY' || prep.status === 'REVIEWING') && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-teacher-inkLight">
                {prep.totalMaterials} materials ready
              </span>
              <span className="text-xs font-medium text-teacher-chalk group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                Review now <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          )}

          {prep.status === 'APPROVED' && (
            <p className="text-xs text-teacher-sage flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All materials approved
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

/** Suggestion Card — redesigned with personality */
const SuggestionCard = ({ suggestion, onAction }) => {
  const config = SUGGESTION_CONFIG[suggestion.type] || SUGGESTION_CONFIG.content_idea;
  const Icon = config.icon;

  return (
    <motion.button
      variants={fadeScale}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onAction?.(suggestion)}
      className={`
        text-left w-full rounded-xl ${config.bg} border ${config.border}
        p-4 backdrop-blur-sm
        hover:shadow-teacher transition-shadow duration-300
        group
      `}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-lg bg-${config.accent}/15 flex items-center justify-center flex-shrink-0 mt-0.5`}>
          <Icon className={`w-4 h-4 text-${config.accent}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-teacher-ink leading-snug">
            {suggestion.title}
          </h4>
          <p className="text-xs text-teacher-inkLight mt-1 line-clamp-2 leading-relaxed">
            {suggestion.description}
          </p>
          <span className={`inline-flex items-center gap-1 mt-2 text-xs font-medium text-${config.accent} group-hover:gap-1.5 transition-all`}>
            {suggestion.actionLabel || 'Take action'}
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </motion.button>
  );
};

/** Recent Activity Item */
const ActivityItem = ({ icon: Icon, title, subtitle, time, to, accentColor = 'teacher-chalk' }) => {
  const { buildPath } = useLocalizedPath();
  return (
    <Link
      to={buildPath(to)}
      className="group flex items-center gap-3 py-2.5 px-1 rounded-lg hover:bg-teacher-paper/60 transition-colors -mx-1"
    >
      <div className={`w-8 h-8 rounded-lg bg-${accentColor}/8 flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-4 h-4 text-${accentColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-teacher-ink truncate group-hover:text-teacher-chalk transition-colors">
          {title}
        </p>
        {subtitle && (
          <p className="text-xs text-teacher-inkLight/60 truncate">{subtitle}</p>
        )}
      </div>
      <span className="text-[11px] text-teacher-inkLight/50 flex-shrink-0 font-mono">
        {time}
      </span>
    </Link>
  );
};

/** Tool Link — compact grid item */
const ToolLink = ({ icon: Icon, label, to, accent, badge }) => {
  const { buildPath } = useLocalizedPath();
  return (
    <Link
      to={buildPath(to)}
      className="group flex items-center gap-3 p-3 rounded-xl bg-white/60 border border-teacher-ink/5 hover:bg-white hover:border-teacher-ink/10 hover:shadow-teacher-sm transition-all duration-200"
    >
      <div className={`w-8 h-8 rounded-lg bg-${accent}/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-4 h-4 text-${accent}`} />
      </div>
      <span className="text-sm font-medium text-teacher-ink flex-1 truncate">{label}</span>
      {badge && (
        <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-teacher-gold/15 text-teacher-gold leading-none">
          {badge}
        </span>
      )}
      <ChevronRight className="w-3.5 h-3.5 text-teacher-inkLight/30 group-hover:text-teacher-inkLight/60 group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
};

/** Section Header */
const SectionHeader = ({ title, action, actionTo }) => {
  const { buildPath } = useLocalizedPath();
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-xs font-semibold text-teacher-inkLight/60 uppercase tracking-[0.08em]">
        {title}
      </h3>
      {action && actionTo && (
        <Link
          to={buildPath(actionTo)}
          className="text-xs font-medium text-teacher-chalk hover:text-teacher-chalkLight flex items-center gap-1 transition-colors"
        >
          {action}
          <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Dashboard Component
   ───────────────────────────────────────────── */

const AgentDashboard = ({ teacher }) => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [suggestions, setSuggestions] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const [weeklyPreps, setWeeklyPreps] = useState([]);
  const [contentStats, setContentStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [standardsOverview, setStandardsOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const firstName = teacher?.firstName || teacher?.name?.split(' ')[0] || 'there';

  // Load all dashboard data
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const results = await Promise.allSettled([
          agentAPI.getSuggestions(),
          agentAPI.getSessions({ limit: 5 }),
          agentAPI.getWeeklyPreps({ limit: 1 }),
          teacherAPI.getContentStats(),
          teacherAPI.getRecentContent(4),
          agentAPI.getStandardsOverview(),
        ]);

        if (results[0].status === 'fulfilled') setSuggestions(results[0].value?.suggestions || []);
        if (results[1].status === 'fulfilled') setRecentSessions(results[1].value?.sessions || []);
        if (results[2].status === 'fulfilled') {
          const preps = results[2].value?.weeklyPreps || results[2].value?.preps || [];
          setWeeklyPreps(Array.isArray(preps) ? preps : [preps].filter(Boolean));
        }
        if (results[3].status === 'fulfilled' && results[3].value?.success) setContentStats(results[3].value.data);
        if (results[4].status === 'fulfilled' && results[4].value?.success) setRecentContent(results[4].value.data || []);
        if (results[5].status === 'fulfilled') setStandardsOverview(results[5].value || null);
      } catch {
        // fail silently
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleChatSend = useCallback((text) => {
    navigate(buildPath('/teacher/agent/chat'), { state: { initialMessage: text } });
  }, [navigate, buildPath]);

  const handleSuggestionAction = useCallback((suggestion) => {
    if (suggestion.actionType === 'navigate' && suggestion.actionPayload?.path) {
      navigate(buildPath(suggestion.actionPayload.path));
    } else {
      navigate(buildPath('/teacher/agent/chat'), {
        state: { initialMessage: suggestion.description },
      });
    }
  }, [navigate, buildPath]);

  // Derived data
  const latestPrep = weeklyPreps[0] || null;
  const totalContent = contentStats
    ? (contentStats.byType?.LESSON || 0) + (contentStats.byType?.QUIZ || 0) + (contentStats.byType?.FLASHCARD_DECK || 0) + (contentStats.byType?.STUDY_GUIDE || 0)
    : 0;
  const standardsCovered = standardsOverview?.avgCoverage ? Math.round(standardsOverview.avgCoverage) : null;
  const gapCount = standardsOverview?.totalGaps || 0;

  // Build contextual insight for Ollie
  const getOllieInsight = () => {
    const insights = [];
    if (latestPrep?.status === 'READY' || latestPrep?.status === 'REVIEWING') {
      insights.push(`Your weekly prep has ${latestPrep.totalMaterials} materials ready to review.`);
    }
    if (latestPrep?.status === 'GENERATING') {
      insights.push(`I'm generating your weekly materials — ${latestPrep.generatedCount} of ${latestPrep.totalMaterials} done.`);
    }
    if (gapCount > 0) {
      insights.push(`I've spotted ${gapCount} standards gap${gapCount > 1 ? 's' : ''} you might want to address.`);
    }
    if (suggestions.length > 0) {
      insights.push(`I have ${suggestions.length} suggestion${suggestions.length > 1 ? 's' : ''} for you today.`);
    }
    if (insights.length === 0) {
      return "I'm here to help whenever you need me. What shall we work on?";
    }
    return insights[0];
  };

  // Content type icon mapping
  const getContentIcon = (type) => {
    switch (type) {
      case 'LESSON': return BookOpen;
      case 'QUIZ': return ClipboardCheck;
      case 'FLASHCARD_DECK': return Layers;
      case 'STUDY_GUIDE': return FileText;
      default: return FileText;
    }
  };

  const getContentAccent = (type) => {
    switch (type) {
      case 'LESSON': return 'teacher-chalk';
      case 'QUIZ': return 'teacher-gold';
      case 'FLASHCARD_DECK': return 'teacher-sage';
      case 'STUDY_GUIDE': return 'teacher-plum';
      default: return 'teacher-inkLight';
    }
  };

  // All tools organized in logical groups
  const toolGroups = [
    {
      title: 'Create',
      tools: [
        { icon: BookOpen, label: 'Lessons', to: '/teacher/content/create', accent: 'teacher-chalk' },
        { icon: ClipboardCheck, label: 'Quizzes', to: '/teacher/quiz', accent: 'teacher-gold' },
        { icon: Layers, label: 'Flashcards', to: '/teacher/flashcards', accent: 'teacher-sage' },
        { icon: Gamepad2, label: 'Games', to: '/teacher/games', accent: 'teacher-terracotta', badge: 'New' },
      ],
    },
    {
      title: 'AI Assistant',
      tools: [
        { icon: Bot, label: 'Chat with Ollie', to: '/teacher/agent/chat', accent: 'teacher-chalk' },
        { icon: Calendar, label: 'Weekly Prep', to: '/teacher/agent/weekly-prep', accent: 'teacher-plum' },
        { icon: Sparkles, label: 'Brainstorm', to: '/teacher/brainstorm', accent: 'teacher-gold' },
        { icon: Mail, label: 'Communications', to: '/teacher/communications', accent: 'teacher-terracotta' },
      ],
    },
    {
      title: 'Specialist Tools',
      tools: [
        { icon: ClipboardList, label: 'Sub Plans', to: '/teacher/sub-plans', accent: 'teacher-sage' },
        { icon: Target, label: 'IEP Goals', to: '/teacher/iep-goals', accent: 'teacher-coral' },
        { icon: GraduationCap, label: 'AI Grader', to: '/teacher/grading', accent: 'teacher-plum', badge: 'New' },
        { icon: Mic, label: 'Audio Updates', to: '/teacher/audio-updates', accent: 'teacher-gold' },
      ],
    },
    {
      title: 'Insights',
      tools: [
        { icon: BarChart3, label: 'Standards', to: '/teacher/agent/standards', accent: 'teacher-chalk' },
        { icon: FileBarChart, label: 'Reviews', to: '/teacher/agent/reviews', accent: 'teacher-plum' },
      ],
    },
  ];

  return (
    <motion.div
      variants={orchestrate}
      initial="hidden"
      animate="visible"
      className="space-y-6 sm:space-y-8"
    >
      {/* ── Hero Greeting ── */}
      <motion.div variants={riseUp} className="relative">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teacher-chalk via-[#345F4E] to-teacher-chalkLight p-5 sm:p-7">
          {/* Decorative texture */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />

          {/* Glow orbs */}
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-teacher-gold/15 blur-3xl" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/8 blur-2xl" />
          <div className="absolute top-1/2 right-1/4 w-24 h-24 rounded-full bg-teacher-sage/10 blur-2xl" />

          <div className="relative z-10">
            {/* Ollie badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 backdrop-blur-sm border border-white/10 mb-3"
            >
              <Sparkles className="w-3.5 h-3.5 text-teacher-goldLight" />
              <span className="text-xs font-medium text-white/80 tracking-wide">Ollie</span>
            </motion.div>

            {/* Greeting */}
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
              {getGreeting()}, {firstName}
            </h1>

            {/* Contextual insight */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm sm:text-base text-white/70 mt-2 max-w-lg leading-relaxed"
            >
              {getOllieInsight()}
            </motion.p>

            {/* Metric pills row */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-2 mt-4"
            >
              {totalContent > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-sm border border-white/8">
                  <FileText className="w-3 h-3 text-white/60" />
                  <span className="text-xs font-medium text-white/80">{totalContent} items created</span>
                </div>
              )}
              {standardsCovered !== null && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-sm border border-white/8">
                  <BarChart3 className="w-3 h-3 text-white/60" />
                  <span className="text-xs font-medium text-white/80">{standardsCovered}% coverage</span>
                </div>
              )}
              {weeklyPreps.length > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 backdrop-blur-sm border border-white/8">
                  <Calendar className="w-3 h-3 text-white/60" />
                  <span className="text-xs font-medium text-white/80">{weeklyPreps.length} week{weeklyPreps.length > 1 ? 's' : ''} prepped</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ── Chat Input ── */}
      <DashboardChatInput onSend={handleChatSend} />

      {/* ── Two-Column Layout (desktop) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-8">

        {/* Left Column — Primary content (3/5) */}
        <div className="lg:col-span-3 space-y-6 sm:space-y-8">

          {/* Weekly Prep Status */}
          {latestPrep && (
            <div>
              <SectionHeader title="This Week" action="All preps" actionTo="/teacher/agent/weekly-prep" />
              <WeeklyPrepCard prep={latestPrep} buildPath={buildPath} />
            </div>
          )}

          {/* Proactive Suggestions */}
          {suggestions.length > 0 && (
            <motion.div variants={riseUp}>
              <SectionHeader title="Ollie's Suggestions" />
              <div className="grid gap-3 sm:grid-cols-2">
                {suggestions.slice(0, 4).map((sug) => (
                  <SuggestionCard key={sug.id} suggestion={sug} onAction={handleSuggestionAction} />
                ))}
              </div>
            </motion.div>
          )}

          {/* All Tools */}
          <motion.div variants={riseUp}>
            <SectionHeader title="Your Toolkit" />
            <div className="space-y-5">
              {toolGroups.map((group) => (
                <div key={group.title}>
                  <p className="text-[11px] font-semibold text-teacher-inkLight/40 uppercase tracking-widest mb-2 pl-1">
                    {group.title}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {group.tools.map((tool) => (
                      <ToolLink key={tool.to} {...tool} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column — Secondary content (2/5) */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">

          {/* Recent Conversations */}
          {recentSessions.length > 0 && (
            <motion.div variants={slideIn}>
              <SectionHeader
                title="Recent Conversations"
                action="View all"
                actionTo="/teacher/agent/chat"
              />
              <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-teacher-ink/5 p-3 space-y-0.5">
                {recentSessions.map((session) => (
                  <ActivityItem
                    key={session.id}
                    icon={MessageSquare}
                    title={session.title || 'Untitled chat'}
                    subtitle={session.lastMessagePreview}
                    time={formatRelativeTime(session.createdAt)}
                    to={`/teacher/agent/chat/${session.id}`}
                    accentColor="teacher-plum"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* Recent Content */}
          {recentContent.length > 0 && (
            <motion.div variants={slideIn}>
              <SectionHeader
                title="Recently Created"
                action="All content"
                actionTo="/teacher/content"
              />
              <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-teacher-ink/5 p-3 space-y-0.5">
                {recentContent.map((item) => {
                  const ContentIcon = getContentIcon(item.contentType || item.type);
                  const accent = getContentAccent(item.contentType || item.type);
                  return (
                    <ActivityItem
                      key={item.id}
                      icon={ContentIcon}
                      title={item.title || 'Untitled'}
                      subtitle={item.subject}
                      time={formatRelativeTime(item.createdAt || item.updatedAt)}
                      to={`/teacher/content/${item.id}`}
                      accentColor={accent}
                    />
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Quick Stats (when no sessions/content to show) */}
          {recentSessions.length === 0 && recentContent.length === 0 && !isLoading && (
            <motion.div variants={slideIn}>
              <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-teacher-ink/5 p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-teacher-chalk/8 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-teacher-chalk" />
                </div>
                <h4 className="text-sm font-semibold text-teacher-ink">Ready when you are</h4>
                <p className="text-xs text-teacher-inkLight mt-1 max-w-xs mx-auto leading-relaxed">
                  Start by typing in the chat above, or explore the tools in your toolkit. I'll learn your preferences as we work together.
                </p>
              </div>
            </motion.div>
          )}

          {/* Standards at a glance */}
          {standardsOverview && (standardsOverview.totalGaps > 0 || standardsOverview.totalSubjects > 0) && (
            <motion.div variants={slideIn}>
              <SectionHeader
                title="Standards Overview"
                action="Details"
                actionTo="/teacher/agent/standards"
              />
              <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-teacher-ink/5 p-4">
                <div className="grid grid-cols-2 gap-3">
                  {standardsOverview.totalSubjects > 0 && (
                    <div className="text-center p-3 rounded-lg bg-teacher-chalk/5">
                      <p className="text-xl font-bold text-teacher-chalk font-display">{standardsOverview.totalSubjects}</p>
                      <p className="text-[11px] text-teacher-inkLight mt-0.5">Subjects</p>
                    </div>
                  )}
                  {standardsOverview.avgCoverage > 0 && (
                    <div className="text-center p-3 rounded-lg bg-teacher-sage/5">
                      <p className="text-xl font-bold text-teacher-sage font-display">{Math.round(standardsOverview.avgCoverage)}%</p>
                      <p className="text-[11px] text-teacher-inkLight mt-0.5">Coverage</p>
                    </div>
                  )}
                  {standardsOverview.totalGaps > 0 && (
                    <div className="text-center p-3 rounded-lg bg-teacher-coral/5">
                      <p className="text-xl font-bold text-teacher-coral font-display">{standardsOverview.totalGaps}</p>
                      <p className="text-[11px] text-teacher-inkLight mt-0.5">Gaps</p>
                    </div>
                  )}
                  {standardsOverview.criticalGaps > 0 && (
                    <div className="text-center p-3 rounded-lg bg-teacher-terracotta/5">
                      <p className="text-xl font-bold text-teacher-terracotta font-display">{standardsOverview.criticalGaps}</p>
                      <p className="text-[11px] text-teacher-inkLight mt-0.5">Critical</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* ── Loading Skeleton ── */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-teacher-cream/60 backdrop-blur-sm pointer-events-none"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="w-8 h-8 text-teacher-chalk" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AgentDashboard;
