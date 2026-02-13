import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import {
  FileText,
  Package,
  Sparkles,
  CreditCard,
  CheckCircle2,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { trackPurchase, getSubscriptionPrice } from '../../utils/analytics';

const PRICING = {
  pdf: 199,
  bundle: 299,
  unlimited_monthly: 1499,
  unlimited_annual: 11988,
};

const formatPrice = (cents) => `$${(cents / 100).toFixed(2)}`;

// JSON-LD FAQ Schema for SEO/GEO - Teacher Pricing FAQs
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does Orbit Learn for Teachers cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn is free to generate and preview unlimited lessons. Downloads are paid: $1.99 for a lesson PDF or $2.99 for the full bundle. Teacher Unlimited is $14.99/month or $119.88/year and includes unlimited downloads plus Week 2+ calendar planning."
      }
    },
    {
      "@type": "Question",
      "name": "What is included in the full bundle?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The bundle includes the lesson PDF, quiz + answer key, flashcards, infographic, Google Slides export, and PowerPoint export."
      }
    },
    {
      "@type": "Question",
      "name": "When should I choose Teacher Unlimited?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "If you download five or more lessons in a month, Teacher Unlimited is the better value. Five bundles cost $14.95, which is essentially the same as $14.99/month, and Unlimited also unlocks Week 2+ calendar planning."
      }
    },
    {
      "@type": "Question",
      "name": "Can I cancel my subscription anytime?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. You can cancel anytime from the billing portal and keep access until the end of your billing period."
      }
    }
  ]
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

  // Handle Stripe checkout success redirect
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
      // Clean URL params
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

  const planLabel = currentTier === 'PROFESSIONAL' || currentTier === 'BASIC'
    ? 'Teacher Unlimited'
    : 'Free to Create';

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
      subtitle="Create and preview for free. Exports are paid per download or included with Teacher Unlimited."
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

      {/* Current Plan */}
      <div className="teacher-card p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-sm text-teacher-inkLight">Current plan</p>
            <h2 className="text-2xl font-bold text-teacher-ink">
              {isSubscriber ? planLabel : 'Free to Create'}
            </h2>
            <p className="text-sm text-teacher-inkLight mt-1">
              {isSubscriber
                ? `Renews ${isAnnual ? 'annually' : 'monthly'}${currentPeriodEnd ? ` • Next billing ${currentPeriodEnd.toLocaleDateString()}` : ''}`
                : 'Unlimited generation + full-quality previews'}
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

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        {/* Pay per download */}
        <div className="teacher-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-teacher-ink">Pay per download</h3>
              <p className="text-sm text-teacher-inkLight">Perfect for occasional downloads</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-teacher-ink/10">
              <div>
                <div className="font-semibold text-teacher-ink">PDF Only</div>
                <div className="text-xs text-teacher-inkLight">Lesson PDF download</div>
              </div>
              <div className="text-lg font-bold text-teacher-ink">{formatPrice(PRICING.pdf)}</div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-teacher-gold/40 bg-teacher-gold/5">
              <div>
                <div className="font-semibold text-teacher-ink">Full Bundle</div>
                <div className="text-xs text-teacher-inkLight">PDF + Quiz + Flashcards + Infographic + Slides + PowerPoint</div>
              </div>
              <div className="text-lg font-bold text-teacher-ink">{formatPrice(PRICING.bundle)}</div>
            </div>
          </div>

          <div className="mt-4 text-sm text-teacher-inkLight">
            Generation and previews are always free. Most teachers choose the bundle — it’s just $1 more for everything.
          </div>
        </div>

        {/* Subscriptions */}
        <div className="teacher-card p-6 border-2 border-teacher-chalk/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-teacher-ink">Teacher Unlimited</h3>
              <p className="text-sm text-teacher-inkLight">Unlock Week 2+ calendar planning and unlimited downloads</p>
            </div>
          </div>

          {isSubscriber ? (
            <div className="mt-2 text-sm text-teacher-inkLight">
              Manage Billing to upgrade, downgrade, or cancel your plan.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-teacher-ink/10">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-teacher-ink">Teacher Unlimited</div>
                    <div className="text-xs text-teacher-inkLight">Week 2+ calendar + unlimited downloads</div>
                  </div>
                  <div className="text-sm font-bold text-teacher-ink">{formatPrice(PRICING.unlimited_monthly)}/mo</div>
                </div>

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
                    <span className="absolute -top-2 right-3 text-[10px] font-bold bg-teacher-chalk text-white px-2 py-0.5 rounded-full">Save 33%</span>
                    <span className="text-xs text-teacher-inkLight">Annual</span>
                    <span className="text-lg font-bold text-teacher-ink">{formatPrice(PRICING.unlimited_annual)}/yr</span>
                    <span className="text-[11px] text-teacher-inkLight">$9.99/mo equivalent</span>
                  </button>
                </div>

                <ul className="mt-3 space-y-2 text-sm text-teacher-ink">
                  {[
                    'Week 2+ weekly calendar planning',
                    'Unlimited downloads (all formats)',
                    'All answer keys + infographics',
                    'Google Slides + PowerPoint exports',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-sm text-teacher-inkLight">
                <Calendar className="inline w-4 h-4 mr-2 text-teacher-inkLight" />
                After 5 bundles, Teacher Unlimited is the better deal.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simple explanation */}
      <div className="teacher-card p-6 bg-gradient-to-r from-teacher-paper to-white">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-teacher-sage" />
          </div>
          <div>
            <h4 className="text-lg font-semibold text-teacher-ink">Simple, transparent pricing</h4>
            <p className="text-sm text-teacher-inkLight mt-1">
              Generate and preview as much as you want for free. When you’re ready to export, choose a one-time download or start Teacher Unlimited.
            </p>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherBillingPage;
