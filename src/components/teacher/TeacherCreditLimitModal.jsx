import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  AlertTriangle,
  Sparkles,
  Zap,
  Crown,
  X,
  ArrowRight,
  Clock,
  Coins,
  TrendingUp,
  Gift,
  Star,
  CheckCircle2,
} from 'lucide-react';

/**
 * Credit Pack options for quick purchase
 */
const CREDIT_PACKS = [
  { credits: 100, price: 4.99, popular: false },
  { credits: 300, price: 12.99, popular: true, savings: 13 },
  { credits: 500, price: 19.99, popular: false, savings: 20 },
];

/**
 * Subscription upgrade options
 */
const UPGRADE_OPTIONS = [
  {
    tier: 'BASIC',
    name: 'Teacher Plus',
    price: 9.99,
    credits: 500,
    highlight: 'Most Popular',
  },
  {
    tier: 'PROFESSIONAL',
    name: 'Teacher Pro',
    price: 24.99,
    credits: 2000,
    highlight: 'Best Value',
    recommended: true,
  },
];

// Animated floating coin component
const FloatingCoin = ({ delay, x }) => (
  <motion.div
    className="absolute pointer-events-none"
    style={{ left: `${x}%` }}
    initial={{ y: 0, opacity: 0, scale: 0.5 }}
    animate={{
      y: [-10, -60],
      opacity: [0, 1, 1, 0],
      scale: [0.5, 1, 1, 0.8],
      rotate: [0, 15, -15, 0],
    }}
    transition={{
      duration: 3,
      delay,
      repeat: Infinity,
      ease: 'easeOut',
    }}
  >
    <Coins className="w-4 h-4 text-teacher-gold/60" />
  </motion.div>
);

// Animated progress ring
const CreditMeter = ({ percent, isOverLimit }) => {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (Math.min(percent, 100) / 100) * circumference;

  return (
    <div className="relative w-28 h-28">
      {/* Background ring */}
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-teacher-ink/5"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="url(#creditGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
          style={{ strokeDasharray: circumference }}
        />
        <defs>
          <linearGradient id="creditGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            {isOverLimit ? (
              <>
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#F97316" />
              </>
            ) : percent >= 90 ? (
              <>
                <stop offset="0%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#FBBF24" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#F5D06D" />
                <stop offset="100%" stopColor="#5B8FB9" />
              </>
            )}
          </linearGradient>
        </defs>
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className={`text-2xl font-bold ${
            isOverLimit ? 'text-red-500' : percent >= 90 ? 'text-orange-500' : 'text-teacher-ink'
          }`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.5 }}
        >
          {percent}%
        </motion.span>
        <span className="text-[10px] text-teacher-inkLight uppercase tracking-wider">used</span>
      </div>
    </div>
  );
};

// Credit pack card with hover animation
const CreditPackCard = ({ pack, onClick, index }) => (
  <motion.button
    onClick={onClick}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 + index * 0.1 }}
    whileHover={{ y: -4, scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className={`relative flex flex-col items-center p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-shadow ${
      pack.popular
        ? 'border-teacher-gold bg-gradient-to-b from-teacher-gold/10 to-teacher-gold/5 shadow-lg shadow-teacher-gold/10'
        : 'border-teacher-ink/10 bg-white hover:border-teacher-ink/20 hover:shadow-md'
    }`}
  >
    {pack.popular && (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 0.6 }}
        className="absolute -top-2.5 sm:-top-3 left-1/2 -translate-x-1/2"
      >
        <span className="flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[8px] sm:text-[10px] font-bold text-teacher-ink bg-teacher-gold rounded-full shadow-sm">
          <Star className="w-2 h-2 sm:w-3 sm:h-3" fill="currentColor" />
          POPULAR
        </span>
      </motion.div>
    )}

    <div className="flex items-baseline gap-0.5 mb-0.5 sm:mb-1">
      <span className="text-xl sm:text-3xl font-bold text-teacher-ink">{pack.credits}</span>
    </div>
    <span className="text-[10px] sm:text-xs text-teacher-inkLight mb-1 sm:mb-2">credits</span>

    <div className="flex items-baseline">
      <span className="text-sm sm:text-lg font-bold text-teacher-chalk">${pack.price}</span>
    </div>

    {pack.savings && (
      <span className="mt-1 sm:mt-1.5 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[10px] font-semibold text-teacher-sage bg-teacher-sage/10 rounded-full">
        Save {pack.savings}%
      </span>
    )}
  </motion.button>
);

