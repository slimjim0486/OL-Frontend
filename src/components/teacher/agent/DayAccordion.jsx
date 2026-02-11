import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MaterialCard from './MaterialCard';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const DayAccordion = ({
  dayOfWeek,
  dayDate,
  materials,
  onApprove,
  onEdit,
  onRegenerate,
  onQuickRevise,
  approvingIds,
  regeneratingIds,
}) => {
  const { t } = useTranslation('teacher');
  const [open, setOpen] = useState(true);

  const dayName = t(`weeklyPrep.days.${dayOfWeek}`, DAY_NAMES[dayOfWeek] || `Day ${dayOfWeek + 1}`);
  const dateLabel = dayDate
    ? new Date(dayDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '';

  // Group materials by subject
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
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
      {/* Day header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors"
      >
        <div className={`flex items-center justify-center w-9 h-9 rounded-lg font-bold text-sm ${
          allApproved
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-indigo-100 text-indigo-700'
        }`}>
          {DAY_NAMES[dayOfWeek]?.charAt(0) || 'D'}
        </div>

        <div className="flex-1 text-left">
          <span className="text-sm font-semibold text-gray-800">{dayName}</span>
          {dateLabel && (
            <span className="text-xs text-gray-400 ml-2">{dateLabel}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {allApproved && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          <span className="text-xs text-gray-400">
            {approvedCount}/{totalCount}
          </span>
          {open ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </button>

      {/* Materials */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-gray-100"
          >
            {Object.entries(bySubject).map(([subject, subjectMaterials]) => (
              <div key={subject} className="px-4 py-3">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">
                  {subject}
                </h4>
                <div className="space-y-2">
                  {subjectMaterials.map((material) => (
                    <MaterialCard
                      key={material.id}
                      material={material}
                      onApprove={onApprove}
                      onEdit={onEdit}
                      onRegenerate={onRegenerate}
                      onQuickRevise={onQuickRevise}
                      isApproving={approvingIds?.has(material.id)}
                      isRegenerating={regeneratingIds?.has(material.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DayAccordion;
