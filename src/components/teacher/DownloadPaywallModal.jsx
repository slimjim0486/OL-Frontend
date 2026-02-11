import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Package,
  Star,
  X,
  Check,
  Sparkles,
} from 'lucide-react';

const formatPrice = (cents) => {
  if (typeof cents !== 'number') return '';
  return `$${(cents / 100).toFixed(2)}`;
};

const DownloadPaywallModal = ({
  isOpen,
  onClose,
  contentTitle,
  access,
  requiredProduct,
  prices,
  onPurchase,
  onSubscribe,
  loading = false,
}) => {
  const [plan, setPlan] = useState('annual');
  const [subscriptionTier, setSubscriptionTier] = useState('BASIC'); // 'BASIC' | 'PROFESSIONAL'
  const pdfPrice = prices?.pdf ?? 199;
  const bundlePrice = prices?.bundle ?? 299;

  const isPro = subscriptionTier === 'PROFESSIONAL';
  const monthlyPrice = isPro
    ? (prices?.pro_subscription_monthly ?? 2999)
    : (prices?.subscription_monthly ?? 1499);
  const annualPrice = isPro
    ? (prices?.pro_subscription_annual ?? 23988)
    : (prices?.subscription_annual ?? 11988);

  const savingsPct =
    typeof monthlyPrice === 'number' && typeof annualPrice === 'number' && monthlyPrice > 0
      ? Math.max(0, Math.round((1 - annualPrice / (monthlyPrice * 12)) * 100))
      : null;
  const annualEquivalentMonthly =
    typeof annualPrice === 'number' ? Math.round(annualPrice / 12) : null;

  const pdfDisabled = requiredProduct === 'BUNDLE';
  const pdfOwned = access?.hasPdf;
  const bundleOwned = access?.hasBundle;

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
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-teacher-ink/10 overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-teacher-ink/10 bg-gradient-to-r from-teacher-paper to-white">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-teacher-ink">Download your lesson</h2>
                  <p className="text-sm text-teacher-inkLight mt-1">
                    {contentTitle ? `“${contentTitle}”` : 'Choose a download option'}
                  </p>
                  <p className="text-xs text-teacher-inkLight mt-2">
                    Generation and preview are free. Export/download is paid unless you have a seat subscription.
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

            {/* Options */}
            <div className="p-6 space-y-5">
              {/* PDF Only */}
              <button
                className={`w-full text-left rounded-2xl border-2 p-4 transition relative ${
                  pdfDisabled
                    ? 'border-teacher-ink/10 bg-teacher-paper/40 text-teacher-inkLight cursor-not-allowed'
                    : 'border-teacher-ink/10 hover:border-teacher-ink/30 hover:shadow-sm'
                }`}
                onClick={() => !pdfDisabled && onPurchase?.('PDF')}
                disabled={loading || pdfDisabled || pdfOwned}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-teacher-chalk" />
                    </div>
                    <div>
                      <div className="font-semibold text-teacher-ink">PDF Only</div>
                      <div className="text-xs text-teacher-inkLight">Lesson PDF download</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-teacher-ink">{formatPrice(pdfPrice)}</div>
                    {pdfOwned && <div className="text-xs text-teacher-sage">Already owned</div>}
                  </div>
                </div>
                {pdfDisabled && (
                  <p className="text-xs text-teacher-inkLight mt-2">
                    This download requires the Full Bundle.
                  </p>
                )}
              </button>

              {/* Bundle */}
              <button
                className="w-full text-left rounded-2xl border-2 border-teacher-gold/50 bg-gradient-to-br from-teacher-gold/10 to-transparent p-4 relative hover:shadow-md transition"
                onClick={() => onPurchase?.('BUNDLE')}
                disabled={loading || bundleOwned}
              >
                <span className="absolute -top-3 left-6 px-2 py-0.5 text-[10px] font-bold bg-teacher-gold text-teacher-ink rounded-full shadow">
                  ⭐ BEST VALUE
                </span>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teacher-gold/20 flex items-center justify-center">
                      <Package className="w-5 h-5 text-teacher-gold" />
                    </div>
                    <div>
                      <div className="font-semibold text-teacher-ink">Full Bundle</div>
                      <div className="text-xs text-teacher-inkLight">
                        PDF + Quiz + Answer Key + Flashcards + Infographic + Slides + PowerPoint
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-teacher-ink">{formatPrice(bundlePrice)}</div>
                    {bundleOwned && <div className="text-xs text-teacher-sage">Already owned</div>}
                  </div>
                </div>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-teacher-ink/10" />
                <span className="text-xs text-teacher-inkLight font-semibold">OR</span>
                <div className="flex-1 h-px bg-teacher-ink/10" />
              </div>

              {/* Subscription */}
              <div className="rounded-2xl border-2 border-teacher-chalk/40 p-5 bg-gradient-to-br from-teacher-chalk/5 to-transparent">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-teacher-ink flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teacher-chalk" />
                      Subscription
                    </h3>
                    <p className="text-xs text-teacher-inkLight mt-1">
                      Download everything, anytime. Pro also unlocks Week 2+ calendar planning.
                    </p>
                  </div>
                  <div className="text-xs text-teacher-sage font-semibold">Cancel anytime</div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSubscriptionTier('BASIC')}
                    className={`rounded-xl border-2 px-3 py-2 text-left transition ${
                      subscriptionTier === 'BASIC'
                        ? 'border-teacher-chalk bg-white shadow-sm'
                        : 'border-teacher-ink/10 hover:border-teacher-ink/30'
                    }`}
                    disabled={loading}
                  >
                    <div className="text-xs text-teacher-inkLight">Teacher</div>
                    <div className="text-sm font-semibold text-teacher-ink">Unlimited downloads</div>
                  </button>

                  <button
                    onClick={() => setSubscriptionTier('PROFESSIONAL')}
                    className={`rounded-xl border-2 px-3 py-2 text-left transition ${
                      subscriptionTier === 'PROFESSIONAL'
                        ? 'border-teacher-gold bg-white shadow-sm'
                        : 'border-teacher-ink/10 hover:border-teacher-ink/30'
                    }`}
                    disabled={loading}
                  >
                    <div className="text-xs text-teacher-inkLight">Teacher Pro</div>
                    <div className="text-sm font-semibold text-teacher-ink">Grading + audio</div>
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => { setPlan('monthly'); onSubscribe?.(subscriptionTier, 'monthly'); }}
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
                    onClick={() => { setPlan('annual'); onSubscribe?.(subscriptionTier, 'annual'); }}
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
                  {(
                    subscriptionTier === 'PROFESSIONAL'
                      ? ['Unlimited downloads (all formats)', 'AI grading + batch processing', 'Audio class updates', 'Advanced analytics + handover PDF']
                      : ['Unlimited downloads (all formats)', 'All answer keys + infographics', 'Google Slides + PowerPoint exports']
                  ).map((item) => (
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
