import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useBeforeUnload, useBlocker } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Mic,
  RefreshCw,
  Volume2,
  X,
  Save,
  Mail,
  Briefcase,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';
import agentAPI from '../../services/api/agentAPI';
import WeeklyPrepProgressBar from '../../components/teacher/agent/WeeklyPrepProgressBar';
import DayAccordion from '../../components/teacher/agent/DayAccordion';
import ViewModeToggle from '../../components/teacher/agent/ViewModeToggle';
import WeeklyPrepCalendarView from '../../components/teacher/agent/WeeklyPrepCalendarView';
import TeacherProRequiredCard from '../../components/teacher/TeacherProRequiredCard';

const DAY_TABS = [
  { key: 0, label: 'Mon' },
  { key: 1, label: 'Tue' },
  { key: 2, label: 'Wed' },
  { key: 3, label: 'Thu' },
  { key: 4, label: 'Fri' },
];

const toDisplayLabel = (key) => {
  const raw = String(key || '').trim();
  if (!raw) return '';
  const spaced = raw
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const indentBlock = (text, spaces = 2) =>
  String(text || '')
    .split('\n')
    .map((line) => (line ? `${' '.repeat(spaces)}${line}` : line))
    .join('\n');

const formatStructuredContentForEditing = (value) => {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        const rendered = formatStructuredContentForEditing(item);
        if (!rendered) return '';
        if (item == null || typeof item !== 'object') {
          return `- ${rendered}`;
        }

        const heading =
          toDisplayLabel(item.title) ||
          toDisplayLabel(item.term) ||
          toDisplayLabel(item.name) ||
          `Item ${index + 1}`;

        return `- ${heading}\n${indentBlock(rendered, 2)}`;
      })
      .filter(Boolean)
      .join('\n');
  }

  const lines = Object.entries(value)
    .map(([key, entryValue]) => {
      const rendered = formatStructuredContentForEditing(entryValue);
      if (!rendered) return '';

      const label = toDisplayLabel(key);
      if (entryValue == null || typeof entryValue !== 'object') {
        return `${label}: ${rendered}`;
      }

      return `${label}:\n${indentBlock(rendered, 2)}`;
    })
    .filter(Boolean);

  return lines.join('\n\n');
};

const materialContentToEditText = (content) => {
  if (content == null) return '';
  if (typeof content === 'string') return content;

  const formatted = formatStructuredContentForEditing(content);
  if (formatted) return formatted;

  try {
    return JSON.stringify(content, null, 2);
  } catch {
    return String(content);
  }
};

const maybeParseJsonDraft = (text) => {
  const raw = String(text || '');
  const trimmed = raw.trim();
  const looksLikeJson =
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'));

  if (!looksLikeJson) return raw;

  try {
    return JSON.parse(trimmed);
  } catch {
    return raw;
  }
};

const isTierGateError = (err) =>
  err?.code === 'PRO_REQUIRED' || err?.code === 'SUBSCRIPTION_REQUIRED';

const toErrorMessage = (err, fallback) =>
  typeof err?.message === 'string' && err.message.trim()
    ? err.message
    : fallback;

