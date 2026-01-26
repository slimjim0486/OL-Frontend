import React from 'react';
import { Zap } from 'lucide-react';

const CreditMeter = ({ used, total }) => {
  const safeTotal = total || 0;
  const safeUsed = used || 0;
  const percent = safeTotal > 0 ? Math.min(100, (safeUsed / safeTotal) * 100) : 0;

  return (
    <div className="bg-white/90 border border-teacher-ink/10 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-teacher-gold/10 flex items-center justify-center">
          <Zap className="w-5 h-5 text-teacher-gold" />
        </div>
        <div>
          <p className="text-sm font-semibold text-teacher-ink">Credits</p>
          <p className="text-xs text-teacher-inkLight">
            {safeUsed}/{safeTotal} used
          </p>
        </div>
      </div>
      <div className="flex-1">
        <div className="h-2 bg-teacher-ink/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teacher-chalk to-teacher-gold"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default CreditMeter;
