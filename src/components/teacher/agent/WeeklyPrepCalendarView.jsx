import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import CalendarDayColumn from './CalendarDayColumn';
import MaterialDetailSlideOver from './MaterialDetailSlideOver';

const DAYS = [0, 1, 2, 3, 4];

const WeeklyPrepCalendarView = ({
  materialsByDay,
  onApprove,
  onEdit,
  onRegenerate,
  onQuickRevise,
  approvingIds,
  regeneratingIds,
}) => {
  const [selectedId, setSelectedId] = useState(null);

  const dayData = useMemo(() => {
    return DAYS.map((d) => {
      const mats = materialsByDay?.[d] || [];
      return {
        dayOfWeek: d,
        dayDate: mats[0]?.dayDate,
        materials: mats,
      };
    });
  }, [materialsByDay]);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    for (const d of DAYS) {
      const mats = materialsByDay?.[d] || [];
      const found = mats.find((m) => m.id === selectedId);
      if (found) return found;
    }
    return null;
  }, [materialsByDay, selectedId]);

  useEffect(() => {
    // If the selected material disappears (e.g., refresh/reload), close the panel.
    if (selectedId && !selected) setSelectedId(null);
  }, [selected, selectedId]);

  return (
    <>
      <motion.div
        layout
        className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden h-[calc(100dvh-260px)] min-h-[460px]"
      >
        <div className="h-full overflow-x-auto md:overflow-x-hidden overscroll-contain snap-x snap-mandatory">
          <div className="grid h-full grid-flow-col auto-cols-[minmax(280px,1fr)] md:grid-flow-row md:auto-cols-auto md:grid-cols-5">
            {dayData.map((d) => (
              <CalendarDayColumn
                key={d.dayOfWeek}
                dayOfWeek={d.dayOfWeek}
                dayDate={d.dayDate}
                materials={d.materials}
                onMaterialClick={(m) => setSelectedId(m.id)}
              />
            ))}
          </div>
        </div>
      </motion.div>

      <MaterialDetailSlideOver
        isOpen={Boolean(selected)}
        material={selected}
        onClose={() => setSelectedId(null)}
        onApprove={onApprove}
        onEdit={onEdit}
        onRegenerate={onRegenerate}
        onQuickRevise={onQuickRevise}
        isApproving={selected ? approvingIds?.has(selected.id) : false}
        isRegenerating={selected ? regeneratingIds?.has(selected.id) : false}
      />
    </>
  );
};

export default WeeklyPrepCalendarView;
