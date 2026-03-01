import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Loader2, CheckCircle2, Download,
  Package, Clock, AlertCircle, Sparkles,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import PackageDeliveryTimeline from '../../components/teacher/store/PackageDeliveryTimeline';
import PackageMaterialCard from '../../components/teacher/store/PackageMaterialCard';

// ─── Animation ───────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

const PackageReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [pkg, setPkg] = useState(null);
  const [deliverySchedule, setDeliverySchedule] = useState(null);
  const [activeWeek, setActiveWeek] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isActioning, setIsActioning] = useState(false);
  const [activeAction, setActiveAction] = useState(null);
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
      const isGen = ['GENERATING', 'PAID'].includes(pkgData.status);
      if (isGen && !pollRef.current) {
        pollRef.current = setInterval(loadPackage, 3000);
      } else if (!isGen && pollRef.current) {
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

  const handleGenerateSingle = async (materialId) => {
    setIsActioning(true);
    setActiveAction(`generate_material:${materialId}`);
    setError('');
    try {
      await storeAPI.generateMaterial(id, materialId);
      await loadPackage();
    } catch (err) {
      setError(err?.message || 'Failed to generate material');
    } finally {
      setIsActioning(false);
      setActiveAction(null);
    }
  };

  const handleDownloadZip = async () => {
    setIsActioning(true);
    setActiveAction('download_all');
    setError('');
    try {
      const res = await storeAPI.downloadPackageZip(id, {});
      const data = res?.data ?? res;
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
      }
    } catch (err) {
      setError(err?.message || 'Failed to download package');
    } finally {
      setIsActioning(false);
      setActiveAction(null);
    }
  };

  const handleDownloadMaterial = async (materialId) => {
    setIsActioning(true);
    setActiveAction(`download_material:${materialId}`);
    setError('');
    try {
      const res = await storeAPI.downloadMaterial(id, materialId);
      const data = res?.data ?? res;

      if (data?.downloadUrl) {
        window.open(data.downloadUrl, '_blank');
        // Reload to reflect updated status if material was generated on-demand
        await loadPackage();
        return;
      }
      throw new Error('Download file is not available yet.');
    } catch (err) {
      setError(err?.message || 'Failed to download material');
    } finally {
      setIsActioning(false);
      setActiveAction(null);
    }
  };

  // ─── Loading ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <img
            src="/assets/images/ollie-avatar.png"
            alt="Ollie"
            className="w-16 h-16 rounded-full border-4 border-teacher-cream shadow-lg"
          />
          <Loader2 className="w-6 h-6 text-teacher-chalk animate-spin absolute -bottom-1 -right-1 bg-white rounded-full p-0.5" />
        </div>
        <p className="text-base text-teacher-ink-light font-medium">Loading your package...</p>
      </div>
    );
  }

  // ─── Not found ──────────────────────────────────────────────────────────
  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Package className="w-12 h-12 text-teacher-ink/15 mx-auto mb-4" />
        <p className="text-lg text-teacher-ink-light">{error || 'Package not found'}</p>
        <button
          onClick={() => navigate(buildPath('/teacher/my-packages'))}
          className="mt-4 inline-flex items-center gap-2 text-teacher-chalk hover:underline text-base font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Packages
        </button>
      </div>
    );
  }

  const activeWeekData = pkg.weeks?.find(w => w.weekNumber === activeWeek);
  const isGenerating = ['GENERATING', 'PAID'].includes(pkg.status);

  // Count materials by status
  const allMaterials = pkg.weeks?.flatMap(w => w.materials || []) || [];
  const pendingCount = allMaterials.filter(m => m.status === 'PKG_PENDING').length;
  const generatedCount = allMaterials.filter(m =>
    ['PKG_GENERATED', 'PKG_APPROVED', 'PKG_EDITED'].includes(m.status)
  ).length;
  const totalMaterials = allMaterials.length;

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
    <div className="min-h-screen bg-teacher-cream">
      {/* ═══════════════════════════════════════════════════════════════════
          HEADER
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-gradient-to-b from-teacher-chalk/5 via-teacher-cream to-teacher-cream pt-6 sm:pt-8 pb-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Back */}
          <button
            onClick={() => navigate(buildPath('/teacher/my-packages'))}
            className="flex items-center gap-2 text-base text-teacher-ink-light hover:text-teacher-chalk mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to My Packages
          </button>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink mb-2">
                  {pkg.packageName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-teacher-ink-light">
                  <span className="font-medium">{generatedCount}/{totalMaterials} materials generated</span>
                  <span className="text-teacher-ink/15">&middot;</span>
                  <span>{pkg.weeksDelivered}/{pkg.totalWeeks} weeks</span>
                  {pendingCount > 0 && (
                    <>
                      <span className="text-teacher-ink/15">&middot;</span>
                      <span className="text-teacher-chalk font-medium">{pendingCount} ready to generate</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleApproveAll}
                  disabled={isActioning || isGenerating}
                  className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-teacher-sage to-emerald-500 text-white font-bold rounded-xl border-2 border-emerald-600 shadow-[0_3px_0_#059669] hover:shadow-[0_1px_0_#059669] hover:translate-y-[2px] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Approve All
                </button>
                <button
                  onClick={handleDownloadZip}
                  disabled={isActioning || isGenerating}
                  className="flex items-center gap-2 px-4 py-3 bg-white border-2 border-teacher-ink/15 text-teacher-ink font-bold rounded-xl hover:bg-teacher-ink/3 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base"
                >
                  {activeAction === 'download_all'
                    ? <Loader2 className="w-5 h-5 animate-spin" />
                    : <Download className="w-5 h-5" />}
                  <span className="hidden sm:inline">
                    {activeAction === 'download_all' ? 'Preparing...' : 'Download All'}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          CONTENT
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 space-y-6">

        {/* ─── Package Planning Progress (initial creation) ────────────── */}
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-gradient-to-r from-teacher-chalk/5 via-teacher-gold/5 to-teacher-chalk/5 border-2 border-teacher-chalk/15 p-5 sm:p-6"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie"
                  className="w-12 h-12 rounded-full border-2 border-teacher-chalk/20 shadow-sm"
                  style={{ animation: 'review-float 3s ease-in-out infinite' }}
                />
                <Sparkles className="w-4 h-4 text-teacher-gold absolute -top-1 -right-1" />
              </div>
              <div>
                <h3 className="text-base font-bold text-teacher-ink">
                  Planning your package...
                </h3>
                <p className="text-sm text-teacher-ink-light">
                  Ollie is organizing your materials. This usually takes just a few seconds.
                </p>
              </div>
              <Loader2 className="w-6 h-6 text-teacher-chalk animate-spin ml-auto" />
            </div>
          </motion.div>
        )}

        {/* ─── Error ─────────────────────────────────────────────────── */}
        {error && (
          <div className="rounded-xl bg-red-50 border-2 border-red-200 p-4 text-base text-red-700 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </div>
        )}

        {/* ─── Download status ───────────────────────────────────────── */}
        {(activeAction === 'download_all' || activeAction?.startsWith('download_material:')) && (
          <div className="rounded-xl bg-teacher-chalk/8 border-2 border-teacher-chalk/20 p-4 text-base text-teacher-ink flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-teacher-chalk" />
            {activeAction === 'download_all'
              ? 'Generating your full package download (PDF + PPT)...'
              : 'Generating your material (this may take 10-30 seconds)...'}
          </div>
        )}

        {/* ─── Delivery Timeline ─────────────────────────────────────── */}
        {deliverySchedule?.schedule && deliverySchedule.schedule.length > 1 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="font-heading text-lg font-bold text-teacher-ink mb-3">
              Delivery Progress
            </h2>
            <div className="bg-white rounded-2xl border-2 border-teacher-ink/5 p-5">
              <PackageDeliveryTimeline
                schedule={deliverySchedule.schedule}
                onWeekClick={setActiveWeek}
              />
            </div>
          </motion.div>
        )}

        {/* ─── Week Tabs ─────────────────────────────────────────────── */}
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
                    px-4 py-2.5 rounded-xl text-base font-semibold whitespace-nowrap transition-all border-2
                    ${isActive
                      ? 'bg-teacher-chalk text-white border-teacher-chalk-dark shadow-[0_2px_0_#1E4035]'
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

        {/* ─── Materials for Active Week ──────────────────────────────── */}
        {activeWeekData ? (
          <div className="space-y-8">
            {Object.entries(materialsBySubject).map(([subject, materials]) => (
              <motion.div
                key={subject}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <h3 className="font-heading text-xl font-bold text-teacher-ink mb-3 flex items-center gap-2.5">
                  <Package className="w-5 h-5 text-teacher-chalk" />
                  {subject.replace(/_/g, ' ')}
                  <span className="text-sm font-medium text-teacher-ink-light">
                    ({materials.length} material{materials.length !== 1 ? 's' : ''})
                  </span>
                </h3>
                <div className="space-y-3">
                  {materials.map(material => (
                    <PackageMaterialCard
                      key={material.id}
                      material={material}
                      packageId={id}
                      onApprove={handleApprove}
                      onRegenerate={handleRegenerate}
                      onDownload={handleDownloadMaterial}
                      onGenerate={handleGenerateSingle}
                      isActioning={isActioning}
                      activeAction={activeAction}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Clock className="w-10 h-10 mx-auto mb-3 text-teacher-ink/15" />
            <p className="text-lg text-teacher-ink-light">
              This week's content hasn't been delivered yet.
            </p>
            <p className="text-base text-teacher-ink-light/60 mt-1">
              Check back when the next delivery arrives.
            </p>
          </div>
        )}
      </div>

      {/* Float animation keyframes */}
      <style>{`
        @keyframes review-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
};

export default PackageReviewPage;
