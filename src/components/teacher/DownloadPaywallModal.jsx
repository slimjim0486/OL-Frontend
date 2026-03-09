import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Check,
  CalendarClock,
} from 'lucide-react';

const formatPrice = (cents) => {
  if (typeof cents !== 'number') return '';
  return `$${(cents / 100).toFixed(2)}`;
};

const formatResetDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const DownloadPaywallModal = ({
  isOpen,
  onClose,
  contentTitle,
  access,
  prices,
  onSubscribe,
  loading = false,
}) => {
  const [plan, setPlan] = useState('annual');

  const freeMonthlyLimit = access?.freeMonthlyLimit ?? 3;
  const freeDownloadsUsed = access?.freeDownloadsUsed ?? freeMonthlyLimit;
  const freeDownloadsRemaining = access?.freeDownloadsRemaining ?? 0;
  const resetDateLabel = formatResetDate(access?.freeDownloadsResetAt);

  const monthlyPrice = prices?.subscription_monthly ?? 999;
  const annualPrice = prices?.subscription_annual ?? 9599;

  const savingsPct = useMemo(() => {
    if (typeof monthlyPrice !== 'number' || typeof annualPrice !== 'number' || monthlyPrice <= 0) {
      return null;
    }
    return Math.max(0, Math.round((1 - annualPrice / (monthlyPrice * 12)) * 100));
  }, [monthlyPrice, annualPrice]);

  const annualEquivalentMonthly =
    typeof annualPrice === 'number' ? Math.round(annualPrice / 12) : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-teacher-ink/10 overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-teacher-ink/10 bg-gradient-to-r from-teacher-paper to-white">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-teacher-ink">You’ve used your free exports for this month</h2>
                  <p className="text-sm text-teacher-inkLight mt-1">
                    {contentTitle ? `Ready to export “${contentTitle}”` : 'Upgrade to keep your workflow moving'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="rounded-2xl border border-teacher-ink/10 bg-teacher-paper/40 p-4">
                <div className="text-sm text-teacher-inkLight">Free exports this month</div>
                <div className="mt-1 text-2xl font-bold text-teacher-ink">
                  {freeDownloadsUsed} / {freeMonthlyLimit}
                </div>
                <div className="mt-1 text-sm text-teacher-inkLight">
                  {freeDownloadsRemaining > 0
                    ? `${freeDownloadsRemaining} free export${freeDownloadsRemaining === 1 ? '' : 's'} remaining.`
                    : 'No free exports remaining this month.'}
                </div>
                {resetDateLabel && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-teacher-inkLight">
                    <CalendarClock className="w-3.5 h-3.5" />
                    Resets on {resetDateLabel}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border-2 border-teacher-chalk/40 p-5 bg-gradient-to-br from-teacher-chalk/5 to-transparent">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-teacher-ink flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teacher-chalk" />
                      Teacher Unlimited
                    </h3>
                    <p className="text-xs text-teacher-inkLight mt-1">
                      Best once Ollie is part of your regular teaching workflow.
                    </p>
                  </div>
                  <div className="text-xs text-teacher-sage font-semibold">Cancel anytime</div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => { setPlan('monthly'); onSubscribe?.('BASIC', 'monthly'); }}
                    className={`rounded-xl border-2 px-4 py-3 text-left transition ${
                      plan === 'monthly'
                        ? 'border-teacher-chalk bg-white shadow-sm'
                        : 'border-teacher-ink/10 hover:border-teacher-ink/30'
                    }`}
                    disabled={loading}
                  >
                    <div className="text-xs text-teacher-inkLight">Monthly</div>
                    <div className="font-semibold text-teacher-ink">{formatPrice(monthlyPrice)}/mo</div>
                  </button>

                  <button
                    onClick={() => { setPlan('annual'); onSubscribe?.('BASIC', 'annual'); }}
                    className={`rounded-xl border-2 px-4 py-3 text-left transition relative ${
                      plan === 'annual'
                        ? 'border-teacher-chalk bg-white shadow-sm'
                        : 'border-teacher-ink/10 hover:border-teacher-ink/30'
                    }`}
                    disabled={loading}
                  >
                    {typeof savingsPct === 'number' && savingsPct > 0 && (
                      <span className="absolute -top-2 right-3 text-[10px] font-bold bg-teacher-chalk text-white px-2 py-0.5 rounded-full">
                        Save {savingsPct}%
                      </span>
                    )}
                    <div className="text-xs text-teacher-inkLight">Annual</div>
                    <div className="font-semibold text-teacher-ink">{formatPrice(annualPrice)}/yr</div>
                    {typeof annualEquivalentMonthly === 'number' && (
                      <div className="text-[11px] text-teacher-inkLight">
                        {formatPrice(annualEquivalentMonthly)}/mo equivalent
                      </div>
                    )}
                  </button>
                </div>

                <ul className="mt-4 space-y-1 text-xs text-teacher-ink">
                  {[
                    'Unlimited exports across all formats',
                    'PDF, PowerPoint, and Google Drive exports',
                    'No workflow interruptions when you need to export fast',
                    'Keep reviewing, approving, and exporting without limits',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-teacher-sage" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadPaywallModal;
