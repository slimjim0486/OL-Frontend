import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ThumbsUp,
  Pencil,
  Sparkles,
  RefreshCw,
  Loader2,
  Users,
  CalendarPlus,
  Download,
  Sunrise,
  BookOpen,
  FileText,
  ClipboardCheck,
  HelpCircle,
  Layers,
  Gamepad2,
  Home,
  Check,
} from 'lucide-react';
import WeeklyPrepMaterialContent from './WeeklyPrepMaterialContent';
import teacherAPI from '../../../services/api/teacherAPI';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

// Keep aligned with MaterialCard.jsx TYPE_CONFIG (colors/icons/labels).
const TYPE_CONFIG = {
  WARM_UP: { icon: Sunrise, label: 'Warm-Up', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  LESSON: { icon: BookOpen, label: 'Lesson', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  WORKSHEET: { icon: FileText, label: 'Worksheet', color: 'bg-green-50 text-green-700 border-green-200' },
  EXIT_TICKET: { icon: ClipboardCheck, label: 'Exit Ticket', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  QUIZ: { icon: HelpCircle, label: 'Quiz', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  FLASHCARDS: { icon: Layers, label: 'Flashcards', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ACTIVITY: { icon: Gamepad2, label: 'Activity', color: 'bg-pink-50 text-pink-700 border-pink-200' },
  HOMEWORK: { icon: Home, label: 'Homework', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
};

const STATUS_BADGE = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-500' },
  GENERATING: { label: 'Generating...', color: 'bg-blue-100 text-blue-600' },
  GENERATED: { label: 'Ready', color: 'bg-green-100 text-green-700' },
  APPROVED: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700' },
  EDITED: { label: 'Edited', color: 'bg-blue-100 text-blue-700' },
  REGENERATING: { label: 'Regenerating...', color: 'bg-amber-100 text-amber-600' },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-600' },
};

const DIFF_TABS = [
  { key: 'base', label: 'Base' },
  { key: 'above', label: 'Above' },
  { key: 'onLevel', label: 'On Level' },
  { key: 'below', label: 'Below' },
  { key: 'ellScaffolding', label: 'ELL' },
];

const pad2 = (n) => String(n).padStart(2, '0');
const fmtYmd = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
const addDays = (d, days) => {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
};

const buildGoogleCalendarUrl = ({ title, details, date, location }) => {
  // All-day event: end date is next day (exclusive).
  const start = fmtYmd(date);
  const end = fmtYmd(addDays(date, 1));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Weekly Prep Material',
    details: details || '',
    dates: `${start}/${end}`,
    ...(location ? { location } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const buildIcs = ({ title, details, date, location, url }) => {
  const uid = `weekly-prep-${Date.now()}@orbit-learn`;
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const dtstart = fmtYmd(date);
  const dtend = fmtYmd(addDays(date, 1));
  const esc = (s) =>
    String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Orbit Learn//Weekly Prep//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${dtstart}`,
    `DTEND;VALUE=DATE:${dtend}`,
    `SUMMARY:${esc(title || 'Weekly Prep Material')}`,
    details ? `DESCRIPTION:${esc(details)}` : null,
    location ? `LOCATION:${esc(location)}` : null,
    url ? `URL:${String(url)}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].filter(Boolean).join('\r\n');
};

const MaterialDetailSlideOver = ({
  isOpen,
  material,
  onClose,
  onApprove,
  onEdit,
  onRegenerate,
  onQuickRevise,
  isApproving,
  isRegenerating,
}) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [diffTab, setDiffTab] = useState('base');
  const [isCreatingFullLesson, setIsCreatingFullLesson] = useState(false);
  const [isCheckingExistingLesson, setIsCheckingExistingLesson] = useState(false);
  const [existingFullLessonId, setExistingFullLessonId] = useState(null);
  const [fullLessonProgress, setFullLessonProgress] = useState(null);
  const [fullLessonError, setFullLessonError] = useState('');

  const config = TYPE_CONFIG[material?.materialType] || TYPE_CONFIG.ACTIVITY;
  const statusBadge = STATUS_BADGE[material?.status] || STATUS_BADGE.PENDING;
  const TypeIcon = config.icon;
  const isLessonMaterial = material?.materialType === 'LESSON';
  const materialTypeLabel = t(`weeklyPrep.materialTypes.${material?.materialType}`, config.label);

  const isActionable = material ? ['GENERATED', 'EDITED'].includes(material.status) : false;
  const hasDiff = material?.differentiatedContent && Object.keys(material.differentiatedContent).length > 0;

  const displayContent = useMemo(() => {
    if (!material) return null;
    return diffTab === 'base'
      ? (material.editedContent || material.content)
      : material.differentiatedContent?.[diffTab];
  }, [diffTab, material]);

  useEffect(() => {
    let cancelled = false;

    const checkExistingLesson = async () => {
      if (!isOpen || !material?.id || material.materialType !== 'LESSON') {
        setExistingFullLessonId(null);
        setIsCheckingExistingLesson(false);
        return;
      }

      setIsCheckingExistingLesson(true);
      setExistingFullLessonId(null);

      try {
        const response = await teacherAPI.getLessonFromWeeklyMaterial(material.id);
        if (!cancelled && response?.success && response?.data?.exists && response?.data?.contentId) {
          setExistingFullLessonId(response.data.contentId);
        }
      } catch {
        if (!cancelled) setExistingFullLessonId(null);
      } finally {
        if (!cancelled) setIsCheckingExistingLesson(false);
      }
    };

    checkExistingLesson();

    return () => {
      cancelled = true;
    };
  }, [isOpen, material?.id, material?.materialType]);

  const normalizeSubjectForGeneration = (subject) => {
    const s = String(subject || '').trim().toUpperCase();
    if (!s) return undefined;

    // Keep this conservative; backend expects Subject enum.
    const allowed = new Set([
      'MATH',
      'SCIENCE',
      'ENGLISH',
      'SOCIAL_STUDIES',
      'HISTORY',
      'GEOGRAPHY',
      'PHYSICAL_EDUCATION',
      'HEALTH',
      'COMPUTER_SCIENCE',
      'READING',
      'FOREIGN_LANGUAGE',
      'ECONOMICS',
      'DRAMA',
      'ENVIRONMENTAL_STUDIES',
      'ART',
      'MUSIC',
      'OTHER',
    ]);

    if (allowed.has(s)) return s;
    if (s === 'ELA') return 'ENGLISH';
    if (s === 'LANGUAGE_ARTS') return 'ENGLISH';
    return undefined;
  };

  const buildAdditionalContextForFullLesson = () => {
    if (!material) return undefined;

    const planCtx = material.planContext || {};
    const topic = planCtx?.topic || '';
    const standards = Array.isArray(planCtx?.standards) ? planCtx.standards : [];
    const notes = planCtx?.notes || '';

    const payload = {
      weeklyPrep: {
        dayDate: material.dayDate,
        dayOfWeek: material.dayOfWeek,
        subject: material.subject,
        materialType: material.materialType,
        title: material.title,
        description: material.description,
        planContext: { topic, standards, notes },
        // Use the currently selected diff tab as a reference (base/above/below/ELL).
        seedMaterial: displayContent,
        differentiation: diffTab,
      },
    };

    let s = '';
    try {
      s = JSON.stringify(payload, null, 2);
    } catch {
      s = String(payload);
    }

    // Backend caps additionalContext at 7000 chars.
    const max = 6500;
    if (s.length <= max) return s;
    return `${s.slice(0, max)}\n... (truncated)`;
  };

  const buildWeeklyMaterialGenerationPayload = () => {
    if (!material) return null;

    const planCtx = material.planContext || {};
    const topic = planCtx?.topic || material.title;
    const standards = Array.isArray(planCtx?.standards) ? planCtx.standards : [];
    const notes = planCtx?.notes || '';
    const subject = normalizeSubjectForGeneration(material.subject);

    return {
      materialId: material.id,
      materialType: material.materialType,
      title: material.title,
      topic,
      subject,
      standards,
      notes,
      seedMaterial: displayContent,
      differentiation: diffTab,
    };
  };

  const handleCreateFullLesson = async () => {
    if (!material || isCreatingFullLesson) return;

    if (isLessonMaterial && existingFullLessonId) {
      navigate(buildPath(`/teacher/content/${existingFullLessonId}`));
      return;
    }

    setIsCreatingFullLesson(true);
    setFullLessonProgress(null);
    setFullLessonError('');

    try {
      if (isLessonMaterial) {
        const planCtx = material.planContext || {};
        const topic = planCtx?.topic || material.title;
        const subject = normalizeSubjectForGeneration(material.subject);
        const additionalContext = buildAdditionalContextForFullLesson();

        const result = await teacherAPI.generateFullLesson(
          {
            topic,
            subject,
            lessonType: 'full',
            includeActivities: true,
            includeAssessment: true,
            includeQuiz: true,
            includeFlashcards: true,
            includeInfographic: false,
            additionalContext,
          },
          (progress) => setFullLessonProgress(progress)
        );

        if (!result?.success || !result?.data?.lesson) {
          throw new Error(result?.error || 'Failed to generate full lesson');
        }

        const saveResponse = await teacherAPI.createContent({
          title: result.data.lesson?.title || topic,
          description:
            result.data.lesson?.summary
            || `Generated from Weekly Prep: ${material.title}`,
          subject,
          contentType: 'LESSON',
          lessonContent: result.data.lesson,
          quizContent: result.data.quiz || undefined,
          flashcardContent: result.data.flashcards || undefined,
          infographicUrl: result.data.infographic?.imageUrl || undefined,
          sourceType: 'TEXT',
          extractedText: `weekly_prep_material_id:${material.id}`,
        });

        if (!saveResponse?.success || !saveResponse?.data?.id) {
          throw new Error(saveResponse?.error || 'Failed to save lesson');
        }

        setExistingFullLessonId(saveResponse.data.id);
        navigate(buildPath(`/teacher/content/${saveResponse.data.id}`));
      } else {
        const payload = buildWeeklyMaterialGenerationPayload();
        if (!payload) throw new Error('Missing material context');

        setFullLessonProgress({
          step: 'generating',
          message: `Generating ${materialTypeLabel}...`,
          progress: 35,
        });

        const generated = await teacherAPI.generateFromWeeklyMaterial(payload);
        const createdId = generated?.data?.id;
        if (!generated?.success || !createdId) {
          throw new Error(generated?.error || `Failed to generate ${materialTypeLabel}`);
        }

        setFullLessonProgress({
          step: 'completed',
          message: `${materialTypeLabel} ready. Opening in My Content...`,
          progress: 100,
        });
        navigate(buildPath(`/teacher/content/${createdId}`));
      }
    } catch (err) {
      setFullLessonError(err?.message || 'Failed to generate content.');
    } finally {
      setIsCreatingFullLesson(false);
    }
  };

  const eventDate = useMemo(() => {
    if (!material?.dayDate) return new Date();
    const d = new Date(material.dayDate);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [material?.dayDate]);

  const materialDeepLink = useMemo(() => {
    if (!material) return '';

    try {
      const origin = window.location.origin;
      const current = new URL(window.location.href);
      const prepId = material.weeklyPrepId;
      const targetPath = prepId
        ? buildPath(`/teacher/agent/weekly-prep/${prepId}`)
        : `${current.pathname}${current.search}`;
      const targetUrl = new URL(targetPath, origin);
      if (material.id) targetUrl.searchParams.set('materialId', material.id);
      return targetUrl.toString();
    } catch {
      return '';
    }
  }, [buildPath, material]);

  const eventDetails = useMemo(() => {
    if (!material) return '';

    return [
      material.subject ? `Subject: ${material.subject}` : null,
      material.materialType ? `Type: ${material.materialType}` : null,
      materialDeepLink ? `Open in Orbit Learn: ${materialDeepLink}` : null,
    ].filter(Boolean).join('\n');
  }, [material, materialDeepLink]);

  const googleHref = useMemo(() => {
    if (!material) return '#';
    return buildGoogleCalendarUrl({
      title: material.title,
      details: eventDetails,
      date: eventDate,
      location: materialDeepLink || undefined,
    });
  }, [eventDate, eventDetails, material, materialDeepLink]);

  const downloadIcs = () => {
    if (!material) return;
    const ics = buildIcs({
      title: material.title,
      details: eventDetails,
      date: eventDate,
      location: materialDeepLink || undefined,
      url: materialDeepLink || undefined,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(material.title || 'weekly-prep').slice(0, 80).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && material && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            className="absolute right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl border-l border-gray-200 flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            role="dialog"
            aria-modal="true"
          >
            <div className="px-5 py-4 border-b border-gray-100 bg-white">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-gray-900 break-words">
                    {material.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-gray-500">
                      {material.subject || t('weeklyPrep.unknownSubject', 'Unknown subject')}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.color}`}>
                      <TypeIcon className="w-3.5 h-3.5" />
                      {t(`weeklyPrep.materialTypes.${material.materialType}`, config.label)}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge.color}`}>
                      {material.status === 'APPROVED' && <Check className="w-3 h-3 inline mr-0.5" />}
                      {t(`weeklyPrep.status.${material.status}`, statusBadge.label)}
                    </span>
                    {material.dayDate && (
                      <span className="text-xs text-gray-400">
                        {new Date(material.dayDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label={t('common.close', 'Close')}
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <a
                  href={googleHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Add to Google Calendar
                </a>
                <button
                  type="button"
                  onClick={downloadIcs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .ics
                </button>

                <button
                  type="button"
                  onClick={handleCreateFullLesson}
                  disabled={isCreatingFullLesson || isCheckingExistingLesson || !material}
                  className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white border border-indigo-700 text-xs font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60"
                  title={
                    isLessonMaterial && existingFullLessonId
                      ? t('weeklyPrep.viewFullLessonHint', 'Open the previously generated full lesson')
                      : isLessonMaterial
                        ? t('weeklyPrep.createFullLessonHint', 'Creates a full lesson in My Content for PDF/PPTX export')
                        : `Generate a custom ${materialTypeLabel} in My Content`
                  }
                >
                  {isCheckingExistingLesson || isCreatingFullLesson ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    isLessonMaterial ? <BookOpen className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />
                  )}
                  {isCheckingExistingLesson
                    ? t('weeklyPrep.checkingFullLesson', 'Checking...')
                    : isLessonMaterial && existingFullLessonId
                      ? t('weeklyPrep.viewFullLesson', 'View Full Lesson')
                      : isLessonMaterial
                        ? t('weeklyPrep.createFullLesson', 'Create Full Lesson')
                        : `Generate ${materialTypeLabel}`}
                </button>
              </div>

              {(fullLessonProgress?.message || fullLessonError) && (
                <div className="mt-3">
                  {fullLessonError ? (
                    <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                      {fullLessonError}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                      {fullLessonProgress?.message || t('weeklyPrep.creatingLesson', 'Creating your lesson...')}
                    </div>
                  )}
                </div>
              )}
            </div>

            {hasDiff && (
              <div className="flex items-center gap-1 px-5 py-2 border-b border-gray-100 bg-gray-50/50 overflow-x-auto">
                <Users className="w-3.5 h-3.5 text-gray-400 mr-1 flex-shrink-0" />
                {DIFF_TABS.map((tab) => {
                  const hasContent = tab.key === 'base' || material.differentiatedContent?.[tab.key];
                  if (!hasContent) return null;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setDiffTab(tab.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        diffTab === tab.key
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {t(`weeklyPrep.diff.${tab.key}`, tab.label)}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
              {material.status === 'PENDING' || material.status === 'GENERATING' ? (
                <div className="flex items-center gap-2 text-sm text-gray-400 py-10 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('weeklyPrep.generatingMaterial', 'Generating...')}
                </div>
              ) : material.status === 'FAILED' ? (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                  {t('weeklyPrep.failedMessage', 'This material failed to generate. Try regenerating it.')}
                </p>
              ) : displayContent ? (
                <div className="text-sm text-gray-800 leading-relaxed">
                  <WeeklyPrepMaterialContent
                    materialType={material.materialType}
                    content={displayContent}
                    compact={false}
                    showRawFallback={true}
                  />
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">
                  {t('weeklyPrep.noContent', 'No content available for this version.')}
                </p>
              )}
            </div>

            {(isActionable || material.status === 'FAILED') && (
              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/30 flex items-center gap-2 justify-end">
                {isActionable && (
                  <>
                    <button
                      type="button"
                      onClick={() => onApprove?.(material.id)}
                      disabled={isApproving}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium hover:bg-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsUp className="w-3.5 h-3.5" />}
                      {t('agent.actions.approve', 'Approve')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { onClose?.(); onEdit?.(material); }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium hover:bg-blue-100 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {t('agent.actions.edit', 'Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickRevise?.(material)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 text-xs font-medium hover:bg-violet-100 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {t('weeklyPrep.reviseWithAI', 'Revise w/ AI')}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onRegenerate?.(material.id)}
                  disabled={isRegenerating}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  {isRegenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  {t('agent.actions.regenerate', 'Regenerate')}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MaterialDetailSlideOver;
