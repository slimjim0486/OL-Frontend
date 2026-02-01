import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import {
  FileText,
  Upload,
  Loader2,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Sparkles,
  ClipboardList,
  User,
  Clock,
  Target,
  Percent,
  Award,
  CheckCircle2,
  Flag,
  Eye,
  Download,
  RefreshCw,
  Plus,
  MoreVertical,
  Trash2,
} from 'lucide-react';

// Subject labels
const SUBJECT_LABELS = {
  MATH: 'Math',
  SCIENCE: 'Science',
  ENGLISH: 'English',
  READING: 'Reading',
  SOCIAL_STUDIES: 'Social Studies',
  HISTORY: 'History',
};

// Curriculum options
const CURRICULUM_OPTIONS = [
  { value: '', label: 'Auto-detect' },
  { value: 'AMERICAN', label: 'American (Common Core)' },
  { value: 'BRITISH', label: 'British (National Curriculum)' },
  { value: 'IB', label: 'IB (PYP)' },
  { value: 'INDIAN_CBSE', label: 'Indian (CBSE)' },
  { value: 'INDIAN_ICSE', label: 'Indian (ICSE)' },
];

// Status badges
const STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  PROCESSING: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Loader2 },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: X },
};

const SUBMISSION_STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700' },
  GRADED: { label: 'Graded', color: 'bg-green-100 text-green-700' },
  FLAGGED: { label: 'Needs Review', color: 'bg-yellow-100 text-yellow-700' },
  REVIEWED: { label: 'Reviewed', color: 'bg-blue-100 text-blue-700' },
  FINALIZED: { label: 'Finalized', color: 'bg-purple-100 text-purple-700' },
};

