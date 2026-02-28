import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  Loader2, CheckCircle2, AlertCircle, Clock, Package,
  ChevronRight, Repeat, BookOpen, Star, Crown, Sun,
  ClipboardCheck, Calendar, Shield, Target, FileBarChart, MessageSquare,
} from 'lucide-react';

// ─── Status configuration ────────────────────────────────────────────────────
const STATUS_CONFIG = {
  PENDING: { label: 'Processing', pulse: false },
  PAID: { label: 'Queued', pulse: false },
  GENERATING: { label: 'Generating', pulse: true },
  PARTIAL: { label: 'In Progress', pulse: true },
  READY: { label: 'Ready to Review', pulse: false },
  COMPLETED: { label: 'Completed', pulse: false },
  FAILED: { label: 'Failed', pulse: false },
  REFUNDED: { label: 'Refunded', pulse: false },
  CANCELLED: { label: 'Cancelled', pulse: false },
};

// ─── Tier visual configuration ───────────────────────────────────────────────
const TIER_CONFIG = {
  STARTER: { icon: Package, accent: '#2D5A4A' },
  SEMESTER: { icon: BookOpen, accent: '#3D7A6A' },
  YEAR_ROUND: { icon: Star, accent: '#D4A853' },
  FOUNDING_TEACHER: { icon: Crown, accent: '#7B5EA7' },
  WEEKLY_BOX: { icon: Repeat, accent: '#C75B39' },
  BACK_TO_SCHOOL: { icon: Sun, accent: '#D4A853' },
  TEST_PREP: { icon: ClipboardCheck, accent: '#C75B39' },
  END_OF_YEAR: { icon: Calendar, accent: '#7BAE7F' },
  SUB_PLAN_VAULT: { icon: Shield, accent: '#2D5A4A' },
  IEP_GOAL_BANK: { icon: Target, accent: '#7B5EA7' },
  ASSESSMENT_ARSENAL: { icon: FileBarChart, accent: '#C75B39' },
  PARENT_COMM_KIT: { icon: MessageSquare, accent: '#D4A853' },
};

export default function PackageStatusCard({ pkg }) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const statusCfg = STATUS_CONFIG[pkg.status] || STATUS_CONFIG.PENDING;
  const tierCfg = TIER_CONFIG[pkg.packageTier] || TIER_CONFIG.STARTER;
  const TierIcon = tierCfg.icon;

  const progress = pkg.totalMaterials > 0
    ? Math.round((pkg.generatedCount / pkg.totalMaterials) * 100)
    : 0;

  const isRecurring = pkg.packageTier === 'WEEKLY_BOX';
  const isGenerating = ['GENERATING', 'PARTIAL', 'PAID'].includes(pkg.status);
  const isComplete = ['READY', 'COMPLETED'].includes(pkg.status);
  const isFailed = pkg.status === 'FAILED';

  // Status badge color
  const statusColor = isGenerating
    ? 'bg-teacher-chalk/8 text-teacher-chalk border border-teacher-chalk/15'
    : isComplete
      ? 'bg-teacher-sage/10 text-teacher-sage border border-teacher-sage/20'
      : isFailed
        ? 'bg-red-50 text-red-600 border border-red-200'
        : 'bg-teacher-ink/5 text-teacher-ink-light border border-teacher-ink/8';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      onClick={() => navigate(buildPath(`/teacher/my-packages/${pkg.id}`))}
      className="group bg-white rounded-2xl border-2 border-teacher-ink/5 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden"
    >
      <div className="flex items-stretch">
        {/* Left accent strip */}
        <div
          className="w-1.5 shrink-0 rounded-l-2xl"
          style={{ backgroundColor: tierCfg.accent }}
        />

        <div className="flex-1 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            {/* Tier icon */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${tierCfg.accent}12` }}
            >
              <TierIcon className="w-6 h-6" style={{ color: tierCfg.accent }} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-heading text-lg font-bold text-teacher-ink truncate">
                  {pkg.packageName}
                </h3>
                {isRecurring && (
                  <span className="px-2 py-0.5 text-sm font-semibold rounded-lg bg-teacher-terracotta/10 text-teacher-terracotta shrink-0">
                    Monthly
                  </span>
                )}
              </div>

              {/* Stats row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-teacher-ink-light mb-3">
                <span className="font-medium">
                  {pkg.generatedCount}/{pkg.totalMaterials} materials
                </span>
                {pkg.totalWeeks > 0 && (
                  <>
                    <span className="text-teacher-ink/15">&middot;</span>
                    <span>{pkg.weeksDelivered}/{pkg.totalWeeks} weeks</span>
                  </>
                )}
              </div>

              {/* Progress Bar */}
              {(isGenerating || (pkg.totalMaterials > 0 && !isComplete && !isFailed)) && (
                <div className="w-full max-w-xs bg-teacher-ink/5 rounded-full h-2 mb-3">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: tierCfg.accent }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              )}

              {/* Status Badge */}
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-semibold rounded-full ${statusColor}`}>
                {statusCfg.pulse && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
                  </span>
                )}
                {isGenerating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isComplete && <CheckCircle2 className="w-3.5 h-3.5" />}
                {isFailed && <AlertCircle className="w-3.5 h-3.5" />}
                {statusCfg.label}
                {isGenerating && ` ${progress}%`}
              </span>
            </div>

            {/* Arrow */}
            <ChevronRight className="w-5 h-5 text-teacher-ink-light/40 group-hover:text-teacher-chalk group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
