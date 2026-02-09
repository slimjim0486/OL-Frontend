import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Clock, Layers, Globe, MapPin } from 'lucide-react';

const TeacherSocialProofBar = () => {
  const { t } = useTranslation('teacher');

  const stats = [
    {
      icon: Clock,
      value: t('landing.socialProof.stat1.value', '10+'),
      label: t('landing.socialProof.stat1.label', 'hours saved/week'),
      color: '#2D5A4A',
    },
    {
      icon: Layers,
      value: t('landing.socialProof.stat2.value', '13+'),
      label: t('landing.socialProof.stat2.label', 'content types'),
      color: '#D4A853',
    },
    {
      icon: Globe,
      value: t('landing.socialProof.stat3.value', '6'),
      label: t('landing.socialProof.stat3.label', 'curricula supported'),
      color: '#C75B39',
    },
    {
      icon: MapPin,
      value: t('landing.socialProof.stat4.value', '8+'),
      label: t('landing.socialProof.stat4.label', 'countries'),
      color: '#7BAE7F',
    },
  ];

  return (
    <section className="py-6 md:py-8 bg-teacher-paper border-y border-teacher-ink/5">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="flex gap-3 md:gap-4 overflow-x-auto pb-1 scrollbar-hide justify-center">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-2.5 bg-white px-4 py-3 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
            >
              <div
                className="w-8 h-8 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: stat.color }}
              >
                <stat.icon className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <span className="font-black text-teacher-ink text-lg leading-none">{stat.value}</span>
                <span className="text-xs text-teacher-inkLight font-medium ml-1">{stat.label}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeacherSocialProofBar;