// ============================================================================
// RUBRIC SELECTOR
// ============================================================================
const RubricSelector = ({ rubrics, selectedId, onSelect, loading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selected = rubrics.find(r => r.id === selectedId);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-teacher-blue/20"
      >
        {loading ? (
          <span className="text-gray-400 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading rubrics...
          </span>
        ) : selected ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teacher-blue/10 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-teacher-blue" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">{selected.name}</div>
              <div className="text-sm text-gray-500">
                {selected.subject && SUBJECT_LABELS[selected.subject]} • Max {selected.maxScore} pts
              </div>
            </div>
          </div>
        ) : (
          <span className="text-gray-500">Select a rubric...</span>
        )}
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-20 w-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 max-h-64 overflow-auto"
            >
              {rubrics.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No rubrics available. Create one first.
                </div>
              ) : (
                rubrics.map((rubric) => (
                  <button
                    key={rubric.id}
                    onClick={() => { onSelect(rubric.id); setIsOpen(false); }}
                    className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 text-left ${
                      rubric.id === selectedId ? 'bg-teacher-blue/5' : ''
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      rubric.id === selectedId ? 'bg-teacher-blue/20' : 'bg-gray-100'
                    }`}>
                      <ClipboardList className={`w-5 h-5 ${
                        rubric.id === selectedId ? 'text-teacher-blue' : 'text-gray-500'
                      }`} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{rubric.name}</div>
                      <div className="text-sm text-gray-500">
                        {rubric.subject && SUBJECT_LABELS[rubric.subject]} • Max {rubric.maxScore} pts
                      </div>
                    </div>
                    {rubric.id === selectedId && (
                      <Check className="w-5 h-5 text-teacher-blue ml-auto" />
                    )}
                  </button>
                ))
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// GRADING JOB CARD
// ============================================================================
const GradingJobCard = ({ job, onClick }) => {
  const StatusIcon = STATUS_CONFIG[job.status]?.icon || Clock;
  const progress = job.totalSubmissions > 0
    ? Math.round(((job.gradedCount + job.errorCount) / job.totalSubmissions) * 100)
    : 0;

  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="w-full p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{job.name}</h3>
          <p className="text-sm text-gray-500">{job.rubric?.name}</p>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[job.status]?.color}`}>
          <StatusIcon className={`w-3 h-3 ${job.status === 'PROCESSING' ? 'animate-spin' : ''}`} />
          {STATUS_CONFIG[job.status]?.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>{job.gradedCount} of {job.totalSubmissions} graded</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              job.status === 'FAILED' ? 'bg-red-500' : 'bg-teacher-blue'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        {job.errorCount > 0 && (
          <span className="text-red-600 flex items-center gap-1">
            <Flag className="w-4 h-4" /> {job.errorCount} flagged
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {new Date(job.createdAt).toLocaleDateString()}
        </span>
      </div>
    </motion.button>
  );
};

// ============================================================================
// MAIN PAGE
// ============================================================================
export default function GradingPage() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { quota } = useTeacherAuth();
  const isTrialActive = Boolean(quota?.trial?.isActive);
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';

  // State
  const [rubrics, setRubrics] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedRubricId, setSelectedRubricId] = useState('');
  const [curriculumType, setCurriculumType] = useState('');
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [submission, setSubmission] = useState('');
  const [loadingRubrics, setLoadingRubrics] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState(null);
  const [tokenEstimate, setTokenEstimate] = useState(null);
  const [showHistory, setShowHistory] = useState(true);

  // Credit limit
  const { showCreditModal, closeCreditModal, checkCreditsAndProceed } = useTeacherCreditLimit();

  // Load rubrics
  useEffect(() => {
    const loadRubrics = async () => {
      try {
        const response = await teacherAPI.listRubrics({ limit: 100 });
        if (response.success) {
          setRubrics(response.data || []);
        }
      } catch (err) {
        console.error('Failed to load rubrics:', err);
      } finally {
        setLoadingRubrics(false);
      }
    };
    loadRubrics();
  }, []);

  // Load grading jobs
  const loadJobs = useCallback(async () => {
    try {
      setLoadingJobs(true);
      const response = await teacherAPI.listGradingJobs({ limit: 10 });
      if (response.success) {
        setJobs(response.data || []);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // Estimate tokens when rubric or submission changes
  useEffect(() => {
    if (!selectedRubricId || !submission) {
      setTokenEstimate(null);
      return;
    }

    const estimateTokens = async () => {
      try {
        const response = await teacherAPI.estimateGradingTokens({
          rubricId: selectedRubricId,
          contentLength: submission.length,
        });
        if (response.success) {
          setTokenEstimate(response.data);
        }
      } catch (err) {
        console.error('Failed to estimate tokens:', err);
      }
    };

    const debounce = setTimeout(estimateTokens, 500);
    return () => clearTimeout(debounce);
  }, [selectedRubricId, submission]);

  // Handle single grading
  const handleGrade = async () => {
    if (!selectedRubricId) {
      setError('Please select a rubric');
      return;
    }

    if (!submission.trim()) {
      setError('Please enter the student submission');
      return;
    }

    const estimatedCredits = tokenEstimate?.estimatedCredits || 5;

    const proceed = await checkCreditsAndProceed(estimatedCredits);
    if (!proceed) return;

    try {
      setGrading(true);
      setError(null);

      const response = await teacherAPI.gradeSingleSubmission({
        rubricId: selectedRubricId,
        studentSubmission: submission,
        studentIdentifier: studentIdentifier || undefined,
        curriculumType: curriculumType || undefined,
      });

      if (response.success) {
        // Navigate to the submission review page
        navigate(`/teacher/grading/submissions/${response.data.id}`);
      }
    } catch (err) {
      console.error('Grading failed:', err);
      setError(err.message || 'Grading failed. Please try again.');
    } finally {
      setGrading(false);
    }
  };

  // Navigate to job details
  const handleViewJob = (job) => {
    navigate(`/teacher/grading/jobs/${job.id}`);
  };

  return (
    <TeacherLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-teacher-gold" />
            AI Writing Grader
          </h1>
          <p className="text-gray-600 mt-1">
            Grade essays and written work using AI-powered rubric assessment
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Grading Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                  <X className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {/* Rubric Selection */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Select Rubric</h2>
                <button
                  onClick={() => navigate(buildPath('/teacher/rubrics/new'))}
                  className="text-sm text-teacher-blue hover:text-teacher-blue/80 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Create New
                </button>
              </div>

              <RubricSelector
                rubrics={rubrics}
                selectedId={selectedRubricId}
                onSelect={setSelectedRubricId}
                loading={loadingRubrics}
              />

              {rubrics.length === 0 && !loadingRubrics && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-700">
                    You need to create a rubric before grading.{' '}
                    <button
                      onClick={() => navigate(buildPath('/teacher/rubrics'))}
                      className="font-medium underline"
                    >
                      Create a rubric
                    </button>
                  </p>
                </div>
              )}
            </div>

            {/* Submission Input */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Student Submission</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Student Identifier (optional)
                  </label>
                  <input
                    type="text"
                    value={studentIdentifier}
                    onChange={(e) => setStudentIdentifier(e.target.value)}
                    placeholder="e.g., Student #1, John D."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Curriculum Style
                  </label>
                  <select
                    value={curriculumType}
                    onChange={(e) => setCurriculumType(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
                  >
                    {CURRICULUM_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Feedback style will match this curriculum
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Essay / Written Work *
                </label>
                <textarea
                  value={submission}
                  onChange={(e) => setSubmission(e.target.value)}
                  placeholder="Paste the student's essay or written work here..."
                  rows={12}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none font-mono text-sm"
                />
                <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
                  <span>{submission.length.toLocaleString()} characters</span>
                  {tokenEstimate && (
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-4 h-4" />
                      {isDownloadPricing ? 'Free to generate' : `~${tokenEstimate.estimatedCredits} credits`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Grade Button */}
            <div className="flex items-center justify-end gap-4">
              <button
                onClick={handleGrade}
                disabled={grading || !selectedRubricId || !submission.trim()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {grading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Grading...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Grade Submission
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sidebar - Recent Jobs */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <h2 className="font-semibold text-gray-900">Recent Grading Jobs</h2>
                {showHistory ? (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 border-t border-gray-100">
                      {loadingJobs ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                        </div>
                      ) : jobs.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                          <p>No grading jobs yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {jobs.map((job) => (
                            <GradingJobCard
                              key={job.id}
                              job={job}
                              onClick={() => handleViewJob(job)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-teacher-blue/5 to-teacher-gold/5 rounded-xl border border-teacher-blue/10 p-4">
              <h3 className="font-medium text-gray-900 mb-3">
                {isDownloadPricing ? 'Grading' : 'Grading Credits'}
              </h3>
              {isDownloadPricing ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className="font-medium text-gray-900">Free to generate</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Generate and preview for free. No credits required.
                  </p>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Available</span>
                      <span className="font-medium text-gray-900">
                        {isTrialActive
                          ? 'Unlimited credits'
                          : `${(quota?.credits?.remaining ?? 0).toLocaleString()} credits`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Cost per essay</span>
                      <span className="text-sm text-gray-500">~4-5 credits</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Credits are used for AI analysis. Upgrade for more.
                  </p>
                </>
              )}
            </div>

            {/* Tips */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-medium text-gray-900 mb-2">Tips for Best Results</h3>
              <ul className="text-sm text-gray-600 space-y-1.5">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Use rubrics that match the assignment type
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Select the correct curriculum for feedback style
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Review flagged submissions manually
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Credit Modal */}
        <TeacherCreditLimitModal
          isOpen={showCreditModal}
          onClose={closeCreditModal}
          quota={quota}
        />
      </div>
    </TeacherLayout>
  );
}
