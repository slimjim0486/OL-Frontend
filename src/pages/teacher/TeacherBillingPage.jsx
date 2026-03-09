import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import {
  Sparkles,
  CreditCard,
  CheckCircle2,
  ExternalLink,
  Gift,
} from 'lucide-react';
import { trackPurchase, getSubscriptionPrice } from '../../utils/analytics';

const PRICING = {
  free_downloads_monthly: 3,
  unlimited_monthly: 999,
  unlimited_annual: 9599,
};

const formatPrice = (cents) => `$${(cents / 100).toFixed(2)}`;

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How much does Orbit Learn for Teachers cost?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Orbit Learn is free to generate and preview unlimited lessons. You also get 3 free exports each month. For unlimited exports, Teacher Unlimited is $9.99/month or $95.99/year.',
      },
    },
    {
      '@type': 'Question',
      name: 'What counts toward my 3 free monthly exports?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Each export action counts toward your monthly free quota, including PDF, PowerPoint, and Google Drive exports.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I cancel Teacher Unlimited anytime?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. You can cancel anytime from the billing portal and keep access until the end of your billing period.',
      },
    },
  ],
};

const TeacherBillingPage = () => {
  const { teacher } = useTeacherAuth();
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const response = await teacherAPI.getSubscription();
        if (response?.success) {
          setSubscriptionInfo(response.data?.subscription || null);
        }
      } catch (err) {
        console.error('Failed to load subscription info:', err);
      }
    };

    fetchSubscription();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      const tier = params.get('tier') || 'BASIC';
      const plan = params.get('plan') || 'monthly';
      trackPurchase({
        transactionId: `teacher_${tier}_${Date.now()}`,
        value: getSubscriptionPrice('teacher', plan === 'annual'),
        type: 'subscription',
        productType: `teacher_${tier}`,
        plan,
      });

      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('success');
      cleanUrl.searchParams.delete('tier');
      cleanUrl.searchParams.delete('plan');
      window.history.replaceState(null, '', cleanUrl.toString());
    }
  }, []);

  const currentTier = subscriptionInfo?.tier || teacher?.subscriptionTier || 'FREE';
  const isSubscriber = currentTier !== 'FREE' && (
    teacher?.subscriptionStatus === 'ACTIVE' ||
    subscriptionInfo?.status === 'active' ||
    subscriptionInfo?.status === 'trialing'
  );
  const currentPeriodEnd = subscriptionInfo?.currentPeriodEnd
    ? new Date(subscriptionInfo.currentPeriodEnd)
    : null;
  const isAnnual = Boolean(subscriptionInfo?.isAnnual);

  const handleSubscribe = async (tierOrPlan, maybePlan) => {
    setLoading(true);
    setError(null);
    try {
      const resolvedTier = typeof maybePlan === 'string' ? tierOrPlan : 'BASIC';
      const resolvedPlan = typeof maybePlan === 'string' ? maybePlan : tierOrPlan;
      const billingPlan = resolvedPlan === 'annual' ? 'annual' : 'monthly';

      const base = new URL(window.location.href);
      base.searchParams.delete('success');
      base.searchParams.delete('tier');
      base.searchParams.delete('plan');
      const successUrl = new URL(base.toString());
      successUrl.searchParams.set('success', 'true');
      successUrl.searchParams.set('tier', resolvedTier);
      successUrl.searchParams.set('plan', billingPlan);
      const cancelUrl = base.toString();

      const response = await teacherAPI.createTeacherCheckout(
        resolvedTier,
        billingPlan,
        successUrl.toString(),
        cancelUrl
      );
      const url = response?.data?.url || response?.url;
      if (url) {
        window.location.href = url;
      }
    } catch (err) {
      console.error('Subscription checkout failed:', err);
      setError(err.message || 'Failed to start subscription. Please try again.');
      setLoading(false);
    }
  };

  const handleManageBilling = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherAPI.createPortalSession(window.location.href);
      const url = response?.data?.url || response?.url;
      if (url) {
        window.location.href = url;
      }
    } catch (err) {
      console.error('Billing portal failed:', err);
      setError(err.message || 'Failed to open billing portal. Please try again.');
      setLoading(false);
    }
  };

  return (
    <TeacherLayout
      title="Plans & Billing"
      subtitle="Start free. Keep generating and previewing without limits, then upgrade when unlimited exports become part of your daily workflow."
    >
      <Helmet>
        <title>Teacher Pricing | Orbit Learn</title>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="teacher-card p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-sm text-teacher-inkLight">Current plan</p>
            <h2 className="text-2xl font-bold text-teacher-ink">
              {isSubscriber ? 'Teacher Unlimited' : 'Free to Create'}
            </h2>
            <p className="text-sm text-teacher-inkLight mt-1">
              {isSubscriber
                ? `Renews ${isAnnual ? 'annually' : 'monthly'}${currentPeriodEnd ? ` • Next billing ${currentPeriodEnd.toLocaleDateString()}` : ''}`
                : `Includes ${PRICING.free_downloads_monthly} free exports each month`}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isSubscriber ? (
              <button
                onClick={handleManageBilling}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-teacher-ink/20 text-teacher-ink font-semibold hover:bg-teacher-paper transition"
              >
                <ExternalLink className="w-4 h-4" />
                Manage Billing
              </button>
            ) : (
              <button
                onClick={() => handleSubscribe('BASIC', 'monthly')}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teacher-chalk text-white font-semibold hover:shadow-md transition"
              >
                <Sparkles className="w-4 h-4" />
                Start Teacher Unlimited
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <div className="teacher-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
              <Gift className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-teacher-ink">Free to Create</h3>
              <p className="text-sm text-teacher-inkLight">No card required</p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-teacher-ink">
            <div className="p-4 rounded-xl border border-teacher-ink/10 bg-teacher-paper/40">
              <div className="font-semibold">{PRICING.free_downloads_monthly} free exports/month</div>
              <div className="text-xs text-teacher-inkLight mt-1">PDF, PowerPoint, and Google Drive exports included</div>
            </div>

            <ul className="space-y-2">
              {[
                'Unlimited generation and in-app previews',
                'Classroom memory, differentiated outputs, and fast first drafts',
                'All 13+ teacher content types + save to library',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="teacher-card p-6 border-2 border-teacher-chalk/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-teacher-ink">Teacher Unlimited</h3>
              <p className="text-sm text-teacher-inkLight">Best for teachers exporting regularly</p>
            </div>
          </div>

          {isSubscriber ? (
            <div className="mt-2 text-sm text-teacher-inkLight">
              Manage Billing to update or cancel your plan.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleSubscribe('BASIC', 'monthly')}
                  disabled={loading}
                  className="flex flex-col items-start gap-1 p-4 rounded-xl border border-teacher-ink/10 hover:border-teacher-ink/30 transition"
                >
                  <span className="text-xs text-teacher-inkLight">Monthly</span>
                  <span className="text-lg font-bold text-teacher-ink">{formatPrice(PRICING.unlimited_monthly)}/mo</span>
                </button>
                <button
                  onClick={() => handleSubscribe('BASIC', 'annual')}
                  disabled={loading}
                  className="relative flex flex-col items-start gap-1 p-4 rounded-xl border border-teacher-ink/10 hover:border-teacher-ink/30 transition"
                >
                  <span className="absolute -top-2 right-3 text-[10px] font-bold bg-teacher-chalk text-white px-2 py-0.5 rounded-full">Save 20%</span>
                  <span className="text-xs text-teacher-inkLight">Annual</span>
                  <span className="text-lg font-bold text-teacher-ink">{formatPrice(PRICING.unlimited_annual)}/yr</span>
                  <span className="text-[11px] text-teacher-inkLight">$8.00/mo equivalent</span>
                </button>
              </div>

              <ul className="mt-3 space-y-2 text-sm text-teacher-ink">
                {[
                  'Unlimited exports across all formats',
                  'PDF, PowerPoint, and Google Drive exports',
                  'Keep lessons, quizzes, emails, and exports moving without limits',
                  'All answer keys + export-ready materials',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherBillingPage;
