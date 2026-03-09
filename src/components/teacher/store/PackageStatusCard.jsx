import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  Loader2, CheckCircle2, AlertCircle, Clock, Package,
  ChevronRight, Repeat, Download,
} from 'lucide-react';

const STATUS_CONFIG = {
  PENDING: { icon: Clock, label: 'Processing', color: 'text-gray-500 bg-gray-50 border-gray-200' },
  PAID: { icon: Clock, label: 'Queued', color: 'text-blue-600 bg-blue-50 border-blue-200' },
  GENERATING: { icon: Loader2, label: 'Generating...', color: 'text-blue-600 bg-blue-50 border-blue-200', spin: true },
  PARTIAL: { icon: Package, label: 'In Progress', color: 'text-teacher-chalk bg-teacher-chalk/8 border-teacher-chalk/15' },
  READY: { icon: CheckCircle2, label: 'Ready', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  COMPLETED: { icon: CheckCircle2, label: 'Completed', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  FAILED: { icon: AlertCircle, label: 'Failed', color: 'text-red-600 bg-red-50 border-red-200' },
  REFUNDED: { icon: AlertCircle, label: 'Refunded', color: 'text-gray-500 bg-gray-50 border-gray-200' },
  CANCELLED: { icon: AlertCircle, label: 'Cancelled', color: 'text-gray-500 bg-gray-50 border-gray-200' },
};

export default function PackageStatusCard({ pkg }) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const statusCfg = STATUS_CONFIG[pkg.status] || STATUS_CONFIG.PENDING;
  const StatusIcon = statusCfg.icon;

  const progress = pkg.totalMaterials > 0
    ? Math.round((pkg.generatedCount / pkg.totalMaterials) * 100)
    : 0;

  const priceLabel = `$${(pkg.priceCents / 100).toFixed(0)}`;
  const isRecurring = pkg.packageTier === 'WEEKLY_BOX';

  return (
    <div
      onClick={() => navigate(buildPath(`/teacher/my-packages/${pkg.id}`))}
      className="bg-white rounded-2xl border-2 border-teacher-ink/5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-heading text-lg font-bold text-teacher-ink truncate">
              {pkg.packageName}
            </h3>
            {isRecurring && (
              <Repeat className="w-4 h-4 text-purple-500 shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-3 text-sm text-teacher-ink-light mb-3">
            <span>{priceLabel}</span>
            <span className="text-teacher-ink/15">|</span>
            <span>
              {pkg.totalMaterials > 0
                ? `${pkg.generatedCount}/${pkg.totalMaterials} materials`
                : 'Pending'}
            </span>
            {pkg.totalWeeks > 0 && (
              <>
                <span className="text-teacher-ink/15">|</span>
                <span>{pkg.weeksDelivered}/{pkg.totalWeeks} weeks</span>
              </>
            )}
          </div>

          {/* Progress Bar */}
          {['GENERATING', 'PARTIAL'].includes(pkg.status) && pkg.totalMaterials > 0 && (
            <div className="w-full bg-teacher-ink/5 rounded-full h-2 mb-2">
              <div
                className="bg-teacher-chalk h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Status Badge */}
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${statusCfg.color}`}>
            <StatusIcon className={`w-3.5 h-3.5 ${statusCfg.spin ? 'animate-spin' : ''}`} />
            {statusCfg.label}
          </span>
        </div>

        <ChevronRight className="w-5 h-5 text-teacher-ink-light shrink-0 mt-1" />
      </div>
    </div>
  );
}
