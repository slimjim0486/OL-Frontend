import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sunrise,
  BookOpen,
  FileText,
  ClipboardCheck,
  HelpCircle,
  Layers,
  Gamepad2,
  Home,
  Users,
} from 'lucide-react';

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

const getStatusDot = (status) => {
  if (status === 'APPROVED') return 'bg-emerald-100 ring-2 ring-emerald-500';
  if (status === 'FAILED') return 'bg-red-100 ring-2 ring-red-500';
  if (status === 'GENERATING' || status === 'REGENERATING') return 'bg-blue-100 ring-2 ring-blue-500 animate-pulse';
  return 'bg-gray-100 ring-2 ring-gray-300';
};

const CalendarMaterialBlock = ({ material, onClick }) => {
  const { t } = useTranslation('teacher');

  const config = TYPE_CONFIG[material.materialType] || TYPE_CONFIG.ACTIVITY;
  const TypeIcon = config.icon;
  const hasDiff = material.differentiatedContent && Object.keys(material.differentiatedContent).length > 0;

  const diffCount = useMemo(() => {
    if (!hasDiff) return 0;
    return Object.entries(material.differentiatedContent || {})
      .filter(([, v]) => Boolean(v))
      .length;
  }, [hasDiff, material.differentiatedContent]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-lg border px-3 py-2 shadow-sm hover:shadow transition-shadow ${config.color}`}
    >
      <div className="flex items-start gap-2">
        <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold">
          <TypeIcon className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">
            {t(`weeklyPrep.materialTypes.${material.materialType}`, config.label)}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {hasDiff && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-white/50 bg-white/40 text-[10px] font-semibold">
              <Users className="w-3 h-3" />
              {diffCount}
            </span>
          )}
          <span className={`w-2.5 h-2.5 rounded-full ${getStatusDot(material.status)}`} />
        </div>
      </div>

      <div className="mt-1.5 text-xs text-gray-900 font-medium line-clamp-2">
        {material.title}
      </div>
    </button>
  );
};

export default CalendarMaterialBlock;

