import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  Package, ShoppingBag, Loader2, Repeat,
  CheckCircle2, Sparkles, Zap, ArrowRight,
  BookOpen, Clock,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import PackageStatusCard from '../../components/teacher/store/PackageStatusCard';

// ─── Animation variants ─────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: 'easeOut' },
  }),
};

const MyPackagesPage = () => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [packages, setPackages] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  useEffect(() => {
    loadPackages();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const loadPackages = async () => {
    try {
      const res = await storeAPI.getMyPackages({ page: 1, limit: 50 });
      const data = res?.data ?? res;
      setPackages(data.packages || []);
      setTotal(data.pagination?.total || 0);
      setError('');

      // Auto-refresh if any packages are generating
      const hasGenerating = (data.packages || []).some(p =>
        ['GENERATING', 'PAID', 'PENDING'].includes(p.status)
      );
      if (hasGenerating && !pollRef.current) {
        pollRef.current = setInterval(loadPackages, 10000);
      } else if (!hasGenerating && pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    } catch (err) {
      console.error('Failed to load packages', err);
      setError('Could not load your packages. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Segment packages ───────────────────────────────────────────────────
  const recurringPackages = packages.filter(p => p.packageTier === 'WEEKLY_BOX');
  const activePackages = packages.filter(p =>
    p.packageTier !== 'WEEKLY_BOX' && ['GENERATING', 'PAID', 'PENDING', 'PARTIAL'].includes(p.status)
  );
  const completedPackages = packages.filter(p =>
    p.packageTier !== 'WEEKLY_BOX' && ['READY', 'COMPLETED'].includes(p.status)
  );
  const otherPackages = packages.filter(p =>
    p.packageTier !== 'WEEKLY_BOX' && !['GENERATING', 'PAID', 'PENDING', 'PARTIAL', 'READY', 'COMPLETED'].includes(p.status)
  );

  // ─── Stats ──────────────────────────────────────────────────────────────
  const totalMaterials = packages.reduce((sum, p) => sum + (p.totalMaterials || 0), 0);
  const generatedMaterials = packages.reduce((sum, p) => sum + (p.generatedCount || 0), 0);

  // ─── Loading state ──────────────────────────────────────────────────────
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
        <p className="text-base text-teacher-ink-light font-medium">Loading your packages...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-teacher-cream">
      {/* ═══════════════════════════════════════════════════════════════════
          HEADER — Ollie greeting + browse CTA
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="bg-gradient-to-b from-teacher-chalk/5 via-teacher-cream to-teacher-cream pt-6 sm:pt-8 pb-2">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <div className="flex items-center gap-4">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-14 h-14 rounded-full border-2 border-teacher-chalk/20 shadow-md"
                style={{ animation: 'pkg-float 3s ease-in-out infinite' }}
              />
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
                  My Packages
                </h1>
                <p className="text-base text-teacher-ink-light mt-0.5">
                  {total > 0
                    ? "Here's everything Ollie is preparing for your classroom"
                    : "Let's get your first resource package"}
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(buildPath('/teacher/store'))}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-bold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_3px_0_#1E4035] hover:shadow-[0_1px_0_#1E4035] hover:translate-y-[2px] transition-all text-base"
            >
              <ShoppingBag className="w-5 h-5" />
              Browse Store
            </button>
          </motion.div>

          {/* Stats Strip */}
          {total > 0 && (
            <motion.div
              className="grid grid-cols-3 gap-3 sm:gap-4 mb-6"
              initial="hidden"
              animate="visible"
              custom={1}
              variants={fadeUp}
            >
              {[
                { icon: Package, label: 'Packages', value: total, color: '#2D5A4A' },
                { icon: Zap, label: 'Generated', value: generatedMaterials, color: '#D4A853' },
                { icon: BookOpen, label: 'Total Resources', value: totalMaterials, color: '#7B5EA7' },
              ].map((stat) => {
                const SIcon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-white rounded-xl border-2 border-teacher-ink/5 p-4 text-center"
                  >
                    <SIcon className="w-5 h-5 mx-auto mb-1.5" style={{ color: stat.color }} />
                    <div className="text-2xl sm:text-3xl font-bold text-teacher-ink">{stat.value}</div>
                    <div className="text-sm text-teacher-ink-light font-medium">{stat.label}</div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          CONTENT — Package sections
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-12 space-y-8">
        {error && (
          <div className="rounded-xl bg-red-50 border-2 border-red-200 p-4 text-base text-red-700">
            {error}
          </div>
        )}

        {/* ─── Empty State ───────────────────────────────────────────── */}
        {packages.length === 0 && !error && (
          <motion.div
            className="text-center py-16 sm:py-20"
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
          >
            <div className="relative inline-block mb-6">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-24 h-24 rounded-full border-4 border-teacher-chalk/15 shadow-lg mx-auto"
                style={{ animation: 'pkg-float 3s ease-in-out infinite' }}
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-teacher-gold flex items-center justify-center border-2 border-teacher-gold-dark shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-teacher-ink mb-3">
              No packages yet
            </h2>
            <p className="text-lg text-teacher-ink-light mb-8 max-w-md mx-auto leading-relaxed">
              Browse the store to find personalized resource packages — Ollie creates everything tailored to your classroom.
            </p>
            <button
              onClick={() => navigate(buildPath('/teacher/store'))}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-2xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] transition-all text-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              Visit the Store
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* ─── Active Subscriptions ──────────────────────────────────── */}
        {recurringPackages.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teacher-terracotta/10 flex items-center justify-center">
                <Repeat className="w-5 h-5 text-teacher-terracotta" />
              </div>
              <h2 className="font-heading text-xl font-bold text-teacher-ink">
                Active Subscriptions
              </h2>
            </div>
            <div className="space-y-3">
              {recurringPackages.map((pkg, i) => (
                <motion.div key={pkg.id} custom={i} variants={fadeUp}>
                  <PackageStatusCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ─── In-Progress Packages ──────────────────────────────────── */}
        {activePackages.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teacher-chalk/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-teacher-chalk" />
              </div>
              <h2 className="font-heading text-xl font-bold text-teacher-ink">
                In Progress
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-teacher-chalk/10 text-sm font-bold text-teacher-chalk">
                {activePackages.length}
              </span>
            </div>
            <div className="space-y-3">
              {activePackages.map((pkg, i) => (
                <motion.div key={pkg.id} custom={i} variants={fadeUp}>
                  <PackageStatusCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ─── Completed Packages ────────────────────────────────────── */}
        {completedPackages.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teacher-sage/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-teacher-sage" />
              </div>
              <h2 className="font-heading text-xl font-bold text-teacher-ink">
                Ready to Use
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-teacher-sage/10 text-sm font-bold text-teacher-sage">
                {completedPackages.length}
              </span>
            </div>
            <div className="space-y-3">
              {completedPackages.map((pkg, i) => (
                <motion.div key={pkg.id} custom={i} variants={fadeUp}>
                  <PackageStatusCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ─── Other (failed, cancelled, refunded) ───────────────────── */}
        {otherPackages.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="font-heading text-lg font-bold text-teacher-ink-light mb-4">
              Other
            </h2>
            <div className="space-y-3">
              {otherPackages.map((pkg, i) => (
                <motion.div key={pkg.id} custom={i} variants={fadeUp}>
                  <PackageStatusCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Float animation keyframes */}
      <style>{`
        @keyframes pkg-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};

export default MyPackagesPage;
