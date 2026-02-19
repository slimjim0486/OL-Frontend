import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, Gift, Crown, Check, ArrowRight } from 'lucide-react';

const TeacherPricingSection = () => {
  const { t } = useTranslation('teacher');

  const tiers = useMemo(() => [
    {
      name: t('landing.pricing.free.name', 'Free to Create'),
      price: '$0',
      period: t('landing.pricing.perMonth', ''),
      tagline: t('landing.pricing.free.tagline', 'Generate & preview unlimited content'),
      icon: Star,
      color: '#7BAE7F',
      shadowColor: 'rgba(123,174,127,0.5)',
      features: [
        t('landing.pricing.free.feature1', 'Unlimited generation, all 13+ content types'),
        t('landing.pricing.free.feature2', 'Agent memory, weekly prep, differentiation'),
        t('landing.pricing.free.feature3', 'Full-quality previews + save to library'),
      ],
      cta: t('landing.pricing.free.cta', 'Start Free'),
      ctaLink: '/teacher/signup',
      popular: false,
    },
    {
      name: t('landing.pricing.payg.name', 'Free Exports'),
      price: '3',
      period: t('landing.pricing.payg.period', '/month'),
      tagline: t('landing.pricing.payg.tagline', 'Included on free plan'),
      icon: Gift,
      color: '#2D5A4A',
      shadowColor: 'rgba(45,90,74,0.5)',
      features: [
        t('landing.pricing.payg.feature1', '3 exports each month at no cost'),
        t('landing.pricing.payg.feature2', 'Use PDF, PowerPoint, or Drive export'),
        t('landing.pricing.payg.feature3', 'Resets every month'),
      ],
      cta: t('landing.pricing.payg.cta', 'Start Free'),
      ctaLink: '/teacher/signup',
      popular: false,
    },
    {
      name: t('landing.pricing.unlimited.name', 'Teacher Unlimited'),
      price: '$9.99',
      period: t('landing.pricing.perMonth', '/mo'),
      tagline: t('landing.pricing.unlimited.tagline', '$95.99/year (save 20%)'),
      icon: Crown,
      color: '#D4A853',
      shadowColor: 'rgba(212,168,83,0.5)',
      features: [
        t('landing.pricing.unlimited.feature1', '1 teacher seat + unlimited downloads'),
        t('landing.pricing.unlimited.feature2', 'Slides + PowerPoint exports'),
        t('landing.pricing.unlimited.feature3', 'Priority AI generation'),
      ],
      cta: t('landing.pricing.unlimited.cta', 'Start Teacher Unlimited'),
      ctaLink: '/teacher/signup?plan=unlimited',
      popular: true,
    },
  ], [t]);

  return (
    <section id="pricing" className="py-16 lg:py-20 bg-gradient-to-b from-teacher-paper to-white relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-teacher-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-56 h-56 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display mb-3">
            <span className="text-teacher-ink">{t('landing.pricing.headline', 'Create Free.')} </span>
            <span className="text-teacher-chalk">{t('landing.pricing.headlineHighlight', 'Scale with Seats.')}</span>
          </h2>

          <p className="text-base text-teacher-inkLight max-w-lg mx-auto">
            {t('landing.pricing.subheadline', 'All agent features are free -- memory, weekly prep, 13+ content types. Get 3 free exports monthly or upgrade for unlimited exports.')}
          </p>
        </motion.div>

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
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span
                    className="px-3 py-1 rounded-full font-bold text-xs text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: tier.color }}
                  >
                    {t('landing.pricing.popularBadge', 'Best Value')}
                  </span>
                </div>
              )}

              <div
                className={`bg-white rounded-2xl border-3 border-black h-full flex flex-col transition-all duration-300 ${
                  tier.popular ? 'ring-3 ring-teacher-chalk/20' : ''
                }`}
                style={{ boxShadow: `5px 5px 0px 0px ${tier.shadowColor}` }}
              >
                <div className="p-5 text-center">
                  <div
                    className="w-12 h-12 mx-auto rounded-xl border-3 border-black flex items-center justify-center mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: tier.color }}
                  >
                    <tier.icon
                      className={`w-6 h-6 ${tier.color === '#D4A853' ? 'text-teacher-ink' : 'text-white'}`}
                    />
                  </div>

                  <h3 className="text-lg font-black font-display text-teacher-ink mb-1">
                    {tier.name}
                  </h3>

                  <div className="flex items-baseline justify-center gap-1 mb-1">
                    <span className="text-3xl font-black text-teacher-ink">
                      {tier.price}
                    </span>
                    {tier.period && <span className="text-teacher-inkLight text-sm">{tier.period}</span>}
                  </div>

                  <p className="text-xs text-teacher-inkLight">{tier.tagline}</p>
                </div>

                <div className="px-5">
                  <div className="h-px bg-teacher-ink/10" />
                </div>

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

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm text-teacher-inkLight">
            {t('landing.pricing.footerNote1', 'Generate and preview for free • 3 free exports/month • Upgrade for unlimited anytime')}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherPricingSection;
