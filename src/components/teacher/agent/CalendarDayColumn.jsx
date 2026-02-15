import { CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import CalendarMaterialBlock from './CalendarMaterialBlock';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const CalendarDayColumn = ({
  dayOfWeek,
  dayDate,
  materials,
  onMaterialClick,
}) => {
  const { t } = useTranslation('teacher');

  const dayName = t(`weeklyPrep.days.${dayOfWeek}`, DAY_NAMES[dayOfWeek] || `Day ${dayOfWeek + 1}`);
  const dateLabel = dayDate
    ? new Date(dayDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  // Group materials by subject (same as DayAccordion.jsx).
  const bySubject = {};
  for (const m of materials) {
    const subj = m.subject || 'OTHER';
    if (!bySubject[subj]) bySubject[subj] = [];
    bySubject[subj].push(m);
  }

  const totalCount = materials.length;
  const approvedCount = materials.filter((m) => m.status === 'APPROVED').length;
  const allApproved = totalCount > 0 && approvedCount === totalCount;

  return (
    <div className="flex flex-col min-w-0 border-r border-gray-200 last:border-r-0 snap-start">
      <div className={`sticky top-0 z-10 px-3 py-3 border-b border-gray-200 ${
        allApproved ? 'bg-emerald-50/70' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">{dayName}</div>
            {dateLabel && <div className="text-xs text-gray-500">{dateLabel}</div>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {allApproved && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            <div className="text-xs text-gray-500">
              {approvedCount}/{totalCount}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {Object.entries(bySubject).length === 0 ? (
          <div className="text-xs text-gray-400 italic">
            {t('weeklyPrep.noMaterialsForDay', 'No materials for this day.')}
          </div>
        ) : (
          Object.entries(bySubject).map(([subject, subjectMaterials]) => (
            <div key={subject}>
              <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {subject}
              </div>
              <div className="space-y-2">
                {subjectMaterials.map((m) => (
                  <CalendarMaterialBlock
                    key={m.id}
                    material={m}
                    onClick={() => onMaterialClick?.(m)}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CalendarDayColumn;
