import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileBarChart,
  Loader2,
  Plus,
  Calendar,
  ChevronDown,
  ChevronUp,
  Trash2,
  Download,
  BookOpen,
  Target,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  GraduationCap,
} from 'lucide-react';
import agentAPI from '../../services/api/agentAPI';
import TeacherProRequiredCard from '../../components/teacher/TeacherProRequiredCard';

const isTierGateError = (err) =>
  err?.code === 'PRO_REQUIRED' || err?.code === 'SUBSCRIPTION_REQUIRED';

// ============================================
// Review Card (Timeline item)
// ============================================
const ReviewCard = ({ review, isExpanded, onToggle, onDelete, onDownload, downloading }) => {
  const typeColors = {
    MONTHLY: { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200' },
    SEMESTER: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
    YEARLY: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  };
  const colors = typeColors[review.type] || typeColors.MONTHLY;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
          <FileBarChart className={`w-5 h-5 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 truncate">{review.periodLabel}</h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${colors.bg} ${colors.text}`}>
              {review.type}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {new Date(review.periodStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {' - '}
            {new Date(review.periodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            {review.schoolYear && ` · ${review.schoolYear}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
            review.status === 'REVIEWED' ? 'bg-emerald-100 text-emerald-700' :
            review.status === 'SHARED' ? 'bg-blue-100 text-blue-700' :
            'bg-gray-100 text-gray-600'
          }`}>
            {review.status}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <ReviewDetailView
              review={review}
              onDelete={onDelete}
              onDownload={onDownload}
              downloading={downloading}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================
// Review Detail View
// ============================================
const ReviewDetailView = ({ review, onDelete, onDownload, downloading }) => {
  const lessonsDelivered = review.lessonsDelivered || {};
  const assessmentsGiven = review.assessmentsGiven || {};
  const standardsCovered = review.standardsCovered || {};
  const attentionAreas = review.attentionAreas || [];
  const upcomingFocus = review.upcomingFocus || [];
  const recommendations = review.recommendations || [];

  const renderCompactBreakdown = (mapObj) => {
    if (!mapObj || typeof mapObj !== 'object') return null;
    const entries = Object.entries(mapObj)
      .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    if (entries.length === 0) return null;
    return entries.map(([k, v]) => `${k}: ${v}`).join(' · ');
  };

  const lessonsBySubject = renderCompactBreakdown(lessonsDelivered.bySubject);
  const assessmentsByType = renderCompactBreakdown(assessmentsGiven.byType);

  return (
    <div className="px-4 pb-4 border-t border-gray-100 pt-4 space-y-5">
      {/* Executive Summary */}
      {review.executiveSummary && (
        <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-indigo-800 mb-2">
            <BookOpen className="w-4 h-4" />
            Summary
          </h4>
          <p className="text-sm text-indigo-900 leading-relaxed whitespace-pre-wrap">
            {review.executiveSummary}
          </p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {typeof lessonsDelivered.total === 'number' && (
          <div className="p-3 bg-emerald-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-emerald-700">{lessonsDelivered.total}</p>
            <p className="text-xs text-emerald-600 mt-0.5">Lessons Delivered</p>
          </div>
        )}
        {typeof assessmentsGiven.total === 'number' && (
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-blue-700">{assessmentsGiven.total}</p>
            <p className="text-xs text-blue-600 mt-0.5">Assessments Given</p>
          </div>
        )}
        {typeof standardsCovered.total === 'number' && (
          <div className="p-3 bg-purple-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-purple-700">{standardsCovered.total}</p>
            <p className="text-xs text-purple-600 mt-0.5">Standards Covered</p>
          </div>
        )}
      </div>

      {/* Breakdown */}
      {(lessonsBySubject || assessmentsByType || typeof standardsCovered.newlyMastered === 'number' || typeof standardsCovered.gaps === 'number') && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-800 mb-2">Breakdown</h4>
          <div className="space-y-2 text-sm text-gray-700">
            {lessonsBySubject && (
              <div>
                <span className="font-medium text-gray-800">Lessons by subject:</span>{' '}
                <span className="text-gray-700">{lessonsBySubject}</span>
              </div>
            )}
            {assessmentsByType && (
              <div>
                <span className="font-medium text-gray-800">Assessments by type:</span>{' '}
                <span className="text-gray-700">{assessmentsByType}</span>
              </div>
            )}
            {(typeof standardsCovered.newlyMastered === 'number' || typeof standardsCovered.gaps === 'number') && (
              <div>
                <span className="font-medium text-gray-800">Standards:</span>{' '}
                <span className="text-gray-700">
                  Newly mastered: {typeof standardsCovered.newlyMastered === 'number' ? standardsCovered.newlyMastered : '—'}
                  {' · '}
                  Gaps: {typeof standardsCovered.gaps === 'number' ? standardsCovered.gaps : '—'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Attention Areas */}
      {Array.isArray(attentionAreas) && attentionAreas.length > 0 && (
        <div>
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 mb-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Attention Areas
          </h4>
          <ul className="space-y-1.5">
            {attentionAreas.map((area, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                {typeof area === 'string' ? area : area.description || area.area || JSON.stringify(area)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Upcoming Focus */}
      {Array.isArray(upcomingFocus) && upcomingFocus.length > 0 && (
        <div>
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 mb-2">
            <Target className="w-4 h-4 text-indigo-500" />
            Upcoming Focus
          </h4>
          <ul className="space-y-1.5">
            {upcomingFocus.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                {typeof item === 'string' ? item : item.description || item.focus || JSON.stringify(item)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {Array.isArray(recommendations) && recommendations.length > 0 && (
        <div>
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 mb-2">
            <Lightbulb className="w-4 h-4 text-emerald-500" />
            Recommendations
          </h4>
          <ul className="space-y-1.5">
            {recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                {typeof rec === 'string' ? rec : rec.description || rec.recommendation || JSON.stringify(rec)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Handover Notes (yearly) */}
      {review.handoverNotes && (
        <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-amber-800 mb-2">
            <GraduationCap className="w-4 h-4" />
            Handover Notes
          </h4>
          <p className="text-sm text-amber-900 whitespace-pre-wrap">{review.handoverNotes}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end pt-2 border-t border-gray-100">
        {review.type === 'YEARLY' && (
          <button
            onClick={() => onDownload?.(review.id)}
            disabled={Boolean(downloading)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mr-2"
            title="Download year-end handover package"
          >
            {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Download PDF
          </button>
        )}
        <button
          onClick={() => onDelete(review.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
};

// ============================================
// Main Page
// ============================================
const ReviewSummariesPage = () => {
  const { t } = useTranslation('teacher');

  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(null); // 'monthly' | 'yearly' | null
  const [expandedId, setExpandedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [proRequired, setProRequired] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
      const res = await agentAPI.getReviews();
      const data = res?.data ?? res;
      setReviews(data.reviews || []);
    } catch (err) {
      if (isTierGateError(err)) {
        setProRequired(true);
      } else {
        console.error('Failed to load reviews', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleGenerate = async (type) => {
    setIsGenerating(type);
    try {
      if (type === 'monthly') {
        await agentAPI.generateMonthlyReview();
      } else {
        await agentAPI.generateYearlyReview();
      }
      await loadReviews();
    } catch (err) {
      if (isTierGateError(err)) {
        setProRequired(true);
      } else {
        console.error(`Failed to generate ${type} review`, err);
      }
    } finally {
      setIsGenerating(null);
    }
  };

  const handleDownloadHandover = async (reviewId) => {
    try {
      setDownloadingId(reviewId);
      const { blob, filename } = await agentAPI.downloadYearEndHandoverPDF(reviewId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'handover.pdf';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download handover PDF', err);
      if (isTierGateError(err)) {
        setProRequired(true);
      } else {
        alert('Failed to download PDF. Please try again.');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('reviews.confirmDelete', 'Delete this review?'))) return;
    try {
      await agentAPI.deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      if (isTierGateError(err)) {
        setProRequired(true);
      } else {
        console.error('Failed to delete review', err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (proRequired) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <TeacherProRequiredCard
          eyebrow="Advanced Analytics"
          title="Advanced Analytics require Teacher Unlimited"
          description="Upgrade to Teacher Unlimited to view monthly/yearly reviews and download the year-end handover package."
          checkoutTier="BASIC"
          secondaryActionLabel="Compare Plans"
          highlights={[
            'Generate monthly and yearly teaching review summaries.',
            'Download year-end handover packages in one click.',
            'Track progress and spot trends across your classroom data.',
          ]}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {t('reviews.title', 'Teaching Reviews')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('reviews.subtitle', 'Monthly and yearly summaries of your teaching activity')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleGenerate('monthly')}
            disabled={isGenerating !== null}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isGenerating === 'monthly' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Calendar className="w-4 h-4" />
            )}
            {t('reviews.generateMonthly', 'Monthly Review')}
          </button>
          <button
            onClick={() => handleGenerate('yearly')}
            disabled={isGenerating !== null}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isGenerating === 'yearly' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <TrendingUp className="w-4 h-4" />
            )}
            {t('reviews.generateYearly', 'Yearly Review')}
          </button>
        </div>
      </div>

      {/* Reviews Timeline */}
      {reviews.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <FileBarChart className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">
            {t('reviews.noReviews', 'No reviews yet')}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {t('reviews.noReviewsHint', 'Generate your first monthly review to see insights about your teaching.')}
          </p>
          <button
            onClick={() => handleGenerate('monthly')}
            disabled={isGenerating !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {t('reviews.generateFirst', 'Generate Monthly Review')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isExpanded={expandedId === review.id}
              onToggle={() => setExpandedId(expandedId === review.id ? null : review.id)}
              onDelete={handleDelete}
              onDownload={handleDownloadHandover}
              downloading={downloadingId === review.id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSummariesPage;
