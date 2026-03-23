import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import {
  FileText,
  Loader2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  AlertTriangle,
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
  Lock,
  Search,
  Filter,
  MoreVertical,
  ArrowUpDown,
  BarChart3,
  Users,
  TrendingUp,
} from 'lucide-react';

// Status configs
const JOB_STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  PROCESSING: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Loader2 },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  PARTIALLY_COMPLETED: { label: 'Partially Completed', color: 'bg-yellow-100 text-yellow-700', icon: AlertTriangle },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: X },
};

const SUBMISSION_STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  GRADED: { label: 'Graded', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  FLAGGED: { label: 'Needs Review', color: 'bg-yellow-100 text-yellow-700', icon: AlertTriangle },
  REVIEWED: { label: 'Reviewed', color: 'bg-blue-100 text-blue-700', icon: Eye },
  FINALIZED: { label: 'Finalized', color: 'bg-purple-100 text-purple-700', icon: Lock },
};

// ============================================================================
// SUBMISSION ROW
// ============================================================================
const SubmissionRow = ({ submission, maxScore = 100, onClick }) => {
  const StatusIcon = SUBMISSION_STATUS_CONFIG[submission.status]?.icon || Clock;
  const score = typeof submission.totalScore === 'number' ? submission.totalScore : null;
  const percentage = typeof submission.percentageScore === 'number'
    ? Math.round(submission.percentageScore)
    : (score !== null && maxScore > 0 ? Math.round((score / maxScore) * 100) : null);

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="hover:bg-gray-50 cursor-pointer"
      onClick={onClick}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
            <User className="w-4 h-4 text-gray-500" />
          </div>
          <span className="font-medium text-gray-900">
            {submission.studentIdentifier || 'Anonymous'}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${SUBMISSION_STATUS_CONFIG[submission.status]?.color}`}>
          <StatusIcon className={`w-3 h-3 ${submission.status === 'PENDING' ? 'animate-spin' : ''}`} />
          {SUBMISSION_STATUS_CONFIG[submission.status]?.label}
        </span>
      </td>
      <td className="px-4 py-3">
        {submission.status !== 'PENDING' && score !== null ? (
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{score}</span>
            <span className="text-gray-500">/ {maxScore}</span>
            {percentage !== null && (
              <span className={`text-xs px-1.5 py-0.5 rounded ${
                percentage >= 80 ? 'bg-green-100 text-green-700' :
                percentage >= 60 ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {percentage}%
              </span>
            )}
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      <td className="px-4 py-3">
        {submission.confidenceScore ? (
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  submission.confidenceScore >= 0.8 ? 'bg-green-500' :
                  submission.confidenceScore >= 0.6 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${submission.confidenceScore * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-500">{Math.round(submission.confidenceScore * 100)}%</span>
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
          <ChevronRight className="w-4 h-4" />
        </button>
      </td>
    </motion.tr>
  );
};

// ============================================================================
// MAIN PAGE
// ============================================================================
export default function GradingJobPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // State
  const [job, setJob] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [polling, setPolling] = useState(false);

  // Load job details
  const loadJob = useCallback(async () => {
    try {
      if (!polling) setLoading(true);
      const response = await teacherAPI.getGradingJob(jobId);
      if (response.success) {
        setJob(response.data.job || null);
        setSubmissions(response.data.submissions || []);

        // Continue polling if still processing
        if (response.data.job?.status === 'PROCESSING' || response.data.job?.status === 'PENDING') {
          setPolling(true);
        } else {
          setPolling(false);
        }
      } else {
        setError(response.message || 'Failed to load job');
      }
    } catch (err) {
      console.error('Failed to load job:', err);
      setError(err.message || 'Failed to load job');
    } finally {
      setLoading(false);
    }
  }, [jobId, polling]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  // Polling for updates
  useEffect(() => {
    if (!polling) return;

    const interval = setInterval(loadJob, 3000);
    return () => clearInterval(interval);
  }, [polling, loadJob]);

  // Export results
  const handleExport = async () => {
    try {
      setExporting(true);
      const { blob, filename } = await teacherAPI.exportGradingResults(jobId, { format: 'csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'grading-results.csv';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      setError(err.message || 'Failed to download results');
    } finally {
      setExporting(false);
    }
  };

  // Finalize all submissions
  const handleFinalizeAll = async () => {
    try {
      setFinalizing(true);
      const response = await teacherAPI.finalizeGradingJob(jobId);
      if (response.success) {
        loadJob();
      }
    } catch (err) {
      console.error('Finalize failed:', err);
      setError(err.message || 'Failed to finalize submissions');
    } finally {
      setFinalizing(false);
    }
  };

  // Filter submissions
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = !searchQuery ||
      (sub.studentIdentifier || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: submissions.length,
    graded: submissions.filter(s => s.status !== 'PENDING').length,
    flagged: submissions.filter(s => s.status === 'FLAGGED').length,
    finalized: submissions.filter(s => s.status === 'FINALIZED').length,
    averageScore: submissions.length > 0
      ? Math.round(submissions.reduce((sum, s) => sum + (s.aiScore || 0), 0) / submissions.length)
      : 0,
  };

  const progress = job?.totalSubmissions > 0
    ? Math.round(((job?.gradedCount || 0) + (job?.errorCount || 0)) / job.totalSubmissions * 100)
    : 0;

  if (loading && !job) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 text-teacher-blue animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  if (error && !job) {
    return (
      <TeacherLayout>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Job</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => navigate(buildPath('/teacher/grading'))}
              className="inline-flex items-center gap-2 px-4 py-2 bg-teacher-blue text-white rounded-lg hover:bg-teacher-blue/90"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Grading
            </button>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  const JobStatusIcon = JOB_STATUS_CONFIG[job?.status]?.icon || Clock;

  return (
    <TeacherLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(buildPath('/teacher/grading'))}
            className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Grading
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <ClipboardList className="w-7 h-7 text-teacher-blue" />
                {job?.name || 'Grading Job'}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(job?.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {job?.totalSubmissions || 0} submissions
                </span>
              </div>
            </div>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${JOB_STATUS_CONFIG[job?.status]?.color}`}>
              <JobStatusIcon className={`w-4 h-4 ${job?.status === 'PROCESSING' ? 'animate-spin' : ''}`} />
              {JOB_STATUS_CONFIG[job?.status]?.label}
            </span>
          </div>
        </div>

        {/* Error notification */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError(null)}>
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar for processing jobs */}
        {(job?.status === 'PROCESSING' || job?.status === 'PENDING') && (
          <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-gray-900">Grading Progress</span>
              <span className="text-sm text-gray-500">{progress}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-teacher-blue rounded-full"
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
              <span>{job?.gradedCount || 0} of {job?.totalSubmissions || 0} graded</span>
              {job?.errorCount > 0 && (
                <span className="text-red-600">{job.errorCount} errors</span>
              )}
            </div>
          </div>
        )}

        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-sm text-gray-500">Total</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats.graded}</div>
                <div className="text-sm text-gray-500">Graded</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Flag className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats.flagged}</div>
                <div className="text-sm text-gray-500">Flagged</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stats.averageScore}</div>
                <div className="text-sm text-gray-500">Avg Score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students..."
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue w-64"
              />
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="GRADED">Graded</option>
              <option value="FLAGGED">Needs Review</option>
              <option value="FINALIZED">Finalized</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFinalizeAll}
              disabled={finalizing || stats.graded === 0 || stats.finalized === stats.total}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              {finalizing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              Finalize All
            </button>

            <button
              onClick={handleExport}
              disabled={exporting || stats.graded === 0}
              className="inline-flex items-center gap-2 px-4 py-2 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Download CSV
            </button>
          </div>
        </div>

        {/* Submissions table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Student</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Score</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Confidence</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-700"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                    {searchQuery || statusFilter !== 'ALL' ? (
                      <>No submissions match your filters</>
                    ) : (
                      <>No submissions in this job</>
                    )}
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => (
                  <SubmissionRow
                    key={sub.id}
                    submission={sub}
                    maxScore={job?.rubric?.maxScore || 100}
                    onClick={() => navigate(`/teacher/grading/submissions/${sub.id}`)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Rubric info */}
        {job?.rubric && (
          <div className="mt-6 bg-gray-50 rounded-xl p-4">
            <h3 className="font-medium text-gray-700 mb-2">Rubric Used</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-gray-500" />
              </div>
              <div>
                <div className="font-medium text-gray-900">{job.rubric.name}</div>
                <div className="text-sm text-gray-500">
                  Max Score: {job.rubric.maxScore} • {job.rubric.criteria?.length || 0} criteria
                </div>
              </div>
              <button
                onClick={() => navigate(`/teacher/rubrics/${job.rubric.id}`)}
                className="ml-auto text-sm text-teacher-blue hover:underline"
              >
                View Rubric
              </button>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
