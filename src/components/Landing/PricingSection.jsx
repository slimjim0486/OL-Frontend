import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Zap, Crown, ArrowRight, Globe } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCurrency } from '../../hooks/useCurrency';

const PricingSection = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const { t } = useTranslation('landing');

  const {
    currencyCode,
    currencySymbol,
    countryName,
    formatLocalPrice,
    isLoading: currencyLoading,
    isDetected,
  } = useCurrency();

  const showingLocalCurrency = isDetected && currencyCode !== 'USD';

  const basePricing = {
    free: { monthly: 0 },
    family: { monthly: 7.99 },
    familyPlus: { monthly: 14.99 },
  };

  const formatPrice = (amountUSD) => {
    if (amountUSD === 0) return `${currencySymbol}0`;
    return formatLocalPrice(amountUSD);
  };

  const tiers = useMemo(() => [
    {
      key: 'free',
      priceUSD: basePricing.free.monthly,
      icon: Star,
      color: '#32CD32',
      shadowColor: 'rgba(50,205,50,0.5)',
      popular: false,
    },
    {
      key: 'family',
      priceUSD: basePricing.family.monthly,
      icon: Zap,
      color: '#4169E1',
      shadowColor: 'rgba(65,105,225,0.5)',
      popular: true,
    },
    {
      key: 'familyPlus',
      priceUSD: basePricing.familyPlus.monthly,
      icon: Crown,
      color: '#FFD700',
      shadowColor: 'rgba(255,215,0,0.5)',
      popular: false,
    },
  ], []);

  return (
    <section id="pricing" className="py-16 lg:py-20 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-48 h-48 bg-nanobanana-yellow/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-nanobanana-blue/10 rounded-full blur-3xl" />

      <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-comic mb-3">
            <span className="text-gray-900">{t('pricing.title1')} </span>
            <span className="text-nanobanana-blue">{t('pricing.title2')}</span>
          </h2>
          <p className="text-base text-gray-600 max-w-md mx-auto">
            {t('pricing.subtitle')}
          </p>

          {/* Value anchor - comparing to tutor costs */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm text-gray-500 max-w-lg mx-auto bg-gray-50 px-4 py-2 rounded-xl border border-gray-200"
          >
            {t('pricing.valueAnchor')}
          </motion.p>

          {showingLocalCurrency && !currencyLoading && (
            <p className="mt-2 text-xs text-gray-500">
              <Globe className="w-3 h-3 inline mr-1" />
              {t('pricing.pricesIn', { currency: currencyCode, country: countryName })}
            </p>
          )}
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid sm:grid-cols-3 gap-4 lg:gap-6 mb-10">
          {tiers.map((tier, index) => {
            const tierData = t(`pricing.${tier.key}`, { returnObjects: true });
            const features = tierData.features || [];

            return (
              <motion.div
                key={tier.key}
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
                      {t('pricing.popular')}
                    </span>
                  </div>
                )}

                <div
                  className={`bg-white rounded-2xl border-3 border-black h-full flex flex-col transition-all ${
                    tier.popular ? 'ring-3 ring-nanobanana-blue/20' : ''
                  }`}
                  style={{ boxShadow: `5px_5px_0px_0px ${tier.shadowColor}` }}
                >
                  <div className="p-5 text-center">
                    <div
                      className="w-12 h-12 mx-auto rounded-xl border-3 border-black flex items-center justify-center mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      style={{ backgroundColor: tier.color }}
                    >
                      <tier.icon className={`w-6 h-6 ${tier.color === '#FFD700' ? 'text-black' : 'text-white'}`} />
                    </div>

                    <h3 className="text-lg font-black font-comic text-gray-900 mb-1">{tierData.name}</h3>

                    <div className="flex items-baseline justify-center gap-1 mb-1">
                      <span className={`text-3xl font-black text-gray-900 ${currencyLoading ? 'animate-pulse' : ''}`}>
                        {formatPrice(tier.priceUSD)}
                      </span>
                      <span className="text-gray-500 text-sm">{t('pricing.perMonth')}</span>
                    </div>

                    <p className="text-xs text-gray-500">{tierData.tagline}</p>
                  </div>

                  <div className="px-5">
                    <div className="h-px bg-gray-100" />
                  </div>

                  <div className="px-5 py-4 flex-1">
                    <ul className="space-y-2">
                      {features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-2">
                          <div
                            className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
                            style={{ backgroundColor: `${tier.color}20` }}
                          >
                            <Check className="w-2.5 h-2.5" style={{ color: tier.color }} />
                          </div>
                          <span className="text-xs text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4">
                    <button
                      onClick={() => navigate(`/${lang || 'en'}/onboarding`)}
                      className={`group w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all ${
                        tier.popular
                          ? 'bg-nanobanana-blue text-white'
                          : 'bg-white text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      {tierData.cta}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Simple footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm text-gray-500">
            {t('pricing.footer')}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingSection;
