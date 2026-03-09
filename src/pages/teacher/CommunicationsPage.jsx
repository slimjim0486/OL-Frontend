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
  RefreshCw,
} from 'lucide-react';
import agentAPI from '../../services/api/agentAPI';

const TONE_OPTIONS = [
  { value: 'update', label: 'General Update' },
  { value: 'positive', label: 'Positive News' },
  { value: 'concern', label: 'Concern / Issue' },
  { value: 'event', label: 'Event Announcement' },
  { value: 'reminder', label: 'Reminder' },
];

const EMAIL_STARTERS = [
  {
    label: 'Weekly class update',
    form: {
      topic: 'Share a warm weekly update with what students learned, one classroom highlight, and one simple at-home support idea.',
      tone: 'update',
      length: 'medium',
    },
  },
  {
    label: 'Field trip reminder',
    form: {
      topic: 'Remind families about an upcoming field trip, what students should bring, timing, and any permission slip deadline.',
      tone: 'reminder',
      length: 'short',
    },
  },
  {
    label: 'Celebrate progress',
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

function getStructuredReportComments(communication) {
  const comments = communication?.parameters?.comments;
  return Array.isArray(comments) ? comments : [];
}

const PERFORMANCE_LEVELS = [
  { value: 'exceeding', label: 'Exceeding Expectations' },
  { value: 'meeting', label: 'Meeting Expectations' },
  { value: 'approaching', label: 'Approaching Expectations' },
  { value: 'below', label: 'Below Expectations' },
];

const CommunicationsPage = () => {
  const { t } = useTranslation('teacher');
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('emails');
  const [communications, setCommunications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form state for parent email
  const [emailForm, setEmailForm] = useState({
    topic: '',
    tone: 'update',
    subject: '',
    gradeLevel: '',
    length: 'medium',
  });

  // Form state for report comments
  const [reportForm, setReportForm] = useState({
    subject: '',
    gradeLevel: '',
    performanceLevel: 'meeting',
    commentCount: 5,
    includeGoals: true,
  });

  const loadCommunications = useCallback(async (preferredExpandedId = null) => {
    try {
      // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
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

  const handleGenerateEmail = async (e) => {
    e.preventDefault();
    if (!emailForm.topic.trim()) return;
    setIsGenerating(true);
    setGenerationError('');
    setSuccessMessage('');
    try {
      const created = await agentAPI.generateParentEmail(emailForm);
      setShowForm(false);
      setEmailForm({ topic: '', tone: 'update', subject: '', gradeLevel: '', length: 'medium' });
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
      setReportForm({ subject: '', gradeLevel: '', performanceLevel: 'meeting', commentCount: 5, includeGoals: true });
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
      if (expandedId === id) {
        setExpandedId(null);
      }
    } catch (err) {
      console.error('Failed to delete', err);
      setGenerationError(err?.message || t('communications.deleteError', 'Could not delete this communication.'));
    }
  };

  const applyEmailStarter = (starter) => {
    setActiveTab('emails');
    setShowForm(true);
    setGenerationError('');
    setSuccessMessage('');
    setEmailForm((prev) => ({
      ...prev,
      ...starter.form,
    }));
  };

  const applyReportStarter = (starter) => {
    setActiveTab('comments');
    setShowForm(true);
    setGenerationError('');
    setSuccessMessage('');
    setReportForm((prev) => ({
      ...prev,
      ...starter.form,
    }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {t('communications.title', 'Communications')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('communications.subtitle', 'Generate parent emails and report card comments')}
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm((prev) => !prev);
            setGenerationError('');
            setSuccessMessage('');
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t('communications.new', 'New')}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        <button
          onClick={() => {
            setActiveTab('emails');
            setShowForm(false);
            setGenerationError('');
            setSuccessMessage('');
          }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'emails' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Mail className="w-4 h-4" />
          {t('communications.parentEmails', 'Parent Emails')}
        </button>
        <button
          onClick={() => {
            setActiveTab('comments');
            setShowForm(false);
            setGenerationError('');
            setSuccessMessage('');
          }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'comments' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          {t('communications.reportComments', 'Report Comments')}
        </button>
      </div>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-gray-500">
          {activeTab === 'emails'
            ? t('communications.quickStartsEmails', 'Fast starts for parent emails')
            : t('communications.quickStartsComments', 'Fast starts for report comments')}
        </p>
        <div className="flex flex-wrap gap-2">
          {(activeTab === 'emails' ? EMAIL_STARTERS : REPORT_COMMENT_STARTERS).map((starter) => (
            <button
              key={starter.label}
              type="button"
              onClick={() =>
                activeTab === 'emails' ? applyEmailStarter(starter) : applyReportStarter(starter)
              }
              className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              {starter.label}
            </button>
          ))}
        </div>
      </div>

      {generationError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {generationError}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      {/* Generation Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
              {activeTab === 'emails' ? (
                <form onSubmit={handleGenerateEmail} className="space-y-4">
                  <h3 className="font-semibold text-gray-800">
                    {t('communications.newEmail', 'New Parent Email')}
                  </h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('communications.topic', 'Topic / What to communicate')}
                    </label>
                    <textarea
                      value={emailForm.topic}
                      onChange={(e) => setEmailForm({ ...emailForm, topic: e.target.value })}
                      placeholder={t('communications.topicPlaceholder', 'e.g., Math progress update, field trip reminder, behavior concern...')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('communications.tone', 'Tone')}
                      </label>
                      <select
                        value={emailForm.tone}
                        onChange={(e) => setEmailForm({ ...emailForm, tone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      >
                        {TONE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('communications.subject', 'Subject (optional)')}
                      </label>
                      <input
                        type="text"
                        value={emailForm.subject}
                        onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                        placeholder="e.g., Math, Science"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                    {isGenerating
                      ? t('communications.generating', 'Generating...')
                      : t('communications.generateEmail', 'Generate Email')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleGenerateComments} className="space-y-4">
                  <h3 className="font-semibold text-gray-800">
                    {t('communications.newComments', 'New Report Card Comments')}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('communications.subject', 'Subject')}
                      </label>
                      <input
                        type="text"
                        value={reportForm.subject}
                        onChange={(e) => setReportForm({ ...reportForm, subject: e.target.value })}
                        placeholder="e.g., Math, Reading"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('communications.performanceLevel', 'Performance Level')}
                      </label>
                      <select
                        value={reportForm.performanceLevel}
                        onChange={(e) => setReportForm({ ...reportForm, performanceLevel: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      >
                        {PERFORMANCE_LEVELS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {t('communications.commentCount', 'Number of Comments')}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={reportForm.commentCount}
                        onChange={(e) => setReportForm({ ...reportForm, commentCount: parseInt(e.target.value) || 5 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={reportForm.includeGoals}
                          onChange={(e) => setReportForm({ ...reportForm, includeGoals: e.target.checked })}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        {t('communications.includeGoals', 'Include improvement goals')}
                      </label>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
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

      {/* Communications List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : communications.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            {activeTab === 'emails' ? <Mail className="w-8 h-8 text-gray-400" /> : <FileText className="w-8 h-8 text-gray-400" />}
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            {activeTab === 'emails'
              ? t('communications.noEmails', 'No parent emails yet')
              : t('communications.noComments', 'No report comments yet')}
          </h3>
          <p className="text-sm text-gray-500">
            {t('communications.getStarted', 'Click "New" to generate your first one.')}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {communications.map((comm) => (
            <motion.div
              key={comm.id}
              layout
              className="bg-white rounded-xl border border-gray-200 overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(expandedId === comm.id ? null : comm.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">{comm.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(comm.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {comm.subject && ` · ${comm.subject}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                    comm.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' :
                    comm.status === 'SENT' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {comm.status}
                  </span>
                  {expandedId === comm.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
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
                    <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                      {comm.type === 'REPORT_CARD_COMMENT' && getStructuredReportComments(comm).length > 0 ? (
                        <div className="mb-4 space-y-3">
                          {getStructuredReportComments(comm).map((comment, index) => (
                            <div key={`${comm.id}-comment-${index}`} className="rounded-xl border border-gray-200 bg-gray-50/80 p-3">
                              <p className="text-sm font-medium text-gray-800 mb-2">
                                Comment {index + 1}
                              </p>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                {comment.comment}
                              </p>
                              <div className="mt-3 flex flex-col gap-2 text-xs text-gray-600 sm:flex-row sm:gap-4">
                                <span><strong>Strength:</strong> {comment.strengthArea || 'Not specified'}</span>
                                <span><strong>Growth:</strong> {comment.growthArea || 'Not specified'}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap mb-4">
                          {comm.content}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(comm.id, comm.content)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          {copiedId === comm.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedId === comm.id ? t('communications.copied', 'Copied!') : t('communications.copy', 'Copy')}
                        </button>
                        <button
                          onClick={() => handleDelete(comm.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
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
  );
};

export default CommunicationsPage;
