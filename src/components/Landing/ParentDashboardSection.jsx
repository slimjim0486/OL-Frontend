import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Eye, TrendingUp, Users, Shield, Mail } from 'lucide-react';

const ParentDashboardSection = () => {
  const { t } = useTranslation('landing');

  // Updated icons to match new 5-feature structure
  const featureIcons = [Eye, TrendingUp, Users, Shield, Mail];
  const featureColors = ['#4169E1', '#32CD32', '#9B59B6', '#FF69B4', '#E67E22'];
  const featuresData = t('parentDashboard.features', { returnObjects: true }) || [];
  const features = featuresData.map((feature, index) => ({
    ...feature,
    icon: featureIcons[index] || Eye,
    color: featureColors[index] || '#4169E1',
  }));

  const trustBadges = t('parentDashboard.trustBadges', { returnObjects: true }) || [];
  const badgeColors = [
    { bg: 'bg-green-50', text: 'text-green-700' },
    { bg: 'bg-blue-50', text: 'text-blue-700' },
    { bg: 'bg-purple-50', text: 'text-purple-700' },
    { bg: 'bg-yellow-50', text: 'text-yellow-700' },
  ];

  return (
    <section id="for-parents" className="py-16 lg:py-20 bg-gradient-to-b from-blue-50/50 to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-56 h-56 bg-blue-200/15 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-comic mb-3">
            <span className="text-gray-900">{t('parentDashboard.title')} </span>
            <span className="text-purple-600">{t('parentDashboard.titleHighlight')}</span>
          </h2>
          <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto">
            {t('parentDashboard.subtitle')}
          </p>
        </motion.div>

        {/* Compact 3x2 grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${feature.color}15` }}
                >
                  <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm mb-0.5">{feature.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust badges - consolidated */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          {trustBadges.map((badge, index) => (
            <span
              key={badge}
              className={`text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black ${badgeColors[index % badgeColors.length].bg} ${badgeColors[index % badgeColors.length].text}`}
            >
              {badge}
            </span>
          ))}
        </motion.div>

        {/* Parent voice quote */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center text-gray-500 text-sm md:text-base italic max-w-lg mx-auto"
        >
          "{t('parentDashboard.parentVoice', "I checked the app after bedtime—she'd done 45 minutes of extra practice. On her own. I nearly cried.")}"
        </motion.p>
      </div>
    </section>
  );
};

export default ParentDashboardSection;
