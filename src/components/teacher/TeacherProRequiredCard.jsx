import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, ExternalLink, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const TIER_RANK = {
  FREE: 0,
  BASIC: 1,
  PROFESSIONAL: 2,
};

export default function TeacherProRequiredCard({
  title = 'Teacher Unlimited required',
  description = 'Upgrade to Teacher Unlimited to unlock this feature.',
  eyebrow = 'Teacher Unlimited',
  highlights = [],
  secondaryActionLabel = 'View Plans',
  footnote = 'Secure checkout. Instant unlock after upgrade.',
  checkoutTier = 'BASIC',
}) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isTeacherPlanActive = useMemo(() => {
    const tier = String(teacher?.subscriptionTier || 'FREE').toUpperCase();
    const requiredTier = String(checkoutTier || 'BASIC').toUpperCase();
    const currentRank = TIER_RANK[tier] ?? 0;
    const requiredRank = TIER_RANK[requiredTier] ?? TIER_RANK.BASIC;
    return teacher?.subscriptionStatus === 'ACTIVE' && currentRank >= requiredRank;
  }, [checkoutTier, teacher?.subscriptionStatus, teacher?.subscriptionTier]);

  const featureList = useMemo(() => {
    if (Array.isArray(highlights) && highlights.length > 0) return highlights;
    return [
      'Unlock this feature immediately with Teacher Unlimited.',
      'Keep your planning workflow in one place, without interruptions.',
      'Cancel anytime from billing settings.',
    ];
  }, [highlights]);

  const handleManageBilling = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherAPI.createPortalSession(window.location.href);
      const url = response?.data?.url || response?.url;
      if (url) {
        window.location.href = url;
        return;
      }
      throw new Error('Could not open billing portal right now.');
    } catch (err) {
      setError(err?.message || 'Failed to open billing portal.');
      setLoading(false);
    }
  };

  const handleStartPro = async () => {
    setLoading(true);
    setError(null);
    try {
      const redirectUrl = window.location.href;
      const response = await teacherAPI.createTeacherCheckout(
        checkoutTier,
        'monthly',
        redirectUrl,
        redirectUrl
      );
      const url = response?.data?.url || response?.url;
      if (url) {
        window.location.href = url;
        return;
      }
      throw new Error('Could not open checkout right now.');
    } catch (err) {
      setError(err?.message || 'Failed to start checkout.');
      setLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-teacher-gold/30 bg-gradient-to-br from-white via-[#fffaf5] to-teacher-cream/70 shadow-[0_20px_50px_-36px_rgba(0,0,0,0.35)]">
      <div className="pointer-events-none absolute -top-16 -right-20 h-64 w-64 rounded-full bg-teacher-gold/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-teacher-chalk/10 blur-3xl" />

      <div className="relative p-6 sm:p-7 md:p-8">
        <div className="grid gap-6 md:grid-cols-[1.3fr_0.9fr] md:items-start">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teacher-gold/40 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-teacher-ink/80">
              <Sparkles className="w-3.5 h-3.5 text-teacher-gold" />
              {eyebrow}
            </div>

            <div className="mt-4 flex items-start gap-3">
              <div className="mt-0.5 w-10 h-10 rounded-xl bg-teacher-gold/20 flex items-center justify-center flex-shrink-0">
                <Crown className="w-5 h-5 text-teacher-gold" />
              </div>
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-teacher-ink leading-tight">{title}</h2>
                <p className="text-sm sm:text-base text-teacher-inkLight mt-2">{description}</p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {featureList.map((item, idx) => (
                <div key={`${item}-${idx}`} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-teacher-chalk mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-teacher-ink/85">{item}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-teacher-ink/10 bg-white/70 px-3 py-2 text-xs font-medium text-teacher-ink/70">
              <ShieldCheck className="w-4 h-4 text-teacher-chalk" />
              {footnote}
            </div>
          </div>

          <div className="rounded-2xl border border-teacher-ink/10 bg-white/90 p-4 sm:p-5 shadow-sm">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-teacher-ink/55">
              Next Step
            </div>
            <div className="text-sm text-teacher-inkLight mt-1 mb-4">
              Choose a plan to unlock this screen.
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => navigate(buildPath('/teacher/billing'))}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-teacher-ink/20 text-teacher-ink font-semibold hover:bg-teacher-paper transition disabled:opacity-50"
              >
                <ExternalLink className="w-4 h-4" />
                {secondaryActionLabel}
              </button>

              {isTeacherPlanActive ? (
                <button
                  onClick={handleManageBilling}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teacher-chalk text-white font-semibold hover:shadow-md transition disabled:opacity-50"
                >
                  {loading ? 'Opening billing...' : 'Manage Billing'}
                </button>
              ) : (
                <button
                  onClick={handleStartPro}
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teacher-gold text-teacher-ink font-semibold hover:shadow-md transition disabled:opacity-50"
                >
                  {loading ? 'Opening checkout...' : 'Start Teacher Unlimited'}
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>
    </section>
  );
}
