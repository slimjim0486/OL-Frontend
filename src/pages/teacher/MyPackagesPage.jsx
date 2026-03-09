import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { Package, ShoppingBag, Loader2, Repeat } from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import PackageStatusCard from '../../components/teacher/store/PackageStatusCard';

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

  const recurringPackages = packages.filter(p => p.packageTier === 'WEEKLY_BOX');
  const oneTimePackages = packages.filter(p => p.packageTier !== 'WEEKLY_BOX');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Package className="w-7 h-7 text-teacher-chalk" />
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-teacher-ink">
              My Packages
            </h1>
          </div>
          <p className="text-teacher-ink-light">
            {total > 0 ? `${total} package${total !== 1 ? 's' : ''} purchased` : 'No packages yet'}
          </p>
        </div>
        <button
          onClick={() => navigate(buildPath('/teacher/store'))}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-semibold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_3px_0_#1E4035] hover:shadow-[0_1px_0_#1E4035] hover:translate-y-[2px] transition-all text-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          Browse Store
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty State */}
      {packages.length === 0 && !error && (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-teacher-ink/15 mx-auto mb-4" />
          <h2 className="font-heading text-xl font-bold text-teacher-ink mb-2">
            No packages yet
          </h2>
          <p className="text-teacher-ink-light mb-6 max-w-md mx-auto">
            Browse our store to find personalized teaching resource packages tailored to your classroom.
          </p>
          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            Visit Store
          </button>
        </div>
      )}

      {/* Active Subscriptions */}
      {recurringPackages.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Repeat className="w-5 h-5 text-purple-600" />
            <h2 className="font-heading text-lg font-bold text-teacher-ink">
              Active Subscriptions
            </h2>
          </div>
          <div className="space-y-3">
            {recurringPackages.map(pkg => (
              <PackageStatusCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      )}

      {/* Purchased Packages */}
      {oneTimePackages.length > 0 && (
        <div>
          <h2 className="font-heading text-lg font-bold text-teacher-ink mb-4">
            Purchased Packages
          </h2>
          <div className="space-y-3">
            {oneTimePackages.map(pkg => (
              <PackageStatusCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPackagesPage;
