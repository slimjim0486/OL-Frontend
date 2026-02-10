import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  X,
  ThumbsUp,
  Pencil,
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

const buildGoogleCalendarUrl = ({ title, details, date }) => {
  // All-day event: end date is next day (exclusive).
  const start = fmtYmd(date);
  const end = fmtYmd(addDays(date, 1));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Weekly Prep Material',
    details: details || '',
    dates: `${start}/${end}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const buildIcs = ({ title, details, date }) => {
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
  isApproving,
  isRegenerating,
}) => {
  const { t } = useTranslation('teacher');
  const [diffTab, setDiffTab] = useState('base');

  const config = TYPE_CONFIG[material?.materialType] || TYPE_CONFIG.ACTIVITY;
  const statusBadge = STATUS_BADGE[material?.status] || STATUS_BADGE.PENDING;
  const TypeIcon = config.icon;

  const isActionable = material ? ['GENERATED', 'EDITED'].includes(material.status) : false;
  const hasDiff = material?.differentiatedContent && Object.keys(material.differentiatedContent).length > 0;

  const displayContent = useMemo(() => {
    if (!material) return null;
    return diffTab === 'base'
      ? (material.editedContent || material.content)
      : material.differentiatedContent?.[diffTab];
  }, [diffTab, material]);

  const eventDate = useMemo(() => {
    if (!material?.dayDate) return new Date();
    const d = new Date(material.dayDate);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [material?.dayDate]);

  const googleHref = useMemo(() => {
    if (!material) return '#';
    const details = [
      material.subject ? `Subject: ${material.subject}` : null,
      material.materialType ? `Type: ${material.materialType}` : null,
    ].filter(Boolean).join('\n');
    return buildGoogleCalendarUrl({ title: material.title, details, date: eventDate });
  }, [eventDate, material]);

  const downloadIcs = () => {
    if (!material) return;
    const details = [
      material.subject ? `Subject: ${material.subject}` : null,
      material.materialType ? `Type: ${material.materialType}` : null,
    ].filter(Boolean).join('\n');
    const ics = buildIcs({ title: material.title, details, date: eventDate });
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
              </div>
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
