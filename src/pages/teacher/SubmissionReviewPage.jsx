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
  ChevronDown,
  ChevronRight,
  ChevronLeft,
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
  Save,
  Lock,
  Unlock,
  Edit3,
  MessageSquare,
  TrendingUp,
  Lightbulb,
  ThumbsUp,
  Star,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

// Status config
const STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  GRADED: { label: 'Graded', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  FLAGGED: { label: 'Needs Review', color: 'bg-yellow-100 text-yellow-700', icon: AlertTriangle },
  REVIEWED: { label: 'Reviewed', color: 'bg-blue-100 text-blue-700', icon: Eye },
  FINALIZED: { label: 'Finalized', color: 'bg-purple-100 text-purple-700', icon: Lock },
};

// Confidence level config
const getConfidenceConfig = (score) => {
  if (score >= 0.8) return { label: 'High', color: 'text-green-600', bg: 'bg-green-500', desc: 'AI is confident in this grading' };
  if (score >= 0.6) return { label: 'Medium', color: 'text-yellow-600', bg: 'bg-yellow-500', desc: 'Some uncertainty in grading' };
  return { label: 'Low', color: 'text-red-600', bg: 'bg-red-500', desc: 'Manual review recommended' };
};

// ============================================================================
// CONFIDENCE INDICATOR
// ============================================================================
const ConfidenceIndicator = ({ score, showDetails = false }) => {
  const config = getConfidenceConfig(score);
  const percentage = Math.round(score * 100);

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className={`text-sm font-medium ${config.color}`}>
            {config.label} Confidence
          </span>
          <span className="text-sm text-gray-500">{percentage}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`h-full ${config.bg}`}
          />
        </div>
        {showDetails && (
          <p className="text-xs text-gray-500 mt-1">{config.desc}</p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SCORE BREAKDOWN CARD
// ============================================================================
const ScoreBreakdownCard = ({ criterion, score, isEditing, onEdit, onSave, onCancel }) => {
  const [editedScore, setEditedScore] = useState(score.score);
  const [editedFeedback, setEditedFeedback] = useState(score.feedback || '');

  const maxScore = criterion.levels?.reduce((max, l) => Math.max(max, l.score), 0) || 100;
  const percentage = (score.score / maxScore) * 100;

  const handleSave = () => {
    onSave({
      score: editedScore,
      feedback: editedFeedback,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-xl border ${isEditing ? 'border-teacher-blue ring-2 ring-teacher-blue/20' : 'border-gray-200'} overflow-hidden`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900">{criterion.name}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{criterion.description}</p>
            <span className="inline-block mt-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
              Weight: {criterion.weight}%
            </span>
          </div>

          {!isEditing ? (
            <button
              onClick={onEdit}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Edit score"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={onCancel}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                onClick={handleSave}
                className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Score display or edit */}
      <div className="p-4">
        {!isEditing ? (
          <>
            {/* Score bar */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-2xl font-bold text-gray-900">{score.score}</span>
                  <span className="text-sm text-gray-500">/ {maxScore}</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      percentage >= 80 ? 'bg-green-500' :
                      percentage >= 60 ? 'bg-yellow-500' :
                      percentage >= 40 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                  />
                </div>
              </div>

              {/* Mini confidence */}
              {score.confidence && (
                <div className={`text-xs px-2 py-1 rounded-full ${
                  score.confidence >= 0.8 ? 'bg-green-100 text-green-700' :
                  score.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {Math.round(score.confidence * 100)}% conf
                </div>
              )}
            </div>

            {/* Feedback */}
            {score.feedback && (
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <MessageSquare className="w-4 h-4" />
                  Feedback
                </div>
                <p className="text-sm text-gray-600">{score.feedback}</p>
              </div>
            )}
          </>
        ) : (
          // Editing mode
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Score (0 - {maxScore})
              </label>
              <input
                type="number"
                min={0}
                max={maxScore}
                value={editedScore}
                onChange={(e) => setEditedScore(Math.min(maxScore, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feedback
              </label>
              <textarea
                value={editedFeedback}
                onChange={(e) => setEditedFeedback(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none"
                placeholder="Enter feedback for this criterion..."
              />
            </div>

            {/* Available levels reference */}
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs font-medium text-gray-500 mb-2">Scoring Levels Reference</div>
              <div className="space-y-1">
                {criterion.levels?.map((level, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{level.label}</span>
                    <span className="font-medium text-gray-800">{level.score} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================================================
// MAIN PAGE
// ============================================================================
export default function SubmissionReviewPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // State
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingCriterion, setEditingCriterion] = useState(null);
  const [showSubmissionText, setShowSubmissionText] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  // Load submission
  const loadSubmission = useCallback(async () => {
    try {
      setLoading(true);
      const response = await teacherAPI.getGradingSubmission(submissionId);
      if (response.success) {
        setSubmission(response.data);
      } else {
        setError(response.message || 'Failed to load submission');
      }
    } catch (err) {
      console.error('Failed to load submission:', err);
      setError(err.message || 'Failed to load submission');
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    loadSubmission();
  }, [loadSubmission]);

  // Handle score override
  const handleOverride = async (criterionId, override) => {
    if (!submission || submission.status === 'FINALIZED') return;

    try {
      setSaving(true);

      // Build the full override data
      const currentScores = submission.criteriaScores || [];
      const updatedScores = currentScores.map(s =>
        s.criterionId === criterionId
          ? { ...s, score: override.score, feedback: override.feedback }
          : s
      );

      const response = await teacherAPI.overrideSubmission(submissionId, {
        criteriaScores: updatedScores,
      });

      if (response.success) {
        setSubmission(response.data);
        setEditingCriterion(null);
      }
    } catch (err) {
      console.error('Failed to save override:', err);
      setError(err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  // Regenerate grading
  const handleRegenerate = async () => {
    if (!submission || submission.status === 'FINALIZED') return;

    try {
      setRegenerating(true);
      const response = await teacherAPI.regenerateSubmission(submissionId);
      if (response.success) {
        setSubmission(response.data);
      }
    } catch (err) {
      console.error('Failed to regenerate:', err);
      setError(err.message || 'Failed to regenerate grading');
    } finally {
      setRegenerating(false);
    }
  };

  // Finalize submission
  const handleFinalize = async () => {
    if (!submission || submission.status === 'FINALIZED') return;

    try {
      setFinalizing(true);
      const response = await teacherAPI.finalizeSubmission(submissionId);
      if (response.success) {
        setSubmission(response.data);
      }
    } catch (err) {
      console.error('Failed to finalize:', err);
      setError(err.message || 'Failed to finalize submission');
    } finally {
      setFinalizing(false);
    }
  };

  // Calculate overall score
  const calculateTotalScore = () => {
    if (!submission?.criteriaScores || !submission?.rubric?.criteria) return { score: 0, max: 0 };

    const criteria = submission.rubric.criteria;
    let totalScore = 0;
    let maxScore = 0;

    criteria.forEach(criterion => {
      const scoreData = submission.criteriaScores.find(s => s.criterionId === criterion.id);
      const criterionMaxScore = criterion.levels?.reduce((max, l) => Math.max(max, l.score), 0) || 0;

      if (scoreData) {
        totalScore += scoreData.score;
      }
      maxScore += criterionMaxScore;
    });

    return { score: totalScore, max: maxScore };
  };

  const totalScore = calculateTotalScore();
  const overallPercentage = totalScore.max > 0 ? Math.round((totalScore.score / totalScore.max) * 100) : 0;

  if (loading) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="w-8 h-8 text-teacher-blue animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  if (error || !submission) {
    return (
      <TeacherLayout>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Submission</h2>
            <p className="text-gray-600 mb-6">{error || 'Submission not found'}</p>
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

  const isFinalized = submission.status === 'FINALIZED';
  const StatusIcon = STATUS_CONFIG[submission.status]?.icon || Clock;

  return (
    <TeacherLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Back button & header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="w-7 h-7 text-teacher-blue" />
                Submission Review
              </h1>
              {submission.studentIdentifier && (
                <p className="text-gray-600 mt-1 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {submission.studentIdentifier}
                </p>
              )}
            </div>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_CONFIG[submission.status]?.color}`}>
              <StatusIcon className="w-4 h-4" />
              {STATUS_CONFIG[submission.status]?.label}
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

        {/* Flagged warning */}
        {submission.status === 'FLAGGED' && submission.flagReason && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-800">Flagged for Review</h3>
                <p className="text-sm text-yellow-700 mt-1">{submission.flagReason}</p>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content - scores */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overall score card */}
            <div className="bg-gradient-to-br from-teacher-blue to-teacher-blue/80 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-sm text-white/80 mb-1">Overall Score</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{totalScore.score}</span>
                    <span className="text-lg text-white/70">/ {totalScore.max}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-5xl font-bold">{overallPercentage}%</div>
                </div>
              </div>

              {/* Score bar */}
              <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPercentage}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-white rounded-full"
                />
              </div>

              {/* Rubric info */}
              <div className="mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <ClipboardList className="w-4 h-4" />
                  <span>Rubric: {submission.rubric?.name}</span>
                </div>
              </div>
            </div>

            {/* Confidence score */}
            {submission.confidenceScore && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-gray-400" />
                  AI Confidence
                </h2>
                <ConfidenceIndicator score={submission.confidenceScore} showDetails />
              </div>
            )}

            {/* Criteria scores */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-gray-400" />
                Score Breakdown by Criterion
              </h2>

              <div className="space-y-4">
                {submission.rubric?.criteria?.map((criterion) => {
                  const scoreData = submission.criteriaScores?.find(s => s.criterionId === criterion.id) || {
                    criterionId: criterion.id,
                    score: 0,
                    feedback: '',
                  };

                  return (
                    <ScoreBreakdownCard
                      key={criterion.id}
                      criterion={criterion}
                      score={scoreData}
                      isEditing={editingCriterion === criterion.id}
                      onEdit={() => !isFinalized && setEditingCriterion(criterion.id)}
                      onSave={(override) => handleOverride(criterion.id, override)}
                      onCancel={() => setEditingCriterion(null)}
                    />
                  );
                })}
              </div>
            </div>

            {/* Student submission text */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <button
                onClick={() => setShowSubmissionText(!showSubmissionText)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-400" />
                  Student Submission
                </h2>
                {showSubmissionText ? (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {showSubmissionText && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 border-t border-gray-100">
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg font-mono text-sm text-gray-700 whitespace-pre-wrap max-h-96 overflow-y-auto">
                        {submission.studentSubmission}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
              <h3 className="font-semibold text-gray-900">Actions</h3>

              {!isFinalized ? (
                <>
                  <button
                    onClick={handleFinalize}
                    disabled={finalizing || saving}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50"
                  >
                    {finalizing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    Finalize Submission
                  </button>

                  <button
                    onClick={handleRegenerate}
                    disabled={regenerating || saving}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50"
                  >
                    {regenerating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    Re-grade
                  </button>
                </>
              ) : (
                <div className="p-3 bg-purple-50 rounded-lg text-center">
                  <Lock className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                  <p className="text-sm text-purple-700 font-medium">Finalized</p>
                  <p className="text-xs text-purple-600 mt-1">This submission is locked</p>
                </div>
              )}
            </div>

            {/* Strengths */}
            {submission.strengths?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <ThumbsUp className="w-5 h-5 text-green-500" />
                  Strengths
                </h3>
                <ul className="space-y-2">
                  {submission.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {submission.improvements?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  Areas for Improvement
                </h3>
                <ul className="space-y-2">
                  {submission.improvements.map((improvement, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                      <ArrowRight className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Overall Feedback */}
            {submission.overallFeedback && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-teacher-blue" />
                  Overall Feedback
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {submission.overallFeedback}
                </p>
              </div>
            )}

            {/* Metadata */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h3 className="font-medium text-gray-700 mb-3">Details</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-500">Graded</dt>
                  <dd className="text-gray-900">
                    {new Date(submission.createdAt).toLocaleString()}
                  </dd>
                </div>
                {submission.tokensUsed > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-gray-500">Tokens Used</dt>
                    <dd className="text-gray-900">{submission.tokensUsed.toLocaleString()}</dd>
                  </div>
                )}
                {submission.gradingJob && (
                  <div className="flex items-center justify-between">
                    <dt className="text-gray-500">Batch Job</dt>
                    <dd className="text-gray-900 truncate max-w-[150px]">
                      {submission.gradingJob.name}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}
