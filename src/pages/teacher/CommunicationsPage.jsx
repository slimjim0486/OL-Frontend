import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  FileText,
  Plus,
  Loader2,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Sparkles,
  User,
  GraduationCap,
  Users,
  MessageSquare,
  Send,
  X,
  AlertCircle,
  Target,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import agentAPI from '../../services/api/agentAPI';

// ============================================================================
// Constants
// ============================================================================

const GRADE_LEVELS = [
  { value: 'Pre-K', label: 'Pre-K' },
  { value: 'K', label: 'K' },
  { value: '1', label: '1st' },
  { value: '2', label: '2nd' },
  { value: '3', label: '3rd' },
  { value: '4', label: '4th' },
  { value: '5', label: '5th' },
  { value: '6', label: '6th' },
  { value: '7', label: '7th' },
  { value: '8', label: '8th' },
  { value: '9', label: '9th' },
  { value: '10', label: '10th' },
  { value: '11', label: '11th' },
  { value: '12', label: '12th' },
];

const TONE_OPTIONS = [
  { value: 'update', label: 'General Update', icon: MessageSquare },
  { value: 'positive', label: 'Positive News', icon: Sparkles },
  { value: 'concern', label: 'Concern / Issue', icon: AlertCircle },
  { value: 'event', label: 'Event Announcement', icon: Users },
  { value: 'reminder', label: 'Reminder', icon: Target },
];

const LENGTH_OPTIONS = [
  { value: 'short', label: 'Short', desc: '~150 words' },
  { value: 'medium', label: 'Medium', desc: '~300 words' },
  { value: 'long', label: 'Long', desc: '~450 words' },
];

const EMAIL_STARTERS = [
  {
    label: 'Weekly class update',
    icon: MessageSquare,
    form: {
      topic: 'Share a warm weekly update with what students learned, one classroom highlight, and one simple at-home support idea.',
      tone: 'update',
      length: 'medium',
    },
  },
  {
    label: 'Field trip reminder',
    icon: Send,
    form: {
      topic: 'Remind families about an upcoming field trip, what students should bring, timing, and any permission slip deadline.',
      tone: 'reminder',
      length: 'short',
    },
  },
  {
    label: 'Celebrate progress',
    icon: Sparkles,
    form: {
      topic: 'Celebrate strong student progress and invite families to reinforce the momentum at home.',
      tone: 'positive',
      length: 'medium',
    },
  },
];

const REPORT_COMMENT_STARTERS = [
  {
    label: 'Meeting expectations',
    form: {
      performanceLevel: 'meeting',
      commentCount: 5,
      includeGoals: true,
    },
  },
  {
    label: 'Approaching expectations',
    form: {
      performanceLevel: 'approaching',
      commentCount: 5,
      includeGoals: true,
    },
  },
  {
    label: 'Above expectations',
    form: {
      performanceLevel: 'exceeding',
      commentCount: 4,
      includeGoals: false,
    },
  },
];

const PERFORMANCE_LEVELS = [
  { value: 'exceeding', label: 'Exceeding', color: 'border-teacher-gold bg-teacher-gold/10 text-teacher-ink' },
  { value: 'meeting', label: 'Meeting', color: 'border-teacher-sage bg-teacher-sage/10 text-teacher-ink' },
  { value: 'approaching', label: 'Approaching', color: 'border-teacher-terracotta bg-teacher-terracotta/10 text-teacher-ink' },
  { value: 'below', label: 'Below', color: 'border-teacher-coral bg-teacher-coral/10 text-teacher-ink' },
];

const FOCUS_AREAS = [
  'Reading Comprehension',
  'Written Expression',
  'Math Skills',
  'Problem Solving',
  'Class Participation',
  'Homework Completion',
  'Social Skills',
  'Organization',
  'Critical Thinking',
  'Creativity',
];

const STATUS_STYLES = {
  DRAFT: 'bg-teacher-ink/5 text-teacher-inkLight border-teacher-ink/10',
  APPROVED: 'bg-teacher-sage/15 text-teacher-chalk border-teacher-sage/20',
  SENT: 'bg-teacher-gold/15 text-teacher-ink border-teacher-gold/20',
};

