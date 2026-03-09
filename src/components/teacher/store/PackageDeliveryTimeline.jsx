import { CheckCircle2, Lock, Loader2, Calendar } from 'lucide-react';

export default function PackageDeliveryTimeline({ schedule, onWeekClick }) {
  if (!schedule || schedule.length === 0) return null;

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex items-center gap-1 min-w-max">
        {schedule.map((week, i) => {
          const isDelivered = week.isDelivered;
          const isLocked = week.isLocked;
          const isCurrent = isDelivered && i === schedule.filter(w => w.isDelivered).length - 1;

          return (
            <div key={week.weekNumber} className="flex items-center">
              {/* Week node */}
              <button
                onClick={() => !isLocked && onWeekClick?.(week.weekNumber)}
                disabled={isLocked}
                className={`
                  relative flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all min-w-[72px]
                  ${isDelivered
                    ? isCurrent
                      ? 'bg-teacher-chalk/10 border-2 border-teacher-chalk'
                      : 'bg-emerald-50 border-2 border-emerald-200'
                    : isLocked
                      ? 'bg-teacher-ink/3 border-2 border-teacher-ink/8 cursor-not-allowed opacity-60'
                      : 'bg-white border-2 border-teacher-ink/8 hover:border-teacher-chalk/30 cursor-pointer'
                  }
                `}
              >
                {isDelivered ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : isLocked ? (
                  <Lock className="w-4 h-4 text-teacher-ink-light" />
                ) : (
                  <Calendar className="w-4 h-4 text-teacher-ink-light" />
                )}
                <span className="text-xs font-semibold text-teacher-ink">
                  W{week.weekNumber}
                </span>
              </button>

              {/* Connector */}
              {i < schedule.length - 1 && (
                <div className={`w-4 h-0.5 ${isDelivered ? 'bg-emerald-300' : 'bg-teacher-ink/10'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