const WeeklyPrepReviewPage = () => {
  const { t } = useTranslation('teacher');
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const pollRef = useRef(null);

  const [prep, setPrep] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(null); // null = show all days
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('weeklyPrepViewMode') || 'calendar';
    } catch {
      return 'calendar';
    }
  });
  const [approvingIds, setApprovingIds] = useState(new Set());
  const [regeneratingIds, setRegeneratingIds] = useState(new Set());
  const [isApprovingAll, setIsApprovingAll] = useState(false);
  const [isFinalizingWeek, setIsFinalizingWeek] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [showAudioScript, setShowAudioScript] = useState(false);
  const [audioProRequired, setAudioProRequired] = useState(false);
  const [planRequired, setPlanRequired] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [editText, setEditText] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editError, setEditError] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [finalizeError, setFinalizeError] = useState('');
  const [pageError, setPageError] = useState('');
  const reviewBackTarget = '/teacher/weekly-prep';
  const reviewBackLabel = t('weeklyPrep.backToHub', 'Weekly Prep');

  // Load full prep
  const loadPrep = useCallback(async () => {
    try {
      // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
      const res = await agentAPI.getWeeklyPrep(id);
      const data = res?.data ?? res;
      setPrep(data.prep);
      setPlanRequired(false);
      setPageError('');
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        setPageError('');
        return;
      }
      console.error('Failed to load weekly prep', err);
      setPageError(
        toErrorMessage(err, t('weeklyPrep.loadError', 'Could not load weekly prep. Please refresh and try again.'))
      );
    } finally {
      setIsLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    loadPrep();
  }, [loadPrep]);

  // Poll progress while generating
  useEffect(() => {
    if (prep?.status === 'GENERATING') {
      pollRef.current = setInterval(async () => {
        try {
          // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
          const res = await agentAPI.getWeeklyPrepProgress(id);
          const data = res?.data ?? res;
          setPlanRequired(false);
          setPrep((prev) => (prev ? { ...prev, ...data } : prev));
          if (data.status !== 'GENERATING') {
            clearInterval(pollRef.current);
            loadPrep(); // Reload full data when done
          }
        } catch (err) {
          if (isTierGateError(err)) {
            setPlanRequired(true);
            if (pollRef.current) clearInterval(pollRef.current);
          }
          // ignore poll errors
        }
      }, 3000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [prep?.status, id, loadPrep]);

  // Group materials by day
  const materialsByDay = {};
  if (prep?.materials) {
    for (const m of prep.materials) {
      if (!materialsByDay[m.dayOfWeek]) materialsByDay[m.dayOfWeek] = [];
      materialsByDay[m.dayOfWeek].push(m);
    }
  }

  const pendingApprovalMaterials = useMemo(
    () => (prep?.materials || []).filter((m) => ['GENERATED', 'EDITED'].includes(m.status)),
    [prep?.materials]
  );
  const pendingApprovalCount = pendingApprovalMaterials.length;
  const reviewableMaterialsCount = useMemo(
    () => (prep?.materials || []).filter((m) => ['APPROVED', 'GENERATED', 'EDITED'].includes(m.status)).length,
    [prep?.materials]
  );
  const shouldWarnOnLeave = pendingApprovalCount > 0 && prep?.status !== 'GENERATING';

  useBeforeUnload(
    useCallback(
      (event) => {
        if (!shouldWarnOnLeave) return;
        event.preventDefault();
        event.returnValue = '';
      },
      [shouldWarnOnLeave]
    )
  );

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        shouldWarnOnLeave && currentLocation.pathname !== nextLocation.pathname,
      [shouldWarnOnLeave]
    )
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    const confirmed = window.confirm(
      t(
        'weeklyPrep.leaveWarning',
        'You still have materials to review. Leave this page anyway?'
      )
    );
    if (confirmed) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, t]);

  const normalizeSubjectInput = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const normalized = raw
      .replace(/[^\w\s/-]+/g, '')
      .replace(/[\s/-]+/g, '_')
      .toUpperCase();
    if (normalized === 'ELA' || normalized === 'LANGUAGE_ARTS') return 'ENGLISH';
    return normalized;
  };

  const runRegeneration = async (materialId, payload = {}, { promptForNote = true } = {}) => {
    setFinalizeError('');
    setRegeneratingIds((prev) => new Set([...prev, materialId]));
    try {
      let feedbackNote = payload.feedbackNote;
      if (promptForNote) {
        const note = window.prompt(
          t('weeklyPrep.regenPrompt', 'Optional: tell me what to change when regenerating this material:'),
          ''
        );
        feedbackNote = note || undefined;
      }

      await agentAPI.regenerateMaterial(id, materialId, {
        ...payload,
        feedbackNote,
      });
      setPlanRequired(false);
      await loadPrep();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        return;
      }
      console.error('Failed to regenerate material', err);
      setFinalizeError(
        toErrorMessage(err, t('weeklyPrep.regenError', 'Could not regenerate this material. Please try again.'))
      );
    } finally {
      setRegeneratingIds((prev) => {
        const s = new Set(prev);
        s.delete(materialId);
        return s;
      });
    }
  };

  // Handlers
  const handleApprove = async (materialId) => {
    setFinalizeError('');
    setApprovingIds((prev) => new Set([...prev, materialId]));
    try {
      await agentAPI.approveMaterial(id, materialId);
      setPlanRequired(false);
      setPrep((prev) => {
        if (!prev) return prev;
        const updatedMaterials = prev.materials.map((m) =>
          m.id === materialId ? { ...m, status: 'APPROVED', approvedAt: new Date().toISOString() } : m
        );
        const nextApprovedCount = updatedMaterials.filter((m) => m.status === 'APPROVED').length;
        const nextPendingCount = updatedMaterials.filter((m) => ['GENERATED', 'EDITED'].includes(m.status)).length;
        const nextReviewableCount = updatedMaterials.filter((m) =>
          ['APPROVED', 'GENERATED', 'EDITED'].includes(m.status)
        ).length;
        return {
          ...prev,
          approvedCount: nextApprovedCount,
          status: nextPendingCount === 0 && nextReviewableCount > 0 ? 'APPROVED' : 'REVIEWING',
          materials: updatedMaterials,
        };
      });
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        return;
      }
      console.error('Failed to approve material', err);
      setFinalizeError(
        toErrorMessage(err, t('weeklyPrep.approveError', 'Could not approve this material. Please try again.'))
      );
    } finally {
      setApprovingIds((prev) => { const s = new Set(prev); s.delete(materialId); return s; });
    }
  };

  const handleEdit = (material) => {
    setFinalizeError('');
    setEditError('');
    setEditingMaterial(material);
    setEditNotes(material.teacherNotes || '');

    const base = material.editedContent || material.content;
    setEditText(materialContentToEditText(base));
  };

  const handleRegenerate = async (materialId) => {
    await runRegeneration(materialId);
  };

  const handleQuickRevise = async (material) => {
    if (!material?.id) return;

    const requestedTitle = window.prompt(
      t('weeklyPrep.reviseTitlePrompt', 'Update title for this material:'),
      material.title || ''
    );
    if (requestedTitle === null) return;

    const nextTitle = String(requestedTitle || '').trim();
    if (!nextTitle) {
      setFinalizeError(t('weeklyPrep.reviseTitleRequired', 'Title is required.'));
      return;
    }

    const requestedSubject = window.prompt(
      t('weeklyPrep.reviseSubjectPrompt', 'Update subject for this material:'),
      material.subject || ''
    );
    if (requestedSubject === null) return;

    const nextSubject = normalizeSubjectInput(requestedSubject);
    if (!nextSubject) {
      setFinalizeError(t('weeklyPrep.reviseSubjectRequired', 'Subject is required.'));
      return;
    }

    const guidance = window.prompt(
      t(
        'weeklyPrep.reviseGuidancePrompt',
        'Optional: any extra guidance for the rewrite?'
      ),
      ''
    );

    await runRegeneration(
      material.id,
      {
        titleOverride: nextTitle,
        subjectOverride: nextSubject,
        feedbackNote: guidance || undefined,
      },
      { promptForNote: false }
    );
  };

  const closeEditor = () => {
    setEditingMaterial(null);
    setEditText('');
    setEditNotes('');
    setEditError('');
    setIsSavingEdit(false);
  };

  const handleSaveEdit = async () => {
    if (!editingMaterial) return;
    setFinalizeError('');
    setIsSavingEdit(true);
    setEditError('');
    try {
      const editedContent = maybeParseJsonDraft(editText);

      await agentAPI.updateMaterial(id, editingMaterial.id, {
        editedContent,
        teacherNotes: editNotes?.trim() || undefined,
      });

      setPlanRequired(false);
      setPrep((prev) => {
        if (!prev) return prev;
        const updatedMaterials = prev.materials.map((m) =>
          m.id === editingMaterial.id
            ? { ...m, status: 'EDITED', editedContent, teacherNotes: editNotes?.trim() || undefined }
            : m
        );
        const nextApprovedCount = updatedMaterials.filter((m) => m.status === 'APPROVED').length;
        return {
          ...prev,
          approvedCount: nextApprovedCount,
          status: 'REVIEWING',
          materials: updatedMaterials,
        };
      });
      closeEditor();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        return;
      }
      setEditError(
        typeof err?.message === 'string' && err.message.trim()
          ? err.message
          : t('weeklyPrep.editError', 'Could not save edits. Please try again.')
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleApproveAll = async () => {
    setFinalizeError('');
    setIsApprovingAll(true);
    try {
      await agentAPI.approveAllMaterials(id);
      setPlanRequired(false);
      await loadPrep();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
        return;
      }
      console.error('Failed to approve all', err);
      setFinalizeError(
        toErrorMessage(err, t('weeklyPrep.approveAllError', 'Could not approve all materials. Please try again.'))
      );
    } finally {
      setIsApprovingAll(false);
    }
  };

  const handleFinalizeWeek = async () => {
    setFinalizeError('');

    if (pendingApprovalCount > 0) {
      const previewItems = pendingApprovalMaterials.slice(0, 12);
      const remaining = Math.max(0, pendingApprovalCount - previewItems.length);
      const list = previewItems
        .map((m) => `${m.title} (${m.subject || 'OTHER'})`)
        .concat(remaining > 0 ? [`...and ${remaining} more`] : [])
        .join('\n');
      setFinalizeError(
        t(
          'weeklyPrep.finalizePendingDetails',
          '{{count}} material(s) still need approval before finalizing:\n{{items}}',
          { count: pendingApprovalCount, items: list }
        )
      );
      return;
    }

    if (reviewableMaterialsCount === 0) {
      setFinalizeError(
        t(
          'weeklyPrep.finalizeNoReviewable',
          'No reviewable materials are available to finalize this week.'
        )
      );
      return;
    }

    setIsFinalizingWeek(true);
    try {
      await agentAPI.finalizeWeeklyPrep(id);
      setPlanRequired(false);
      await loadPrep();
    } catch (err) {
      if (isTierGateError(err)) {
        setPlanRequired(true);
      } else if (err?.code === 'WEEKLY_PREP_PENDING_REVIEW') {
        const pending = err?.data?.data?.pendingMaterials || [];
        const previewItems = pending.slice(0, 12);
        const remaining = Math.max(0, pending.length - previewItems.length);
        const pendingList = previewItems
          .map((m) => `${m.title} (${m.subject || 'OTHER'})`)
          .concat(remaining > 0 ? [`...and ${remaining} more`] : [])
          .join('\n');
        setFinalizeError(
          t(
            'weeklyPrep.finalizePendingDetails',
            '{{count}} material(s) still need approval before finalizing:\n{{items}}',
            { count: pending.length || 0, items: pendingList }
          )
        );
      } else {
        setFinalizeError(
          err?.message || t('weeklyPrep.finalizeError', 'Could not finalize this week yet.')
        );
      }
    } finally {
      setIsFinalizingWeek(false);
    }
  };

  const handleGenerateAudio = async () => {
    setIsGeneratingAudio(true);
    try {
      await agentAPI.generateWeeklyPrepAudio(id);
      await loadPrep();
    } catch (err) {
      if (isTierGateError(err)) {
        setAudioProRequired(true);
        return;
      }
      console.error('Failed to generate audio', err);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  if (planRequired) {
    return (
      <div className="bg-teacher-cream min-h-dvh">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <TeacherProRequiredCard
            eyebrow="Ollie Weekly Prep"
            title="Weekly Prep requires Teacher Unlimited"
            description="Upgrade to open weekly prep packages, review generated materials, and finalize each week with Ollie."
            checkoutTier="BASIC"
            secondaryActionLabel="Compare Plans"
            highlights={[
              'Open and manage weekly prep packages from the dashboard.',
              'Approve, edit, regenerate, and finalize each material set.',
              'Keep audio updates and weekly planning inside the same paid workspace.',
            ]}
          />
        </div>
      </div>
    );
  }

  if (!prep) {
    return (
      <div className="text-center py-16">
        <p className="text-teacher-ink/50">
          {pageError || t('weeklyPrep.notFound', 'Weekly prep not found.')}
        </p>
      </div>
    );
  }

  const hasGeneratedMaterials = pendingApprovalCount > 0;
  const allApproved = pendingApprovalCount === 0 && reviewableMaterialsCount > 0;
  const visibleDays = activeDay !== null
    ? { [activeDay]: materialsByDay[activeDay] || [] }
    : materialsByDay;

  return (
    <div className="bg-teacher-cream min-h-dvh">
      <div className={`${viewMode === 'calendar' ? 'max-w-7xl' : 'max-w-4xl'} mx-auto px-4 sm:px-6 py-6`}>
      {/* Edit modal */}
      {editingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/40"
            onClick={closeEditor}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-3xl bg-white rounded-2xl border border-teacher-ink/8 shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-teacher-ink/8 bg-teacher-cream/50">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-teacher-ink truncate">{editingMaterial.title}</div>
                <div className="text-xs text-teacher-ink/40 truncate">
                  {editingMaterial.subject} · {editingMaterial.materialType}
                </div>
              </div>
              <button onClick={closeEditor} className="p-2 rounded-lg hover:bg-teacher-ink/5 transition-colors">
                <X className="w-4 h-4 text-teacher-ink/50" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-xs text-teacher-ink/40">
                {typeof editingMaterial.content === 'object'
                  ? t('weeklyPrep.editStructuredHint', 'Editing structured content in plain text mode. You do not need JSON.')
                  : t('weeklyPrep.editTextHint', 'Edit the text below.')}
              </div>

              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={16}
                className="w-full px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm leading-relaxed text-teacher-ink bg-teacher-cream/30 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />

              <div>
                <label className="block text-xs font-medium text-teacher-ink/60 mb-1">
                  {t('weeklyPrep.teacherNotes', 'Teacher notes (optional)')}
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                />
              </div>

              {editError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                  {editError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-teacher-ink/8 bg-teacher-cream/30">
              <button
                onClick={closeEditor}
                className="px-4 py-2 rounded-xl bg-white border border-teacher-ink/10 text-teacher-ink/70 text-sm font-medium hover:bg-teacher-ink/3 transition-colors"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSavingEdit}
                className="px-4 py-2 rounded-xl bg-teacher-chalk text-white text-sm font-semibold hover:bg-teacher-chalkLight disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {isSavingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {t('common.save', 'Save')}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6"
      >
        <div className="flex items-center gap-3 w-full min-w-0">
          <button
            onClick={() => navigate(buildPath(reviewBackTarget))}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-teacher-ink/70 border border-teacher-ink/10 text-sm font-medium hover:bg-teacher-ink/5 hover:text-teacher-ink transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{reviewBackLabel}</span>
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-teacher-ink tracking-tight truncate">{prep.weekLabel}</h1>
            <p className="text-xs text-teacher-ink/40 mt-0.5 truncate">
              {prep.totalMaterials} {t('weeklyPrep.materials', 'materials')}
              {prep.schoolYear && ` · ${prep.schoolYear}`}
            </p>
          </div>

          <div className="flex-shrink-0">
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full justify-end">
          {/* Approve all button */}
          {hasGeneratedMaterials && !allApproved && (
            <button
              onClick={handleApproveAll}
              disabled={isApprovingAll}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium hover:bg-emerald-100 transition-colors disabled:opacity-50"
            >
              {isApprovingAll ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {t('weeklyPrep.approveAll', 'Approve All')}
            </button>
          )}

          <button
            onClick={handleFinalizeWeek}
            disabled={isFinalizingWeek || reviewableMaterialsCount === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm font-medium hover:bg-indigo-100 transition-colors disabled:opacity-50"
          >
            {isFinalizingWeek ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {pendingApprovalCount > 0
              ? t('weeklyPrep.finalizeWithPending', 'Finalize Week ({{count}} left)', { count: pendingApprovalCount })
              : t('weeklyPrep.finalizeWeek', 'Finalize Week')}
          </button>

          {allApproved && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {t('weeklyPrep.allApproved', 'All Approved')}
            </div>
          )}
        </div>
      </motion.div>

      {prep.status === 'GENERATING' && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 relative overflow-hidden rounded-2xl border border-teacher-chalk/20 bg-gradient-to-r from-teacher-chalk/10 via-teacher-sage/10 to-teacher-gold/10 px-4 py-4 sm:px-5"
        >
          <div className="absolute -right-10 -top-10 w-28 h-28 rounded-full bg-white/30 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/90 border border-teacher-chalk/15 flex items-center justify-center shadow-sm">
                <Loader2 className="w-5 h-5 text-teacher-chalk animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-teacher-ink">
                  {t(
                    'weeklyPrep.backgroundNotice.title',
                    'Ollie is generating your full week in the background'
                  )}
                </p>
                <p className="text-xs sm:text-sm text-teacher-ink/70 mt-0.5">
                  {t(
                    'weeklyPrep.backgroundNotice.body',
                    'You can leave now and come back later. We will email you as soon as your lessons are ready to review.'
                  )}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/85 border border-teacher-ink/8 text-teacher-ink/70">
                    <Mail className="w-3.5 h-3.5 text-teacher-chalk" />
                    {t('weeklyPrep.backgroundNotice.emailPill', 'Email notification when ready')}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate(buildPath('/teacher/dashboard'))}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-teacher-chalk border border-teacher-chalk/20 text-xs sm:text-sm font-semibold hover:bg-teacher-chalk/5 transition-colors w-full sm:w-auto"
            >
              <Briefcase className="w-4 h-4" />
              {t('weeklyPrep.backgroundNotice.cta', 'Continue working')}
            </button>
          </div>
        </motion.div>
      )}

      {(pendingApprovalCount > 0 || finalizeError) && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm whitespace-pre-wrap ${
          finalizeError
            ? 'bg-red-50 border-red-200 text-red-700'
            : 'bg-amber-50 border-amber-200 text-amber-800'
        }`}>
          {finalizeError || t('weeklyPrep.pendingReviewBanner', '{{count}} material(s) still need approval before finalizing this week.', { count: pendingApprovalCount })}
        </div>
      )}

      {pageError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {/* Progress bar */}
      {(prep.status === 'GENERATING' || prep.status === 'READY') && (
        <div className="mb-6">
          <WeeklyPrepProgressBar
            totalMaterials={prep.totalMaterials}
            generatedCount={prep.generatedCount}
            failedCount={prep.failedCount}
            status={prep.status}
          />
        </div>
      )}

      {/* Audio Section */}
      {(prep.status === 'APPROVED' || prep.status === 'REVIEWING' || prep.status === 'READY') && (
        <div className="mb-6 bg-white rounded-xl border border-teacher-ink/8 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teacher-terracotta/10 border border-teacher-terracotta/15 flex items-center justify-center">
                <Mic className="w-4 h-4 text-teacher-terracotta" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-teacher-ink">
                  {t('weeklyPrep.audioUpdate', 'Parent Audio Update')}
                </h3>
                <p className="text-xs text-teacher-ink/40">
                  {t('weeklyPrep.audioDescription', 'Auto-generated audio summary for parents')}
                </p>
              </div>
            </div>
            {prep.audioUpdate ? (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                prep.audioUpdate.status === 'READY' || prep.audioUpdate.status === 'PUBLISHED'
                  ? 'bg-emerald-100 text-emerald-700'
                  : prep.audioUpdate.status === 'GENERATING'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-600'
              }`}>
                {prep.audioUpdate.status}
              </span>
            ) : (
              <button
                onClick={handleGenerateAudio}
                disabled={isGeneratingAudio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teacher-terracotta/8 text-teacher-terracotta border border-teacher-terracotta/15 hover:bg-teacher-terracotta/15 transition-colors disabled:opacity-50"
              >
                {isGeneratingAudio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                {isGeneratingAudio
                  ? t('weeklyPrep.generatingAudio', 'Generating...')
                  : t('weeklyPrep.generateAudio', 'Generate Audio')}
              </button>
            )}
          </div>

          {audioProRequired && (
            <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <span>
                {t(
                  'weeklyPrep.audioPlanRequired',
                  'Parent audio updates are not available on your current plan.'
                )}
              </span>
            </div>
          )}

          {prep.audioUpdate && (
            <div className="mt-3">
              {/* Script preview */}
              {prep.audioUpdate.script && (
                <div className="mb-3">
                  <button
                    onClick={() => setShowAudioScript(!showAudioScript)}
                    className="text-xs text-teacher-chalk hover:text-teacher-chalkLight font-medium"
                  >
                    {showAudioScript
                      ? t('weeklyPrep.hideScript', 'Hide script')
                      : t('weeklyPrep.showScript', 'Show script')}
                  </button>
                  {showAudioScript && (
                    <div className="mt-2 p-3 bg-teacher-cream/50 rounded-lg text-sm text-teacher-ink/70 max-h-48 overflow-y-auto whitespace-pre-wrap border border-teacher-ink/5">
                      {prep.audioUpdate.script}
                    </div>
                  )}
                </div>
              )}

              {/* Audio player */}
              {prep.audioUpdate.audioUrl && (
                <audio
                  controls
                  className="w-full h-10"
                  src={prep.audioUpdate.audioUrl}
                />
              )}

              {/* Regenerate */}
              <div className="mt-2 flex justify-end">
                <button
                  onClick={handleGenerateAudio}
                  disabled={isGeneratingAudio}
                  className="flex items-center gap-1 text-xs text-teacher-ink/40 hover:text-teacher-ink/60"
                >
                  <RefreshCw className={`w-3 h-3 ${isGeneratingAudio ? 'animate-spin' : ''}`} />
                  {t('weeklyPrep.regenerateAudio', 'Regenerate')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {viewMode === 'calendar' ? (
        <WeeklyPrepCalendarView
          materialsByDay={materialsByDay}
          onApprove={handleApprove}
          onEdit={handleEdit}
          onRegenerate={handleRegenerate}
          onQuickRevise={handleQuickRevise}
          approvingIds={approvingIds}
          regeneratingIds={regeneratingIds}
        />
      ) : (
        <>
          {/* Day tabs */}
          <div className="flex items-center gap-1 mb-6 bg-teacher-ink/5 rounded-xl p-1">
            <button
              onClick={() => setActiveDay(null)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeDay === null
                  ? 'bg-white text-teacher-ink shadow-sm'
                  : 'text-teacher-ink/50 hover:text-teacher-ink/70'
              }`}
            >
              {t('weeklyPrep.allDays', 'All Days')}
            </button>
            {DAY_TABS.map((tab) => {
              const dayMats = materialsByDay[tab.key] || [];
              const dayApproved = dayMats.filter((m) => m.status === 'APPROVED').length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveDay(tab.key)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors relative ${
                    activeDay === tab.key
                      ? 'bg-white text-teacher-ink shadow-sm'
                      : 'text-teacher-ink/50 hover:text-teacher-ink/70'
                  }`}
                >
                  {t(`weeklyPrep.dayShort.${tab.key}`, tab.label)}
                  {dayMats.length > 0 && dayApproved === dayMats.length && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Day accordions */}
          <motion.div className="space-y-4" layout>
            {Object.entries(visibleDays)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([dayOfWeek, materials]) => (
                <DayAccordion
                  key={dayOfWeek}
                  dayOfWeek={Number(dayOfWeek)}
                  dayDate={materials[0]?.dayDate}
                  materials={materials}
                  onApprove={handleApprove}
                  onEdit={handleEdit}
                  onRegenerate={handleRegenerate}
                  onQuickRevise={handleQuickRevise}
                  approvingIds={approvingIds}
                  regeneratingIds={regeneratingIds}
                />
              ))}
          </motion.div>
        </>
      )}

      {/* Empty state for generating */}
      {prep.status === 'GENERATING' && (!prep.materials || prep.materials.length === 0) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <Loader2 className="w-10 h-10 text-teacher-chalk animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-teacher-ink mb-2">
            {t('weeklyPrep.generatingTitle', 'Planning your week...')}
          </h3>
          <p className="text-sm text-teacher-ink/50">
            {t('weeklyPrep.generatingDescription', 'This usually takes 2-3 minutes. You can leave this page and we will email you when everything is ready.')}
          </p>
        </motion.div>
      )}
      </div>
    </div>
  );
};

export default WeeklyPrepReviewPage;
