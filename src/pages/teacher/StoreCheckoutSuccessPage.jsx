import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { CheckCircle2, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import { trackPurchase } from '../../utils/dtcAnalytics';

const StoreCheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState('confirming'); // confirming | generating | ready | error
  const [packageId, setPackageId] = useState(null);
  const pollRef = useRef(null);
  const purchaseTrackedRef = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      setStatus('error');
      return;
    }

    // Poll for package status
    const checkPackages = async () => {
      try {
        const res = await storeAPI.getMyPackages({ page: 1, limit: 5 });
        const data = res?.data ?? res;
        const packages = data.packages || [];

        // Find the most recent package (created from this checkout)
        const recent = packages.find(p => p.stripeSessionId === sessionId) || packages[0];

        if (recent) {
          setPackageId(recent.id);

          // Fire GA4 purchase event once
          if (!purchaseTrackedRef.current && recent.stripeSessionId === sessionId) {
            purchaseTrackedRef.current = true;
            trackPurchase(recent);
          }

          if (recent.status === 'GENERATING') {
            setStatus('generating');
          } else if (['READY', 'PARTIAL', 'COMPLETED'].includes(recent.status)) {
            setStatus('ready');
            if (pollRef.current) clearInterval(pollRef.current);
          } else if (recent.status === 'FAILED') {
            setStatus('error');
            if (pollRef.current) clearInterval(pollRef.current);
          } else {
            setStatus('confirming');
          }
        }
      } catch (err) {
        console.error('Failed to check package status', err);
      }
    };

    // Check immediately, then poll every 3 seconds
    checkPackages();
    pollRef.current = setInterval(checkPackages, 3000);

    // Stop polling after 2 minutes
    const timeout = setTimeout(() => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (status === 'confirming') setStatus('generating'); // Assume generating
    }, 120000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      clearTimeout(timeout);
    };
  }, [sessionId]);

  const goToPackage = () => {
    if (packageId) {
      navigate(buildPath(`/teacher/my-packages/${packageId}`));
    } else {
      navigate(buildPath('/teacher/my-packages'));
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Success Icon */}
        <div className="mx-auto w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
          {status === 'ready' ? (
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          ) : status === 'error' ? (
            <span className="text-3xl">!</span>
          ) : (
            <Loader2 className="w-10 h-10 text-teacher-chalk animate-spin" />
          )}
        </div>

        {/* Title */}
        <div>
          {status === 'confirming' && (
            <>
              <h1 className="font-heading text-2xl font-bold text-teacher-ink mb-2">
                Confirming Your Purchase...
              </h1>
              <p className="text-teacher-ink-light">
                We're confirming your payment with Stripe. This usually takes just a few seconds.
              </p>
            </>
          )}

          {status === 'generating' && (
            <>
              <h1 className="font-heading text-2xl font-bold text-teacher-ink mb-2">
                Ollie is Generating Your Content!
              </h1>
              <p className="text-teacher-ink-light">
                Your personalized materials are being created. This may take a few minutes for larger packages.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-teacher-chalk">
                <Sparkles className="w-4 h-4" />
                <span>Personalizing to your teaching style...</span>
              </div>
            </>
          )}

          {status === 'ready' && (
            <>
              <h1 className="font-heading text-2xl font-bold text-teacher-ink mb-2">
                Your Package is Ready!
              </h1>
              <p className="text-teacher-ink-light">
                Your personalized materials have been generated. Review, approve, or customize them to your liking.
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <h1 className="font-heading text-2xl font-bold text-teacher-ink mb-2">
                Something Went Wrong
              </h1>
              <p className="text-teacher-ink-light">
                There was an issue processing your purchase. Please contact support@orbitlearn.app for help.
              </p>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {(status === 'ready' || status === 'generating') && (
            <button
              onClick={goToPackage}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-bold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_4px_0_#1E4035] hover:shadow-[0_2px_0_#1E4035] hover:translate-y-[2px] transition-all"
            >
              {status === 'ready' ? 'Review Your Materials' : 'Check Progress'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="w-full py-3 px-6 text-sm text-teacher-ink-light hover:text-teacher-chalk transition-colors"
          >
            Back to Store
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreCheckoutSuccessPage;
