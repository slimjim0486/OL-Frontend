import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import {
  BarChart3,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Lightbulb,
  BookOpen,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import agentAPI from '../../services/api/agentAPI';

// Status colors for the heatmap
const STATUS_CONFIG = {
  complete: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Complete', icon: CheckCircle2 },
  taught_not_assessed: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', label: 'Taught, Not Assessed', icon: Clock },
  not_taught: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', label: 'Not Taught', icon: AlertTriangle },
  skipped: { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200', label: 'Skipped', icon: XCircle },
};

// ============================================
// Coverage Overview Cards
// ============================================
const CoverageOverviewCards = ({ overview }) => {
  if (!overview) return null;

  const cards = [
    {
      label: 'Subjects',
      value: overview.totalSubjects,
      color: 'from-indigo-500 to-indigo-600',
    },
    {
      label: 'Avg Coverage',
      value: `${Math.round(overview.avgCoveragePercent || 0)}%`,
      color: (overview.avgCoveragePercent || 0) >= 70 ? 'from-emerald-500 to-emerald-600' : 'from-amber-500 to-amber-600',
    },
    {
      label: 'Total Gaps',
      value: overview.totalGaps,
      color: overview.totalGaps > 0 ? 'from-red-500 to-red-600' : 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'Critical Gaps',
      value: overview.criticalGaps,
      color: overview.criticalGaps > 0 ? 'from-red-600 to-red-700' : 'from-emerald-500 to-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500 font-medium">{card.label}</p>
          <p className={`text-2xl font-bold mt-1 bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
};

// ============================================
// Standards Heatmap
// ============================================
const StandardsHeatmap = ({ standards, onSelectGap }) => {
  if (!standards || standards.length === 0) {
    return (
      <p className="text-sm text-gray-500 italic py-4">
        No standards data available for this subject.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5">
      {standards.map((std) => {
        const config = STATUS_CONFIG[std.status] || STATUS_CONFIG.not_taught;
        const isGap = std.status === 'not_taught' || std.status === 'taught_not_assessed';

        return (
          <button
            key={std.standardId}
            onClick={() => isGap && onSelectGap(std)}
            className={`
              relative p-2 rounded-lg text-[10px] font-medium border transition-all
              ${config.bg} ${config.text} ${config.border}
              ${isGap ? 'cursor-pointer hover:ring-2 hover:ring-indigo-300' : 'cursor-default'}
            `}
            title={`${std.standardId} (${config.label})`}
          >
            <span className="block truncate">{std.standardId}</span>
          </button>
        );
      })}
    </div>
  );
};

// ============================================
// Gap Action Panel
// ============================================
const GapActionPanel = ({ gap, onClose, onAction, isLoading: actionLoading }) => {
  if (!gap) return null;

  const actions = [
    { key: 'quiz', label: 'Create Quiz', icon: ClipboardCheck, description: 'Generate an assessment for this standard' },
    { key: 'lesson', label: 'Create Lesson', icon: BookOpen, description: 'Generate a review lesson covering this gap' },
    { key: 'mark_taught', label: 'Mark as Taught', icon: CheckCircle2, description: 'I\'ve already taught this standard' },
    { key: 'skip', label: 'Skip Standard', icon: XCircle, description: 'Not applicable this year' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="fixed inset-0 bg-black/30 flex items-end sm:items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-md w-full p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold text-gray-900">{gap.standardId}</h3>
            {gap.description && (
              <p className="text-sm text-gray-500 mt-0.5">{gap.description}</p>
            )}
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              STATUS_CONFIG[gap.status]?.bg || ''
            } ${STATUS_CONFIG[gap.status]?.text || ''}`}>
              {STATUS_CONFIG[gap.status]?.label || gap.status}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        {/* AI Suggestions */}
        {gap.suggestions && (
          <div className="mb-4 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 mb-1">
              <Lightbulb className="w-3.5 h-3.5" />
              AI Suggestion
            </div>
            <p className="text-sm text-indigo-800">{gap.suggestions}</p>
          </div>
        )}

        <div className="space-y-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.key}
                onClick={() => onAction(gap, action.key)}
                disabled={actionLoading}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-left disabled:opacity-50"
              >
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4.5 h-4.5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{action.label}</p>
                  <p className="text-xs text-gray-500">{action.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// Main Page
// ============================================
const StandardsCoveragePage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [overview, setOverview] = useState(null);
  const [coverage, setCoverage] = useState(null);
  const [curriculumStates, setCurriculumStates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSubject, setActiveSubject] = useState(null);
  const [selectedGap, setSelectedGap] = useState(null);
  const [expandedSubjects, setExpandedSubjects] = useState(new Set());
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [overviewRes, coverageRes, curriculumRes] = await Promise.all([
        agentAPI.getStandardsOverview(),
        agentAPI.getStandardsCoverage(),
        agentAPI.getCurriculumStates(),
      ]);

      setOverview(overviewRes.data);

      const reports = coverageRes.data?.reports || [];
      const subjects = reports.map((r) => ({
        subject: r.subject,
        gradeLevel: r.gradeLevel,
        currentWeek: r.currentWeek,
        standards: r.standards || [],
        summary: r.summary,
      }));
      setCoverage({ subjects });

      setCurriculumStates(curriculumRes.data?.curriculumStates || []);

      // Auto-expand first subject
      if (subjects.length > 0) {
        setActiveSubject(subjects[0].subject);
        setExpandedSubjects(new Set([subjects[0].subject]));
      }
    } catch (err) {
      console.error('Failed to load standards data', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toggleSubject = (subject) => {
    setExpandedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  const handleGapAction = async (gap, actionKey) => {
    setActionLoading(true);
    try {
      if (actionKey === 'quiz') {
        setSelectedGap(null);
        navigate(buildPath('/teacher/agent/chat'), {
          state: {
            initialMessage: `Create a short quiz to assess standard ${gap.standardId} in ${gap.subject}.`,
          },
        });
        return;
      }
      if (actionKey === 'lesson') {
        setSelectedGap(null);
        navigate(buildPath('/teacher/agent/chat'), {
          state: {
            initialMessage: `Create a reteach lesson for standard ${gap.standardId} in ${gap.subject}. Include quick checks for understanding.`,
          },
        });
        return;
      }

      // mark_taught / skip: update curriculum state
      const subject = gap.subject || activeSubject;
      if (!subject) return;
      const curr = (curriculumStates || []).find((s) => s.subject === subject);
      const taughtSet = new Set(curr?.standardsTaught || []);
      const assessedSet = new Set(curr?.standardsAssessed || []);
      const skippedSet = new Set(curr?.standardsSkipped || []);

      if (actionKey === 'mark_taught') {
        taughtSet.add(gap.standardId);
        skippedSet.delete(gap.standardId);
      } else if (actionKey === 'skip') {
        skippedSet.add(gap.standardId);
        taughtSet.delete(gap.standardId);
        assessedSet.delete(gap.standardId);
      }

      await agentAPI.updateCurriculum(subject, {
        standardsTaught: Array.from(taughtSet),
        standardsAssessed: Array.from(assessedSet),
        standardsSkipped: Array.from(skippedSet),
      });

      setSelectedGap(null);
      await loadData();
    } catch (err) {
      console.error('Gap action failed', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <TeacherLayout hideBreadcrumbs>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  if (!coverage || !coverage.subjects || coverage.subjects.length === 0) {
    return (
      <TeacherLayout>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-xl font-bold text-gray-900 mb-4">
            {t('standards.title', 'Standards Coverage')}
          </h1>
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">
              {t('standards.noData', 'No curriculum data yet')}
            </h3>
            <p className="text-sm text-gray-500">
              {t('standards.noDataHint', 'Set up your curriculum in the AI Assistant to see standards coverage.')}
            </p>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">
            {t('standards.title', 'Standards Coverage')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('standards.subtitle', 'Track your progress across all curriculum standards')}
          </p>
        </div>

        {/* Overview KPI Cards */}
        <CoverageOverviewCards overview={overview} />

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 mb-6 px-1">
          {Object.entries(STATUS_CONFIG).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
                <div className={`w-4 h-4 rounded ${config.bg} ${config.border} border flex items-center justify-center`}>
                  <Icon className={`w-2.5 h-2.5 ${config.text}`} />
                </div>
                {config.label}
              </div>
            );
          })}
        </div>

        {/* Subject Sections */}
        <div className="space-y-3">
          {coverage.subjects.map((subjectData) => {
            const isExpanded = expandedSubjects.has(subjectData.subject);
            const total = subjectData.standards?.length || 0;
            const complete = subjectData.standards?.filter((s) => s.status === 'complete').length || 0;
            const coveragePct = total > 0 ? Math.round((complete / total) * 100) : 0;

            return (
              <div key={subjectData.subject} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button
                  onClick={() => {
                    toggleSubject(subjectData.subject);
                    setActiveSubject(subjectData.subject);
                  }}
                  className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-gray-900">{subjectData.subject}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {complete}/{total} standards complete
                      {subjectData.gradeLevel && ` · Grade ${subjectData.gradeLevel}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          coveragePct >= 80 ? 'bg-emerald-500' : coveragePct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${coveragePct}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-10 text-right">
                      {coveragePct}%
                    </span>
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
                      <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                        <StandardsHeatmap
                          standards={subjectData.standards}
                          onSelectGap={(gap) => setSelectedGap({ ...gap, subject: subjectData.subject })}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Gap Action Panel */}
        <AnimatePresence>
          {selectedGap && (
            <GapActionPanel
              gap={selectedGap}
              onClose={() => setSelectedGap(null)}
              onAction={handleGapAction}
              isLoading={actionLoading}
            />
          )}
        </AnimatePresence>
      </div>
    </TeacherLayout>
  );
};

export default StandardsCoveragePage;
