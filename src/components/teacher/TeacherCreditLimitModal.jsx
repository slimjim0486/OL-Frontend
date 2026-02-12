import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Coins, Crown, Sparkles, X } from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const COPY_BY_MODE = {
  limit_reached: {
    icon: AlertTriangle,
    title: 'Monthly limit reached',
    subtitle: 'You have used all credits for this billing cycle.',
  },
  insufficient: {
    icon: Coins,
    title: 'Not enough credits',
    subtitle: 'This action needs more credits than you currently have.',
  },
  warning: {
    icon: Sparkles,
    title: 'Running low on credits',
    subtitle: 'You can continue, but consider topping up soon.',
  },
};

const TeacherCreditLimitModal = ({
  isOpen,
  onClose,
  creditsUsed = 0,
  creditsTotal = 30,
  creditsNeeded = 0,
  resetDate = null,
  currentTier = 'FREE',
  mode = 'limit_reached',
}) => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  if (!isOpen) return null;

  const copy = COPY_BY_MODE[mode] || COPY_BY_MODE.limit_reached;
  const Icon = copy.icon;
  const creditsRemaining = Math.max(0, creditsTotal - creditsUsed);
  const percentUsed = creditsTotal > 0 ? Math.min(100, Math.round((creditsUsed / creditsTotal) * 100)) : 100;
  const formattedResetDate = resetDate
    ? new Date(resetDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : null;

  const handleManageCredits = () => {
    onClose();
    navigate(buildPath('/teacher/billing?tab=credits'));
  };

  const handleUpgrade = () => {
    onClose();
    navigate(buildPath('/teacher/billing?tab=upgrade'));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-black/5"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-3 top-3 rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-6">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{copy.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{copy.subtitle}</p>

              <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-gray-600">Used</span>
                  <span className="font-medium text-gray-900">
                    {creditsUsed} / {creditsTotal} ({percentUsed}%)
                  </span>
                </div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-gray-600">Remaining</span>
                  <span className="font-medium text-gray-900">{creditsRemaining}</span>
                </div>
                {creditsNeeded > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Needed now</span>
                    <span className="font-medium text-gray-900">{creditsNeeded}</span>
                  </div>
                )}
                {formattedResetDate && (
                  <p className="mt-3 text-xs text-gray-500">Credits reset on {formattedResetDate}</p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <button
                  onClick={handleManageCredits}
                  className="w-full rounded-xl bg-teacher-gold px-4 py-2.5 text-sm font-semibold text-gray-900 hover:bg-teacher-gold/90"
                >
                  Manage Credits
                </button>
                {currentTier === 'FREE' && (
                  <button
                    onClick={handleUpgrade}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <Crown className="h-4 w-4" />
                    Upgrade Plan
                  </button>
                )}
                {mode === 'warning' && (
                  <button
                    onClick={onClose}
                    className="w-full rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
                  >
                    Continue
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TeacherCreditLimitModal;
