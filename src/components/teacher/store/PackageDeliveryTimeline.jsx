import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Clock } from 'lucide-react';

export default function PackageDeliveryTimeline({ schedule, onWeekClick }) {
  if (!schedule || schedule.length === 0) return null;

  const deliveredCount = schedule.filter(w => w.isDelivered).length;
  const totalCount = schedule.length;
  const progressPercent = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Progress summary */}
      <div className="flex items-center justify-between">
        <span className="text-base text-teacher-ink-light font-medium">
          {deliveredCount} of {totalCount} weeks delivered
        </span>
        <span className="text-base font-bold text-teacher-chalk">{progressPercent}%</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-teacher-ink/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>

      {/* Week chips */}
      <div className="overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex items-center gap-2 min-w-max">
          {schedule.map((week, i) => {
            const isDelivered = week.isDelivered;
            const isLocked = week.isLocked;
            const isCurrent = isDelivered && i === deliveredCount - 1;

            return (
              <button
                key={week.weekNumber}
                onClick={() => !isLocked && onWeekClick?.(week.weekNumber)}
                disabled={isLocked}
                className={`
                  flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl transition-all min-w-[76px]
                  ${isCurrent
                    ? 'bg-teacher-chalk text-white border-2 border-teacher-chalk-dark shadow-[0_2px_0_#1E4035]'
                    : isDelivered
                      ? 'bg-teacher-sage/10 border-2 border-teacher-sage/25 hover:border-teacher-sage/40 cursor-pointer'
                      : isLocked
                        ? 'bg-teacher-ink/3 border-2 border-teacher-ink/6 cursor-not-allowed opacity-50'
                        : 'bg-white border-2 border-teacher-ink/8 hover:border-teacher-chalk/30 cursor-pointer'
                  }
                `}
              >
                {isCurrent ? (
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
                  </span>
                ) : isDelivered ? (
                  <CheckCircle2 className="w-5 h-5 text-teacher-sage" />
                ) : isLocked ? (
                  <Lock className="w-5 h-5 text-teacher-ink-light/40" />
                ) : (
                  <Clock className="w-5 h-5 text-teacher-ink-light" />
                )}
                <span className={`text-sm font-bold ${
                  isCurrent ? 'text-white' : isDelivered ? 'text-teacher-ink' : 'text-teacher-ink-light'
                }`}>
                  W{week.weekNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
