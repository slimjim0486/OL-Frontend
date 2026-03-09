import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  ArrowLeft, Loader2, CheckCircle2, Download,
  ChevronDown, Package, Clock, AlertCircle,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import PackageDeliveryTimeline from '../../components/teacher/store/PackageDeliveryTimeline';
import PackageMaterialCard from '../../components/teacher/store/PackageMaterialCard';

const PackageReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [pkg, setPkg] = useState(null);
  const [deliverySchedule, setDeliverySchedule] = useState(null);
  const [activeWeek, setActiveWeek] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isActioning, setIsActioning] = useState(false);
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  useEffect(() => {
    loadPackage();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [id]);

  const loadPackage = async () => {
    try {
      const [pkgRes, scheduleRes] = await Promise.all([
        storeAPI.getPackage(id),
        storeAPI.getDeliverySchedule(id).catch(() => null),
      ]);

      const pkgData = pkgRes?.data ?? pkgRes;
      setPkg(pkgData);
      if (scheduleRes) {
        setDeliverySchedule((scheduleRes?.data ?? scheduleRes));
      }

      // Find first undelivered week or last delivered
      const firstDelivered = pkgData.weeks?.find(w => w.isDelivered);
      if (firstDelivered) {
        const lastDelivered = [...(pkgData.weeks || [])].reverse().find(w => w.isDelivered);
        if (lastDelivered) setActiveWeek(lastDelivered.weekNumber);
      }

      // Poll if generating
      const isGenerating = ['GENERATING', 'PAID'].includes(pkgData.status);
      if (isGenerating && !pollRef.current) {
        pollRef.current = setInterval(loadPackage, 3000);
      } else if (!isGenerating && pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    } catch (err) {
      console.error('Failed to load package', err);
      setError('Could not load package.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (materialId) => {
    setIsActioning(true);
    try {
      await storeAPI.approveMaterial(id, materialId);
      await loadPackage();
    } catch (err) {
      setError('Failed to approve material');
    } finally {
      setIsActioning(false);
    }
  };

  const handleRegenerate = async (materialId) => {
    setIsActioning(true);
    try {
      await storeAPI.regenerateMaterial(id, materialId, {});
      await loadPackage();
    } catch (err) {
      setError('Failed to regenerate material');
    } finally {
      setIsActioning(false);
    }
  };

  const handleApproveAll = async () => {
    setIsActioning(true);
    try {
      await storeAPI.approveAllMaterials(id);
      await loadPackage();
    } catch (err) {
      setError('Failed to approve all materials');
    } finally {
      setIsActioning(false);
    }
  };

  const handleDownloadZip = async () => {
    setIsActioning(true);
    try {
      const res = await storeAPI.downloadPackageZip(id, {});
      const data = res?.data ?? res;
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
      }
    } catch (err) {
      setError('Failed to download package');
    } finally {
      setIsActioning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-teacher-ink-light">{error || 'Package not found'}</p>
      </div>
    );
  }

  const activeWeekData = pkg.weeks?.find(w => w.weekNumber === activeWeek);
  const isGenerating = ['GENERATING', 'PAID'].includes(pkg.status);
  const progress = pkg.totalMaterials > 0
    ? Math.round((pkg.generatedCount / pkg.totalMaterials) * 100)
    : 0;

  // Group materials by subject
  const materialsBySubject = {};
  if (activeWeekData?.materials) {
    for (const mat of activeWeekData.materials) {
      const key = mat.subject || 'General';
      if (!materialsBySubject[key]) materialsBySubject[key] = [];
      materialsBySubject[key].push(mat);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Back + Header */}
      <div>
        <button
          onClick={() => navigate(buildPath('/teacher/my-packages'))}
          className="flex items-center gap-2 text-sm text-teacher-ink-light hover:text-teacher-chalk mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Packages
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-teacher-ink">
              {pkg.packageName}
            </h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-teacher-ink-light">
              <span>{pkg.generatedCount}/{pkg.totalMaterials} materials</span>
              <span className="text-teacher-ink/15">|</span>
              <span>{pkg.weeksDelivered}/{pkg.totalWeeks} weeks delivered</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleApproveAll}
              disabled={isActioning || isGenerating}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 text-white font-semibold rounded-xl shadow-sm hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve All
            </button>
            <button
              onClick={handleDownloadZip}
              disabled={isActioning || isGenerating}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-teacher-ink/15 text-teacher-ink font-semibold rounded-xl hover:bg-teacher-ink/3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Download All
            </button>
          </div>
        </div>
      </div>

      {/* Generation Progress */}
      {isGenerating && (
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            <span className="text-sm font-semibold text-blue-800">
              Generating your materials... {progress}%
            </span>
          </div>
          <div className="w-full bg-blue-100 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Delivery Timeline */}
      {deliverySchedule?.schedule && deliverySchedule.schedule.length > 1 && (
        <div>
          <h2 className="font-heading text-sm font-bold text-teacher-ink-light uppercase tracking-wide mb-3">
            Delivery Progress
          </h2>
          <PackageDeliveryTimeline
            schedule={deliverySchedule.schedule}
            onWeekClick={setActiveWeek}
          />
        </div>
      )}

      {/* Week Tabs */}
      {pkg.weeks && pkg.weeks.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {pkg.weeks.map(week => {
            const isActive = week.weekNumber === activeWeek;
            const isLocked = week.isLocked && !week.isDelivered;
            return (
              <button
                key={week.weekNumber}
                onClick={() => !isLocked && setActiveWeek(week.weekNumber)}
                disabled={isLocked}
                className={`
                  px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border-2
                  ${isActive
                    ? 'bg-teacher-chalk text-white border-teacher-chalk-dark'
                    : isLocked
                      ? 'bg-teacher-ink/3 text-teacher-ink/30 border-teacher-ink/5 cursor-not-allowed'
                      : 'bg-white text-teacher-ink-light border-teacher-ink/8 hover:border-teacher-chalk/30'
                  }
                `}
              >
                {week.weekLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Materials for Active Week */}
      {activeWeekData ? (
        <div className="space-y-6">
          {Object.entries(materialsBySubject).map(([subject, materials]) => (
            <div key={subject}>
              <h3 className="font-heading text-lg font-bold text-teacher-ink mb-3 flex items-center gap-2">
                <Package className="w-5 h-5 text-teacher-chalk" />
                {subject.replace(/_/g, ' ')}
              </h3>
              <div className="space-y-2">
                {materials.map(material => (
                  <PackageMaterialCard
                    key={material.id}
                    material={material}
                    packageId={id}
                    onApprove={handleApprove}
                    onRegenerate={handleRegenerate}
                    isActioning={isActioning}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-teacher-ink-light">
          <Clock className="w-8 h-8 mx-auto mb-3 text-teacher-ink/15" />
          <p>This week's content hasn't been delivered yet.</p>
        </div>
      )}
    </div>
  );
};

export default PackageReviewPage;
