import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, Zap, Crown, Check, ArrowRight, Globe } from 'lucide-react';
import { useCurrency } from '../../../hooks/useCurrency';

const TeacherPricingSection = () => {
  const { t } = useTranslation('teacher');
  // Currency detection hook
  const {
    currencyCode,
    currencySymbol,
    countryName,
    formatLocalPrice,
    isLoading: currencyLoading,
    isDetected,
  } = useCurrency();

  // Check if we're showing non-USD currency
  const showingLocalCurrency = isDetected && currencyCode !== 'USD';

  // Base pricing in USD
  const basePricing = {
    free: { monthly: 0 },
    basic: { monthly: 9.99 },
    professional: { monthly: 24.99 },
  };

  // Format price with currency conversion
  // For Arabic currencies (AED, JOD, SAR, etc.), use the currency code instead of Arabic symbols
  // when displaying in English UI to avoid mixed script issues
  const isArabicCurrency = ['AED', 'JOD', 'SAR', 'KWD', 'BHD', 'OMR', 'QAR', 'LBP', 'IQD', 'SYP', 'EGP'].includes(currencyCode);

  const formatPrice = (amountUSD) => {
    if (amountUSD === 0) {
      // Use currency code for Arabic currencies to avoid mixed scripts in English UI
      return isArabicCurrency ? `0 ${currencyCode}` : `${currencySymbol}0`;
    }
    return formatLocalPrice(amountUSD);
  };

  const tiers = useMemo(() => [
    {
      name: t('landing.pricing.free.name', 'Free'),
      priceUSD: basePricing.free.monthly,
      period: t('landing.pricing.perMonth', '/mo'),
      tagline: t('landing.pricing.free.tagline', 'Try it out'),
      icon: Star,
      color: '#7BAE7F', // sage
      shadowColor: 'rgba(123,174,127,0.5)',
      credits: '100',
      features: [
        t('landing.pricing.free.feature1', 'All 4 creation tools'),
        t('landing.pricing.free.feature2', 'PDF, DOCX & PPT exports'),
        t('landing.pricing.free.feature3', 'Teacher Toolkit'),
      ],
      cta: t('landing.pricing.free.cta', 'Start Free'),
      ctaLink: '/teacher/signup',
      popular: false,
    },
    {
      name: t('landing.pricing.basic.name', 'Basic'),
      priceUSD: basePricing.basic.monthly,
      period: t('landing.pricing.perMonth', '/mo'),
      tagline: t('landing.pricing.basic.tagline', '5x more content'),
      icon: Zap,
      color: '#2D5A4A', // chalk
      shadowColor: 'rgba(45,90,74,0.5)',
      credits: '500',
      features: [
        t('landing.pricing.basic.feature1', 'Everything in Free'),
        t('landing.pricing.basic.feature2', 'Teacher Toolkit'),
        t('landing.pricing.basic.feature3', 'Priority generation'),
      ],
      cta: t('landing.pricing.basic.cta', 'Start Trial'),
      ctaLink: '/teacher/signup?plan=basic',
      popular: true,
    },
    {
      name: t('landing.pricing.pro.name', 'Pro'),
      priceUSD: basePricing.professional.monthly,
      period: t('landing.pricing.perMonth', '/mo'),
      tagline: t('landing.pricing.pro.tagline', 'Power users'),
      icon: Crown,
      color: '#D4A853', // gold
      shadowColor: 'rgba(212,168,83,0.5)',
      credits: '2,000',
      features: [
        t('landing.pricing.pro.feature1', 'Everything in Basic'),
        t('landing.pricing.pro.feature2', 'Teacher Toolkit'),
        t('landing.pricing.pro.feature3', 'Unlimited audio updates'),
      ],
      cta: t('landing.pricing.pro.cta', 'Start Trial'),
      ctaLink: '/teacher/signup?plan=professional',
      popular: false,
    },
  ], [t]);

  return (
    <section id="pricing" className="py-16 lg:py-20 bg-gradient-to-b from-teacher-paper to-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-teacher-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-56 h-56 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header - simplified */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display mb-3">
            <span className="text-teacher-ink">{t('landing.pricing.headline', 'Simple pricing.')} </span>
            <span className="text-teacher-chalk">{t('landing.pricing.headlineHighlight', 'Start free.')}</span>
          </h2>

          <p className="text-base text-teacher-inkLight max-w-lg mx-auto">
            {t('landing.pricing.subheadline', 'No credit card required. Upgrade when you need more.')}
          </p>

          {/* Currency indicator */}
          {showingLocalCurrency && !currencyLoading && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-xs text-teacher-inkLight"
            >
              <Globe className="w-3 h-3 inline mr-1 rtl:ml-1 rtl:mr-0" />
              {t('landing.pricing.currencyNote', 'Prices in {{currency}} for {{country}}', { currency: currencyCode, country: countryName })}
            </motion.p>
          )}
        </motion.div>

        {/* Pricing Cards - compact */}
        <div className="grid sm:grid-cols-3 gap-4 lg:gap-6 mb-10">
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              className={`relative ${tier.popular ? 'sm:-mt-2 sm:mb-2' : ''}`}
            >
              {/* Popular Badge */}
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span
                    className="px-3 py-1 rounded-full font-bold text-xs text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: tier.color }}
                  >
                    {t('landing.pricing.popularBadge', 'Popular')}
                  </span>
                </div>
              )}

              <div
                className={`bg-white rounded-2xl border-3 border-black h-full flex flex-col transition-all duration-300 ${
                  tier.popular ? 'ring-3 ring-teacher-chalk/20' : ''
                }`}
                style={{ boxShadow: `5px 5px 0px 0px ${tier.shadowColor}` }}
              >
                {/* Header */}
                <div className="p-5 text-center">
                  {/* Icon */}
                  <div
                    className="w-12 h-12 mx-auto rounded-xl border-3 border-black flex items-center justify-center mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: tier.color }}
                  >
                    <tier.icon
                      className={`w-6 h-6 ${tier.color === '#D4A853' ? 'text-teacher-ink' : 'text-white'}`}
                    />
                  </div>

                  {/* Name & Price */}
                  <h3 className="text-lg font-black font-display text-teacher-ink mb-1">
                    {tier.name}
                  </h3>

                  <div className="flex items-baseline justify-center gap-1 mb-1">
                    <span className={`text-3xl font-black text-teacher-ink ${currencyLoading ? 'animate-pulse' : ''}`}>
                      {formatPrice(tier.priceUSD)}
                    </span>
                    <span className="text-teacher-inkLight text-sm">{tier.period}</span>
                  </div>

                  <p className="text-xs text-teacher-inkLight">{tier.tagline}</p>

                  {/* Credits badge */}
                  <div
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full border-2 mt-3"
                    style={{
                      backgroundColor: `${tier.color}10`,
                      borderColor: `${tier.color}30`,
                    }}
                  >
                    <span className="font-bold text-sm" style={{ color: tier.color }}>
                      {tier.credits}
                    </span>
                    <span className="text-xs text-teacher-inkLight">{t('landing.pricing.creditsPerMonth', 'credits/mo')}</span>
                  </div>
                </div>

                {/* Divider */}
                <div className="px-5">
                  <div className="h-px bg-teacher-ink/10" />
                </div>

                {/* Features - compact */}
                <div className="px-5 py-4 flex-1">
                  <ul className="space-y-2">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
                          style={{ backgroundColor: `${tier.color}20` }}
                        >
                          <Check className="w-2.5 h-2.5" style={{ color: tier.color }} />
                        </div>
                        <span className="text-xs text-teacher-ink">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div className="p-4">
                  <Link
                    to={tier.ctaLink}
                    className={`group w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all ${
                      tier.popular
                        ? 'bg-teacher-chalk text-white'
                        : 'bg-white text-teacher-ink hover:bg-gray-50'
                    }`}
                  >
                    {tier.cta}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Simple footer note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm text-teacher-inkLight">
            {t('landing.pricing.footerNote1', 'All plans include unlimited exports • No watermarks • Cancel anytime')}
          </p>
          <p className="text-xs text-teacher-inkLight/60 mt-2">
            {t('landing.pricing.footerNote2', '7-day free trial on paid plans')} •
            <a href="mailto:support@orbitlearn.app" className="text-teacher-chalk hover:underline ltr:ml-1 rtl:mr-1">
              {t('landing.pricing.schoolPricing', 'School pricing available')}
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherPricingSection;
