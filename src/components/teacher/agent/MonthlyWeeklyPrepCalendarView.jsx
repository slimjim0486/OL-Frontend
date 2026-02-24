import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfMonthUTC(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function endOfMonthUTC(date) {
  // day 0 of next month is the last day of this month
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
}

function addDaysUTC(date, days) {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

function addMonthsUTC(date, months) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
}

function startOfWeekUTC(date, weekStartsOn = 1) {
  const day = date.getUTCDay(); // 0=Sun ... 6=Sat
  const diff = (day - weekStartsOn + 7) % 7;
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}

function ymdUTC(date) {
  return date.toISOString().slice(0, 10);
}

function formatMonthLabelUTC(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function formatDayLabelUTC(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

const STATUS_STYLES = {
  GENERATING: 'bg-blue-50 border-blue-200 text-blue-700',
  READY: 'bg-teacher-chalk/8 border-teacher-chalk/20 text-teacher-chalk',
  REVIEWING: 'bg-amber-50 border-amber-200 text-amber-800',
  APPROVED: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  FAILED: 'bg-red-50 border-red-200 text-red-700',
};

const MonthlyWeeklyPrepCalendarView = ({
  preps = [],
  isBusy = false,
  busyWeekKey = null,
  onWeekClick,
  initialMonth,
}) => {
  const [viewMonth, setViewMonth] = useState(() => {
    const base = initialMonth instanceof Date ? initialMonth : new Date();
    return startOfMonthUTC(base);
  });

  const prepByWeekStartKey = useMemo(() => {
    const m = new Map();
    for (const p of preps || []) {
      const iso = String(p?.weekStartDate || '');
      if (!iso) continue;
      const key = iso.slice(0, 10);
      if (!m.has(key)) m.set(key, p);
    }
    return m;
  }, [preps]);

  const todayKey = useMemo(() => ymdUTC(new Date()), []);

  const weeks = useMemo(() => {
    const monthStart = startOfMonthUTC(viewMonth);
    const monthEnd = endOfMonthUTC(viewMonth);
    const firstWeekStart = startOfWeekUTC(monthStart, 1);
    const lastWeekStart = startOfWeekUTC(monthEnd, 1);

    const out = [];
    for (
      let cursor = firstWeekStart;
      cursor.getTime() <= lastWeekStart.getTime();
      cursor = addDaysUTC(cursor, 7)
    ) {
      out.push(cursor);
    }
    return out;
  }, [viewMonth]);

  return (
    <div className="bg-white rounded-2xl border border-teacher-ink/6 shadow-sm shadow-teacher-ink/5 overflow-hidden">
      <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-teacher-ink/6 bg-gradient-to-r from-teacher-cream/50 to-white">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-teacher-ink">Monthly View</div>
          <div className="text-xs text-teacher-ink/45 mt-0.5">
            Click a week to review its plan.
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMonth((d) => addMonthsUTC(d, -1))}
            className="p-2 rounded-xl bg-white border border-teacher-ink/8 hover:bg-teacher-ink/3 transition-colors disabled:opacity-50"
            disabled={isBusy}
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4 text-teacher-ink/60" />
          </button>

          <div className="px-3 py-2 rounded-xl bg-teacher-cream/40 border border-teacher-ink/6 text-sm font-semibold text-teacher-ink">
            {formatMonthLabelUTC(viewMonth)}
          </div>

          <button
            type="button"
            onClick={() => setViewMonth((d) => addMonthsUTC(d, 1))}
            className="p-2 rounded-xl bg-white border border-teacher-ink/8 hover:bg-teacher-ink/3 transition-colors disabled:opacity-50"
            disabled={isBusy}
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4 text-teacher-ink/60" />
          </button>

          <button
            type="button"
            onClick={() => setViewMonth(startOfMonthUTC(new Date()))}
            className="px-3 py-2 rounded-xl bg-white border border-teacher-ink/8 text-xs font-semibold text-teacher-ink/70 hover:bg-teacher-ink/3 transition-colors disabled:opacity-50"
            disabled={isBusy}
          >
            Today
          </button>
        </div>
      </div>

      <div className="divide-y divide-teacher-ink/6">
        {/* Only render weeks that have a generated prep */}
        {weeks.filter((weekStart) => prepByWeekStartKey.has(ymdUTC(weekStart))).length === 0 ? (
          <div className="px-5 py-12 text-center">
            <div className="text-sm text-teacher-ink/40 font-medium">
              No weekly preps in {formatMonthLabelUTC(viewMonth)}
            </div>
            <div className="text-xs text-teacher-ink/30 mt-1">
              Click "Plan My Week" to generate your first prep.
            </div>
          </div>
        ) : (
          weeks
            .filter((weekStart) => prepByWeekStartKey.has(ymdUTC(weekStart)))
            .map((weekStart) => {
              const weekKey = ymdUTC(weekStart);
              const prep = prepByWeekStartKey.get(weekKey);
              const days = [0, 1, 2, 3, 4].map((i) => addDaysUTC(weekStart, i));
              const weekHasToday = days.some((d) => ymdUTC(d) === todayKey);
              const isRowBusy = Boolean(busyWeekKey && busyWeekKey === weekKey);

              const friday = days[4];
              const rangeLabel = `${formatDayLabelUTC(weekStart)} - ${formatDayLabelUTC(friday)}`;

              return (
                <motion.button
                  key={weekKey}
                  type="button"
                  onClick={() => onWeekClick?.({ weekStartDate: weekStart, weekKey, prep })}
                  disabled={isBusy}
                  whileHover={{ scale: 1.003 }}
                  whileTap={{ scale: 0.995 }}
                  className={`w-full text-left px-4 sm:px-5 py-4 transition-colors ${
                    weekHasToday ? 'bg-teacher-sage/[0.06]' : 'bg-white hover:bg-teacher-ink/[0.02]'
                  } disabled:opacity-60`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-semibold text-teacher-ink truncate">
                          {prep.weekLabel || `Week of ${formatDayLabelUTC(weekStart)}`}
                        </div>
                        {weekHasToday && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-teacher-sage/15 text-teacher-sage border border-teacher-sage/20">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-teacher-ink/45 mt-0.5">{rangeLabel}</div>

                      <div className="mt-3 flex items-center gap-2 flex-wrap">
                        {days.map((d) => {
                          const inMonth = d.getUTCMonth() === viewMonth.getUTCMonth();
                          return (
                            <span
                              key={ymdUTC(d)}
                              className={`inline-flex items-center justify-center w-9 h-8 rounded-lg border text-xs font-semibold ${
                                inMonth
                                  ? 'bg-white border-teacher-ink/10 text-teacher-ink/70'
                                  : 'bg-teacher-cream/30 border-teacher-ink/5 text-teacher-ink/30'
                              }`}
                            >
                              {d.getUTCDate()}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          STATUS_STYLES[prep.status] || 'bg-gray-50 border-gray-200 text-gray-700'
                        }`}
                      >
                        {isRowBusy ? 'Opening...' : prep.status}
                      </span>

                      {prep.totalMaterials > 0 && (
                        <span className="text-[11px] text-teacher-ink/35">
                          {prep.generatedCount}/{prep.totalMaterials} materials
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })
        )}
      </div>
    </div>
  );
};

export default MonthlyWeeklyPrepCalendarView;