function getStructuredReportComments(communication) {
  const comments = communication?.parameters?.comments;
  return Array.isArray(comments) ? comments : [];
}

// ============================================================================
// Sub-components
// ============================================================================

const FormField = ({ label, required, children }) => (
  <div>
    <label className="block text-sm font-semibold text-teacher-ink mb-2">
      {label}
      {required && <span className="text-teacher-coral ml-1">*</span>}
    </label>
    {children}
  </div>
);

const GradePicker = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {GRADE_LEVELS.map((grade) => (
      <button
        key={grade.value}
        type="button"
        onClick={() => onChange(value === grade.value ? '' : grade.value)}
        className={`px-2.5 py-1.5 rounded-lg border-2 transition-all text-xs font-medium ${
          value === grade.value
            ? 'border-teacher-chalk bg-teacher-chalk/10 text-teacher-chalk'
            : 'border-teacher-ink/8 text-teacher-inkLight hover:border-teacher-ink/15 hover:bg-teacher-paper'
        }`}
      >
        {grade.label}
      </button>
    ))}
  </div>
);

// ============================================================================
// Main Component
// ============================================================================

const CommunicationsPage = () => {
  const { t } = useTranslation('teacher');
  const location = useLocation();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [activeTab, setActiveTab] = useState('emails');
  const [communications, setCommunications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form state — parent email
  const [emailForm, setEmailForm] = useState({
    topic: '',
    tone: 'update',
    subject: '',
    gradeLevel: '',
    studentGroup: '',
    additionalContext: '',
    length: 'medium',
  });

  // Form state — report comments
  const [reportForm, setReportForm] = useState({
    subject: '',
    gradeLevel: '',
    studentGroup: '',
    performanceLevel: 'meeting',
    focusAreas: [],
    commentCount: 5,
    includeGoals: true,
  });

  // ============================================================================
  // Data loading
  // ============================================================================

  const loadCommunications = useCallback(async (preferredExpandedId = null) => {
    try {
      const res = await agentAPI.getCommunications({
        type: activeTab === 'emails' ? 'PARENT_EMAIL' : 'REPORT_CARD_COMMENT',
      });
      const data = res?.data ?? res;
      const nextCommunications = data.communications || [];
      setCommunications(nextCommunications);
      if (preferredExpandedId && nextCommunications.some((comm) => comm.id === preferredExpandedId)) {
        setExpandedId(preferredExpandedId);
      }
    } catch (err) {
      console.error('Failed to load communications', err);
      setGenerationError(err?.message || t('communications.loadError', 'Could not load communications right now.'));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, t]);

  useEffect(() => {
    setIsLoading(true);
    setGenerationError('');
    loadCommunications();
  }, [loadCommunications]);

  useEffect(() => {
    const state = location.state;
    if (!state || (state.tab == null && state.expandedId == null)) return;

    if (state.tab && state.tab !== activeTab) {
      setActiveTab(state.tab);
      return;
    }

    if (state.expandedId) {
      setExpandedId(state.expandedId);
    }

    navigate(location.pathname, { replace: true, state: {} });
  }, [activeTab, location.pathname, location.state, navigate]);

  // ============================================================================
  // Handlers
  // ============================================================================

  const handleGenerateEmail = async (e) => {
    e.preventDefault();
    if (!emailForm.topic.trim()) return;
    setIsGenerating(true);
    setGenerationError('');
    setSuccessMessage('');
    try {
      const created = await agentAPI.generateParentEmail(emailForm);
      setShowForm(false);
      setEmailForm({ topic: '', tone: 'update', subject: '', gradeLevel: '', studentGroup: '', additionalContext: '', length: 'medium' });
      await loadCommunications(created?.id || null);
      setSuccessMessage(t('communications.emailReady', 'Parent email draft ready.'));
    } catch (err) {
      console.error('Failed to generate email', err);
      setGenerationError(err?.message || t('communications.generateEmailError', 'Could not generate the parent email.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateComments = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGenerationError('');
    setSuccessMessage('');
    try {
      const created = await agentAPI.generateReportComments(reportForm);
      setShowForm(false);
      setReportForm({ subject: '', gradeLevel: '', studentGroup: '', performanceLevel: 'meeting', focusAreas: [], commentCount: 5, includeGoals: true });
      await loadCommunications(created?.id || null);
      setSuccessMessage(t('communications.commentsReady', 'Report comments draft ready.'));
    } catch (err) {
      console.error('Failed to generate comments', err);
      setGenerationError(err?.message || t('communications.generateCommentsError', 'Could not generate report comments.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (id, content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('communications.confirmDelete', 'Delete this communication?'))) return;
    try {
      await agentAPI.deleteCommunication(id);
      setCommunications((prev) => prev.filter((c) => c.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      console.error('Failed to delete', err);
      setGenerationError(err?.message || t('communications.deleteError', 'Could not delete this communication.'));
    }
  };

  const toggleFocusArea = (area) => {
    setReportForm((prev) => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter((a) => a !== area)
        : [...prev.focusAreas, area],
    }));
  };

  const applyEmailStarter = (starter) => {
    setActiveTab('emails');
    setShowForm(true);
    setGenerationError('');
    setSuccessMessage('');
    setEmailForm((prev) => ({ ...prev, ...starter.form }));
  };

  const applyReportStarter = (starter) => {
    setActiveTab('comments');
    setShowForm(true);
    setGenerationError('');
    setSuccessMessage('');
    setReportForm((prev) => ({ ...prev, ...starter.form }));
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setShowForm(false);
    setGenerationError('');
    setSuccessMessage('');
  };

  const toggleForm = () => {
    setShowForm((prev) => !prev);
    setGenerationError('');
    setSuccessMessage('');
  };

  // ============================================================================
  // Loading state
  // ============================================================================

  if (isLoading) {
    return (
      <div className="bg-teacher-cream min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teacher-chalk to-teacher-sage flex items-center justify-center shadow-lg shadow-teacher-chalk/20">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-sm text-teacher-inkLight font-medium">Loading communications...</p>
        </motion.div>
      </div>
    );
  }

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <div className="bg-teacher-cream min-h-screen relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-teacher-chalk/[0.04] rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-48 w-80 h-80 bg-teacher-gold/[0.05] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-teacher-terracotta/[0.03] rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {/* Back navigation */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-5"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/dashboard'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-white/70 transition-all group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>{t('common.backToDashboard', 'Back to Dashboard')}</span>
          </button>
        </motion.div>

        {/* ================================================================ */}
        {/* Hero header                                                      */}
        {/* ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6 rounded-2xl overflow-hidden bg-gradient-to-r from-teacher-chalk via-teacher-sage to-teacher-chalk shadow-lg shadow-teacher-chalk/10"
        >
          <div className="p-5 sm:p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {t('communications.title', 'Communications')}
                </h1>
                <p className="text-sm text-white/70 mt-0.5">
                  {t('communications.subtitle', 'Generate parent emails and report card comments')}
                </p>
              </div>
            </div>

            <button
              onClick={toggleForm}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-teacher-chalk font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm
                ? t('communications.cancel', 'Cancel')
                : t('communications.new', 'New')}
            </button>
          </div>
          {/* Accent line */}
          <div className="h-0.5 bg-gradient-to-r from-teacher-terracotta via-teacher-gold via-50% via-teacher-sage to-teacher-plum opacity-40" />
        </motion.div>

        {/* ================================================================ */}
        {/* Tabs                                                             */}
        {/* ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-1 mb-6 bg-white/60 backdrop-blur-sm rounded-xl p-1 border border-teacher-ink/6"
        >
          <button
            onClick={() => switchTab('emails')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'emails'
                ? 'bg-white text-teacher-ink shadow-teacher-sm'
                : 'text-teacher-inkLight hover:text-teacher-ink hover:bg-white/50'
            }`}
          >
            <Mail className="w-4 h-4" />
            {t('communications.parentEmails', 'Parent Emails')}
          </button>
          <button
            onClick={() => switchTab('comments')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'comments'
                ? 'bg-white text-teacher-ink shadow-teacher-sm'
                : 'text-teacher-inkLight hover:text-teacher-ink hover:bg-white/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            {t('communications.reportComments', 'Report Comments')}
          </button>
        </motion.div>

        {/* ================================================================ */}
        {/* Quick starts                                                     */}
        {/* ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6 rounded-xl border border-teacher-ink/6 bg-white p-4 shadow-sm shadow-teacher-ink/5"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-teacher-inkLight">
            {activeTab === 'emails'
              ? t('communications.quickStartsEmails', 'Quick starts')
              : t('communications.quickStartsComments', 'Quick starts')}
          </p>
          <div className="flex flex-wrap gap-2">
            {(activeTab === 'emails' ? EMAIL_STARTERS : REPORT_COMMENT_STARTERS).map((starter) => {
              const StarterIcon = starter.icon || FileText;
              return (
                <button
                  key={starter.label}
                  type="button"
                  onClick={() =>
                    activeTab === 'emails' ? applyEmailStarter(starter) : applyReportStarter(starter)
                  }
                  className="group flex items-center gap-2 rounded-xl border-2 border-teacher-chalk/15 bg-teacher-chalk/5 px-3.5 py-2 text-sm font-medium text-teacher-chalk transition-all hover:border-teacher-chalk/30 hover:bg-teacher-chalk/10 hover:-translate-y-0.5"
                >
                  <StarterIcon className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                  {starter.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ================================================================ */}
        {/* Alerts                                                           */}
        {/* ================================================================ */}
        <AnimatePresence>
          {generationError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 rounded-xl border border-teacher-coral/25 bg-teacher-coral/10 px-4 py-3 text-sm text-teacher-ink flex items-center gap-3"
            >
              <AlertCircle className="w-4 h-4 text-teacher-coral flex-shrink-0" />
              {generationError}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5 rounded-xl border border-teacher-sage/25 bg-teacher-sage/10 px-4 py-3 text-sm text-teacher-ink flex items-center gap-3"
            >
              <Check className="w-4 h-4 text-teacher-sage flex-shrink-0" />
              {successMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================================================ */}
        {/* Generation Form                                                  */}
        {/* ================================================================ */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="p-5 sm:p-6 bg-white rounded-2xl border border-teacher-ink/6 shadow-sm shadow-teacher-ink/5">
                {activeTab === 'emails' ? (
                  /* ============================== */
                  /* PARENT EMAIL FORM              */
                  /* ============================== */
                  <form onSubmit={handleGenerateEmail} className="space-y-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-teacher-ink/6">
                      <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-teacher-chalk" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-teacher-ink">
                          {t('communications.newEmail', 'New Parent Email')}
                        </h3>
                        <p className="text-xs text-teacher-inkLight">Fill in details for a personalized email</p>
                      </div>
                    </div>

                    {/* Topic */}
                    <FormField label={t('communications.topic', 'Topic / What to communicate')} required>
                      <textarea
                        value={emailForm.topic}
                        onChange={(e) => setEmailForm({ ...emailForm, topic: e.target.value })}
                        placeholder={t('communications.topicPlaceholder', 'e.g., Math progress update, field trip reminder, behavior concern...')}
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-chalk focus:ring-0 transition-all bg-teacher-paper/50 resize-none"
                        required
                      />
                    </FormField>

                    {/* Student Name & Subject — side by side */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={t('communications.studentName', 'Student Name / Group')}>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-ink/25" />
                          <input
                            type="text"
                            value={emailForm.studentGroup}
                            onChange={(e) => setEmailForm({ ...emailForm, studentGroup: e.target.value })}
                            placeholder="e.g., Sarah, Class 3B"
                            className="w-full pl-10 pr-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-chalk focus:ring-0 transition-all bg-teacher-paper/50"
                          />
                        </div>
                      </FormField>
                      <FormField label={t('communications.subject', 'Academic Subject')}>
                        <div className="relative">
                          <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-ink/25" />
                          <input
                            type="text"
                            value={emailForm.subject}
                            onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                            placeholder="e.g., Math, Science, Reading"
                            className="w-full pl-10 pr-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-chalk focus:ring-0 transition-all bg-teacher-paper/50"
                          />
                        </div>
                      </FormField>
                    </div>

                    {/* Grade Level */}
                    <FormField label={t('communications.gradeLevel', 'Grade Level')}>
                      <GradePicker
                        value={emailForm.gradeLevel}
                        onChange={(val) => setEmailForm({ ...emailForm, gradeLevel: val })}
                      />
                    </FormField>

                    {/* Tone */}
                    <FormField label={t('communications.tone', 'Tone')}>
                      <div className="flex flex-wrap gap-2">
                        {TONE_OPTIONS.map((opt) => {
                          const ToneIcon = opt.icon;
                          const isActive = emailForm.tone === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setEmailForm({ ...emailForm, tone: opt.value })}
                              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                                isActive
                                  ? 'border-teacher-chalk bg-teacher-chalk/10 text-teacher-chalk'
                                  : 'border-teacher-ink/8 text-teacher-inkLight hover:border-teacher-ink/15 hover:bg-teacher-paper'
                              }`}
                            >
                              <ToneIcon className="w-3.5 h-3.5" />
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </FormField>

                    {/* Length */}
                    <FormField label={t('communications.length', 'Email Length')}>
                      <div className="flex gap-2">
                        {LENGTH_OPTIONS.map((opt) => {
                          const isActive = emailForm.length === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setEmailForm({ ...emailForm, length: opt.value })}
                              className={`flex-1 flex flex-col items-center gap-0.5 px-4 py-2.5 rounded-xl border-2 transition-all ${
                                isActive
                                  ? 'border-teacher-chalk bg-teacher-chalk/10'
                                  : 'border-teacher-ink/8 hover:border-teacher-ink/15 hover:bg-teacher-paper'
                              }`}
                            >
                              <span className={`text-sm font-medium ${isActive ? 'text-teacher-chalk' : 'text-teacher-ink'}`}>
                                {opt.label}
                              </span>
                              <span className="text-[10px] text-teacher-inkLight">{opt.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </FormField>

                    {/* Additional Context */}
                    <FormField label={t('communications.additionalContext', 'Additional Context')}>
                      <textarea
                        value={emailForm.additionalContext}
                        onChange={(e) => setEmailForm({ ...emailForm, additionalContext: e.target.value })}
                        placeholder="Any extra details to personalize the email (recent events, student achievements, specific concerns...)"
                        rows={2}
                        className="w-full px-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-chalk focus:ring-0 transition-all bg-teacher-paper/50 resize-none"
                      />
                    </FormField>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white font-semibold text-sm shadow-md shadow-teacher-chalk/15 hover:shadow-lg hover:shadow-teacher-chalk/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      {isGenerating
                        ? t('communications.generating', 'Generating...')
                        : t('communications.generateEmail', 'Generate Email')}
                    </button>
                  </form>
                ) : (
                  /* ============================== */
                  /* REPORT COMMENTS FORM           */
                  /* ============================== */
                  <form onSubmit={handleGenerateComments} className="space-y-5">
                    <div className="flex items-center gap-3 pb-4 border-b border-teacher-ink/6">
                      <div className="w-10 h-10 rounded-xl bg-teacher-gold/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-teacher-gold" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-teacher-ink">
                          {t('communications.newComments', 'New Report Card Comments')}
                        </h3>
                        <p className="text-xs text-teacher-inkLight">Generate personalized comments for your students</p>
                      </div>
                    </div>

                    {/* Student Name & Subject */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={t('communications.studentName', 'Student Name / Group')}>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-ink/25" />
                          <input
                            type="text"
                            value={reportForm.studentGroup}
                            onChange={(e) => setReportForm({ ...reportForm, studentGroup: e.target.value })}
                            placeholder="e.g., Alex, Group A"
                            className="w-full pl-10 pr-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-gold focus:ring-0 transition-all bg-teacher-paper/50"
                          />
                        </div>
                      </FormField>
                      <FormField label={t('communications.subject', 'Subject')}>
                        <div className="relative">
                          <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-ink/25" />
                          <input
                            type="text"
                            value={reportForm.subject}
                            onChange={(e) => setReportForm({ ...reportForm, subject: e.target.value })}
                            placeholder="e.g., Math, Reading"
                            className="w-full pl-10 pr-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink placeholder:text-teacher-ink/30 focus:border-teacher-gold focus:ring-0 transition-all bg-teacher-paper/50"
                          />
                        </div>
                      </FormField>
                    </div>

                    {/* Grade Level */}
                    <FormField label={t('communications.gradeLevel', 'Grade Level')}>
                      <GradePicker
                        value={reportForm.gradeLevel}
                        onChange={(val) => setReportForm({ ...reportForm, gradeLevel: val })}
                      />
                    </FormField>

                    {/* Performance Level */}
                    <FormField label={t('communications.performanceLevel', 'Performance Level')}>
                      <div className="flex flex-wrap gap-2">
                        {PERFORMANCE_LEVELS.map((level) => {
                          const isActive = reportForm.performanceLevel === level.value;
                          return (
                            <button
                              key={level.value}
                              type="button"
                              onClick={() => setReportForm({ ...reportForm, performanceLevel: level.value })}
                              className={`px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                                isActive
                                  ? level.color
                                  : 'border-teacher-ink/8 text-teacher-inkLight hover:border-teacher-ink/15 hover:bg-teacher-paper'
                              }`}
                            >
                              {level.label}
                            </button>
                          );
                        })}
                      </div>
                    </FormField>

                    {/* Focus Areas */}
                    <FormField label={t('communications.focusAreas', 'Focus Areas')}>
                      <div className="flex flex-wrap gap-1.5">
                        {FOCUS_AREAS.map((area) => {
                          const isSelected = reportForm.focusAreas.includes(area);
                          return (
                            <button
                              key={area}
                              type="button"
                              onClick={() => toggleFocusArea(area)}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                                isSelected
                                  ? 'border-teacher-gold bg-teacher-gold/10 text-teacher-ink'
                                  : 'border-teacher-ink/8 text-teacher-inkLight hover:border-teacher-ink/15 hover:bg-teacher-paper'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                              {area}
                            </button>
                          );
                        })}
                      </div>
                    </FormField>

                    {/* Comment count & Include goals */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={t('communications.commentCount', 'Number of Comments')}>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={reportForm.commentCount}
                          onChange={(e) => setReportForm({ ...reportForm, commentCount: parseInt(e.target.value) || 5 })}
                          className="w-full px-4 py-3 border-2 border-teacher-ink/10 rounded-xl text-sm text-teacher-ink focus:border-teacher-gold focus:ring-0 transition-all bg-teacher-paper/50"
                        />
                      </FormField>
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={reportForm.includeGoals}
                              onChange={(e) => setReportForm({ ...reportForm, includeGoals: e.target.checked })}
                              className="sr-only peer"
                            />
                            <div className="w-10 h-6 bg-teacher-ink/10 rounded-full peer-checked:bg-teacher-sage transition-colors" />
                            <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform peer-checked:translate-x-4" />
                          </div>
                          <span className="text-sm font-medium text-teacher-ink group-hover:text-teacher-chalk transition-colors">
                            {t('communications.includeGoals', 'Include improvement goals')}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-br from-teacher-gold to-teacher-goldLight text-white font-semibold text-sm shadow-md shadow-teacher-gold/15 hover:shadow-lg hover:shadow-teacher-gold/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
                    >
                      {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      {isGenerating
                        ? t('communications.generating', 'Generating...')
                        : t('communications.generateComments', 'Generate Comments')}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ================================================================ */}
        {/* Communications List                                              */}
        {/* ================================================================ */}
        {communications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center py-16 bg-white rounded-2xl border border-teacher-ink/6 shadow-sm shadow-teacher-ink/5"
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-20 h-20 rounded-2xl mx-auto shadow-lg shadow-teacher-chalk/10 object-cover border-2 border-teacher-gold/20"
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-teacher-chalk to-teacher-sage flex items-center justify-center shadow-lg">
                {activeTab === 'emails' ? (
                  <Mail className="w-4 h-4 text-white" />
                ) : (
                  <FileText className="w-4 h-4 text-white" />
                )}
              </div>
            </div>
            <h3 className="text-lg font-bold text-teacher-ink mb-2">
              {activeTab === 'emails'
                ? t('communications.noEmails', 'No parent emails yet')
                : t('communications.noComments', 'No report comments yet')}
            </h3>
            <p className="text-sm text-teacher-inkLight mb-6 max-w-md mx-auto leading-relaxed">
              {t('communications.getStarted', 'Click "New" above to generate your first one, or use a quick start to get going.')}
            </p>
            <button
              onClick={toggleForm}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white font-semibold text-sm shadow-md shadow-teacher-chalk/15 hover:shadow-lg hover:shadow-teacher-chalk/25 hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              {t('communications.createFirst', 'Create Your First')}
            </button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {communications.map((comm, i) => (
              <motion.div
                key={comm.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.04 }}
                layout
                className="bg-white rounded-xl border border-teacher-ink/6 overflow-hidden shadow-sm shadow-teacher-ink/5 hover:shadow-teacher-sm transition-shadow"
              >
                <button
                  onClick={() => setExpandedId(expandedId === comm.id ? null : comm.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-teacher-paper/50 transition-colors group"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      comm.type === 'PARENT_EMAIL'
                        ? 'bg-teacher-chalk/10'
                        : 'bg-teacher-gold/10'
                    }`}>
                      {comm.type === 'PARENT_EMAIL' ? (
                        <Mail className="w-4 h-4 text-teacher-chalk" />
                      ) : (
                        <FileText className="w-4 h-4 text-teacher-gold" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-teacher-ink truncate text-sm">{comm.title}</h4>
                      <p className="text-xs text-teacher-inkLight mt-0.5">
                        {new Date(comm.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        {comm.subject && ` \u00b7 ${comm.subject}`}
                        {comm.gradeLevel && ` \u00b7 Grade ${comm.gradeLevel}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase border ${
                      STATUS_STYLES[comm.status] || STATUS_STYLES.DRAFT
                    }`}>
                      {comm.status}
                    </span>
                    {expandedId === comm.id ? (
                      <ChevronUp className="w-4 h-4 text-teacher-ink/20 group-hover:text-teacher-ink/40 transition-colors" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-teacher-ink/20 group-hover:text-teacher-ink/40 transition-colors" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {expandedId === comm.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 border-t border-teacher-ink/6 pt-4">
                        {comm.type === 'REPORT_CARD_COMMENT' && getStructuredReportComments(comm).length > 0 ? (
                          <div className="mb-4 space-y-3">
                            {getStructuredReportComments(comm).map((comment, index) => (
                              <div key={`${comm.id}-comment-${index}`} className="rounded-xl border border-teacher-ink/8 bg-teacher-paper/60 p-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="w-6 h-6 rounded-full bg-teacher-gold/15 text-teacher-gold text-xs font-bold flex items-center justify-center">
                                    {index + 1}
                                  </span>
                                  <span className="text-sm font-semibold text-teacher-ink">Comment {index + 1}</span>
                                </div>
                                <p className="text-sm text-teacher-ink/80 whitespace-pre-wrap leading-relaxed">
                                  {comment.comment}
                                </p>
                                <div className="mt-3 flex flex-col gap-2 text-xs sm:flex-row sm:gap-4">
                                  <span className="flex items-center gap-1.5 text-teacher-sage">
                                    <Check className="w-3 h-3" />
                                    <strong>Strength:</strong> {comment.strengthArea || 'Not specified'}
                                  </span>
                                  <span className="flex items-center gap-1.5 text-teacher-terracotta">
                                    <Target className="w-3 h-3" />
                                    <strong>Growth:</strong> {comment.growthArea || 'Not specified'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="prose prose-sm max-w-none text-teacher-ink/80 whitespace-pre-wrap mb-4 leading-relaxed bg-teacher-paper/40 rounded-xl p-4 border border-teacher-ink/5">
                            {comm.content}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(comm.id, comm.content)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-teacher-ink/5 text-teacher-ink hover:bg-teacher-ink/10 transition-colors"
                          >
                            {copiedId === comm.id ? <Check className="w-3.5 h-3.5 text-teacher-sage" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedId === comm.id ? t('communications.copied', 'Copied!') : t('communications.copy', 'Copy')}
                          </button>
                          <button
                            onClick={() => handleDelete(comm.id)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-teacher-coral hover:bg-teacher-coral/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {t('communications.delete', 'Delete')}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunicationsPage;