// Upgrade plan card
const UpgradePlanCard = ({ plan, onClick, index }) => (
  <motion.button
    onClick={onClick}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: 0.5 + index * 0.1 }}
    whileHover={{ x: 4 }}
    whileTap={{ scale: 0.99 }}
    className={`relative w-full flex items-center justify-between p-2.5 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all ${
      plan.recommended
        ? 'border-teacher-plum bg-gradient-to-r from-teacher-plum/5 to-transparent'
        : 'border-teacher-ink/10 bg-white hover:border-teacher-ink/20'
    }`}
  >
    <div className="flex items-center gap-2 sm:gap-3">
      <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 ${
        plan.recommended
          ? 'bg-teacher-plum/10'
          : 'bg-teacher-chalk/10'
      }`}>
        {plan.recommended ? (
          <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-plum" />
        ) : (
          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-teacher-chalk" />
        )}
      </div>
      <div className="text-left">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-semibold text-teacher-ink">{plan.name}</span>
          {plan.highlight && (
            <span className={`px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[9px] font-bold rounded ${
              plan.recommended
                ? 'text-white bg-teacher-plum'
                : 'text-teacher-chalk bg-teacher-chalk/10'
            }`}>
              {plan.highlight}
            </span>
          )}
        </div>
        <span className="text-[10px] sm:text-xs text-teacher-inkLight">
          {plan.credits.toLocaleString()} credits/mo
        </span>
      </div>
    </div>

    <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
      <div className="text-right">
        <span className="text-sm sm:text-lg font-bold text-teacher-ink">${plan.price}</span>
        <span className="text-[10px] sm:text-xs text-teacher-inkLight">/mo</span>
      </div>
      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teacher-inkLight" />
    </div>
  </motion.button>
);

/**
 * Teacher Credit Limit Modal Component
 *
 * A beautifully designed modal that appears when teachers:
 * - Exceed their monthly credit limit (100%+)
 * - Try to perform an operation they can't afford
 * - Are running low on credits (warning mode)
 */
const TeacherCreditLimitModal = ({
  isOpen,
  onClose,
  creditsUsed = 0,
  creditsTotal = 100,
  creditsNeeded = 0,
  resetDate = null,
  currentTier = 'FREE',
  mode = 'limit_reached', // 'limit_reached' | 'insufficient' | 'warning'
}) => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setShowContent(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const percentUsed = creditsTotal > 0 ? Math.round((creditsUsed / creditsTotal) * 100) : 100;
  const creditsRemaining = Math.max(0, creditsTotal - creditsUsed);
  const isOverLimit = percentUsed >= 100;
  const isLimitReached = mode === 'limit_reached' || isOverLimit;
  const isInsufficient = mode === 'insufficient';

  // Format reset date
  const formattedResetDate = resetDate
    ? new Date(resetDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
      })
    : 'the 1st of next month';

  const handleBuyCredits = () => {
    onClose();
    navigate(buildPath('/teacher/billing?tab=credits'));
  };

  const handleUpgrade = () => {
    onClose();
    navigate(buildPath('/teacher/billing?tab=upgrade'));
  };

  // Modal header content based on mode
  const headerContent = {
    limit_reached: {
      icon: AlertTriangle,
      iconBg: 'bg-gradient-to-br from-red-100 to-orange-100',
      iconColor: 'text-red-500',
      title: "You've Hit Your Limit",
      subtitle: "Your monthly credits are all used up",
    },
    insufficient: {
      icon: Zap,
      iconBg: 'bg-gradient-to-br from-orange-100 to-amber-100',
      iconColor: 'text-orange-500',
      title: 'Not Enough Credits',
      subtitle: `This action needs ${creditsNeeded} credits`,
    },
    warning: {
      icon: Sparkles,
      iconBg: 'bg-gradient-to-br from-teacher-gold/20 to-teacher-chalk/20',
      iconColor: 'text-teacher-gold',
      title: 'Running Low on Credits',
      subtitle: `Only ${creditsRemaining} credits remaining`,
    },
  };

  const header = headerContent[mode] || headerContent.limit_reached;
  const HeaderIcon = header.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          {/* Backdrop with subtle pattern */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-teacher-ink/70 backdrop-blur-sm"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.03) 1px, transparent 0)`,
              backgroundSize: '24px 24px',
            }}
          />

          {/* Floating coins animation */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[15, 35, 55, 75, 85].map((x, i) => (
              <FloatingCoin key={i} delay={i * 0.6} x={x} />
            ))}
          </div>

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Card with paper texture effect */}
            <div className="relative bg-teacher-paper rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh]">
              {/* Decorative torn paper edge effect at top */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teacher-chalk via-teacher-gold to-teacher-sage z-10" />

              {/* Close button */}
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white shadow-sm transition-colors"
              >
                <X className="w-4 h-4 text-teacher-inkLight" />
              </motion.button>

              {/* Scrollable content wrapper */}
              <div className="overflow-y-auto flex-1 overscroll-contain p-5 sm:p-6 pt-7 sm:pt-8">
                {/* Header section with icon and meter - horizontal on mobile */}
                <div className="flex flex-col sm:flex-col items-center mb-4 sm:mb-6">
                  {/* Mobile: Horizontal layout with icon, title, and meter side by side */}
                  <div className="flex sm:flex-col items-center sm:items-center gap-3 sm:gap-0 w-full sm:w-auto">
                    {/* Animated icon */}
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', delay: 0.1 }}
                      className={`w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl ${header.iconBg} flex items-center justify-center sm:mb-4 shadow-lg flex-shrink-0`}
                    >
                      <HeaderIcon className={`w-6 h-6 sm:w-8 sm:h-8 ${header.iconColor}`} />
                    </motion.div>

                    {/* Title and subtitle */}
                    <div className="flex-1 sm:flex-none text-left sm:text-center">
                      <motion.h2
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg sm:text-2xl font-bold text-teacher-ink mb-0.5 sm:mb-1"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {header.title}
                      </motion.h2>

                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-xs sm:text-sm text-teacher-inkLight"
                      >
                        {header.subtitle}
                      </motion.p>
                    </div>
                  </div>
                </div>

                {/* Credit meter and stats - side by side on mobile */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-row sm:flex-col items-center justify-center gap-4 sm:gap-0 mb-4 sm:mb-6"
                >
                  {/* Smaller meter on mobile */}
                  <div className="scale-75 sm:scale-100 -my-2 sm:my-0">
                    <CreditMeter percent={percentUsed} isOverLimit={isOverLimit} />
                  </div>

                  {/* Credit stats - vertical on mobile, horizontal on desktop */}
                  <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-8 text-center sm:mt-6">
                    <div className="flex sm:block items-center gap-2 sm:gap-0">
                      <p className="text-lg sm:text-2xl font-bold text-teacher-ink">{creditsUsed}</p>
                      <p className="text-[10px] sm:text-xs text-teacher-inkLight">Used</p>
                    </div>
                    <div className="hidden sm:block w-px bg-teacher-ink/10" />
                    <div className="flex sm:block items-center gap-2 sm:gap-0">
                      <p className="text-lg sm:text-2xl font-bold text-teacher-ink">{creditsTotal}</p>
                      <p className="text-[10px] sm:text-xs text-teacher-inkLight">Monthly</p>
                    </div>
                    <div className="hidden sm:block w-px bg-teacher-ink/10" />
                    <div className="flex sm:block items-center gap-2 sm:gap-0">
                      <p className={`text-lg sm:text-2xl font-bold ${creditsRemaining === 0 ? 'text-red-500' : 'text-teacher-sage'}`}>
                        {creditsRemaining}
                      </p>
                      <p className="text-[10px] sm:text-xs text-teacher-inkLight">Left</p>
                    </div>
                  </div>
                </motion.div>

                {/* Divider with label */}
                <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-5">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-teacher-ink/10 to-transparent" />
                  <span className="text-[10px] sm:text-xs font-medium text-teacher-inkLight uppercase tracking-wider">
                    Get More Credits
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-teacher-ink/10 to-transparent" />
                </div>

                {/* Credit Packs */}
                <div className="mb-3 sm:mb-5">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3">
                    <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teacher-gold" />
                    <h3 className="text-xs sm:text-sm font-semibold text-teacher-ink">Instant Credit Packs</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {CREDIT_PACKS.map((pack, index) => (
                      <CreditPackCard
                        key={pack.credits}
                        pack={pack}
                        onClick={handleBuyCredits}
                        index={index}
                      />
                    ))}
                  </div>
                </div>

                {/* Upgrade Options (only for FREE tier) */}
                {currentTier === 'FREE' && (
                  <div className="mb-3 sm:mb-5">
                    <div className="flex items-center gap-2 mb-2 sm:mb-3">
                      <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teacher-plum" />
                      <h3 className="text-xs sm:text-sm font-semibold text-teacher-ink">Upgrade Your Plan</h3>
                      <span className="ml-auto flex items-center gap-1 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-medium text-teacher-plum bg-teacher-plum/10 rounded-full">
                        <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        7-day trial
                      </span>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      {UPGRADE_OPTIONS.map((plan, index) => (
                        <UpgradePlanCard
                          key={plan.tier}
                          plan={plan}
                          onClick={handleUpgrade}
                          index={index}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Reset date info */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-3 px-3 sm:px-4 bg-teacher-ink/5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs text-teacher-inkLight"
                >
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>
                    Credits reset on <span className="font-medium text-teacher-ink">{formattedResetDate}</span>
                  </span>
                </motion.div>

                {/* Actions - sticky at bottom */}
                <div className="mt-4 sm:mt-5 space-y-2 sticky bottom-0 bg-teacher-paper pt-2 -mx-5 sm:-mx-6 px-5 sm:px-6 pb-1">
                  <motion.button
                    onClick={handleBuyCredits}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 sm:py-3.5 px-4 bg-gradient-to-r from-teacher-gold via-teacher-gold to-teacher-chalk text-teacher-ink font-semibold rounded-xl shadow-lg shadow-teacher-gold/20 hover:shadow-xl hover:shadow-teacher-gold/30 transition-shadow flex items-center justify-center gap-2 text-sm sm:text-base"
                  >
                    <Coins className="w-4 h-4 sm:w-5 sm:h-5" />
                    Buy Credits Now
                  </motion.button>

                  {!isLimitReached && (
                    <button
                      onClick={onClose}
                      className="w-full py-2 sm:py-2.5 px-4 text-teacher-inkLight hover:text-teacher-ink transition-colors text-xs sm:text-sm font-medium"
                    >
                      Continue with {creditsRemaining} credit{creditsRemaining !== 1 ? 's' : ''}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TeacherCreditLimitModal;
