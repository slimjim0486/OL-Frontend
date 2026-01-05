import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Zap, Crown, ArrowRight, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '../../hooks/useCurrency';

const PricingSection = () => {
  const navigate = useNavigate();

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
      name: 'Free',
      priceUSD: basePricing.free.monthly,
      period: '/mo',
      tagline: 'Try it out',
      icon: Star,
      color: '#32CD32',
      shadowColor: 'rgba(50,205,50,0.5)',
      features: [
        '1 child profile',
        '10 lessons/month',
        'All learning tools',
      ],
      cta: 'Start Free',
      popular: false,
    },
    {
      name: 'Family',
      priceUSD: basePricing.family.monthly,
      period: '/mo',
      tagline: 'Most popular',
      icon: Zap,
      color: '#4169E1',
      shadowColor: 'rgba(65,105,225,0.5)',
      features: [
        '2 child profiles',
        'Unlimited lessons',
        'Full parent dashboard',
      ],
      cta: 'Start Trial',
      popular: true,
    },
    {
      name: 'Family+',
      priceUSD: basePricing.familyPlus.monthly,
      period: '/mo',
      tagline: 'Larger families',
      icon: Crown,
      color: '#FFD700',
      shadowColor: 'rgba(255,215,0,0.5)',
      features: [
        '4 child profiles',
        'Everything in Family',
        'Priority support',
      ],
      cta: 'Start Trial',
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
            <span className="text-gray-900">Simple pricing. </span>
            <span className="text-nanobanana-blue">Start free.</span>
          </h2>
          <p className="text-base text-gray-600 max-w-md mx-auto">
            No credit card required. Upgrade when you need more.
          </p>
          {showingLocalCurrency && !currencyLoading && (
            <p className="mt-2 text-xs text-gray-500">
              <Globe className="w-3 h-3 inline mr-1" />
              Prices in {currencyCode} for {countryName}
            </p>
          )}
        </motion.div>

        {/* Pricing Cards */}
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
                    Popular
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

                  <h3 className="text-lg font-black font-comic text-gray-900 mb-1">{tier.name}</h3>

                  <div className="flex items-baseline justify-center gap-1 mb-1">
                    <span className={`text-3xl font-black text-gray-900 ${currencyLoading ? 'animate-pulse' : ''}`}>
                      {formatPrice(tier.priceUSD)}
                    </span>
                    <span className="text-gray-500 text-sm">{tier.period}</span>
                  </div>

                  <p className="text-xs text-gray-500">{tier.tagline}</p>
                </div>

                <div className="px-5">
                  <div className="h-px bg-gray-100" />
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
                        <span className="text-xs text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4">
                  <button
                    onClick={() => navigate('/onboarding')}
                    className={`group w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all ${
                      tier.popular
                        ? 'bg-nanobanana-blue text-white'
                        : 'bg-white text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {tier.cta}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Simple footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-sm text-gray-500">
            All plans include 7-day free trial • No watermarks • Cancel anytime
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingSection;
