import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  FileSearch,
  Target,
  Globe2,
  BookOpenCheck,
  CheckCircle2
} from 'lucide-react';

// Curriculum badge data with country context
const curriculaBadges = [
  { code: 'UK', name: 'British NC', flag: '🇬🇧', color: '#1e40af' },
  { code: 'IN', name: 'CBSE India', flag: '🇮🇳', color: '#ea580c' },
  { code: 'US', name: 'Common Core', flag: '🇺🇸', color: '#dc2626' },
  { code: 'IB', name: 'IB PYP', flag: '🌍', color: '#059669' },
];

const CurriculumSection = () => {
  const { t } = useTranslation('landing');

  // Feature cards with icons and colors - using updated copy
  const features = [
    {
      icon: FileSearch,
      color: '#4169E1',
      title: t('curriculum.features.match.title', 'Upload anything, we figure it out'),
      description: t('curriculum.features.match.description', 'Worksheet, textbook photo, PDF. Our AI identifies the exact standard in seconds.'),
    },
    {
      icon: Target,
      color: '#32CD32',
      title: t('curriculum.features.progress.title', 'Progress you can trust'),
      description: t('curriculum.features.progress.description', "See mastery against real curriculum goals—not vague topics like 'getting better at math.'"),
    },
    {
      icon: Globe2,
      color: '#9B59B6',
      title: t('curriculum.features.curricula.title', 'Built for international schools'),
      description: t('curriculum.features.curricula.description', "Whether you're in Dubai, Riyadh, Doha, or Mumbai—we know your curriculum."),
    },
    {
      icon: BookOpenCheck,
      color: '#FF6B35',
      title: t('curriculum.features.standards.title', '4,000+ standards mapped'),
      description: t('curriculum.features.standards.description', 'Every learning objective in Math, English, Science, and Social Studies. K through 8th grade. Nothing falls through.'),
    },
  ];

  return (
    <section
      id="curriculum"
      className="py-16 lg:py-24 bg-gradient-to-b from-white via-emerald-50/30 to-white relative overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-20 left-0 w-64 h-64 bg-emerald-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-0 w-72 h-72 bg-blue-200/15 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-purple-200/10 rounded-full blur-3xl" />

      {/* Floating decorative elements */}
      <motion.div
        animate={{ y: [-8, 8, -8], rotate: [-3, 3, -3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-32 right-[8%] hidden md:block"
      >
        <div className="w-12 h-12 bg-nanobanana-green/20 rounded-xl border-2 border-nanobanana-green/40 flex items-center justify-center">
          <span className="text-xl">📚</span>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [6, -6, 6], rotate: [5, -5, 5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute bottom-40 left-[5%] hidden md:block"
      >
        <div className="w-10 h-10 bg-nanobanana-blue/20 rounded-full border-2 border-nanobanana-blue/40 flex items-center justify-center">
          <span className="text-lg">✓</span>
        </div>
      </motion.div>

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          {/* Headline */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] font-black font-comic mb-4 leading-tight">
            <span className="text-gray-900">{t('curriculum.title', 'Finally—tutoring that knows')} </span>
            <span className="relative inline-block">
              <span className="text-nanobanana-green">{t('curriculum.titleHighlight', "what your school teaches.")}</span>
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="absolute -bottom-1 left-0 w-full h-2 bg-nanobanana-yellow/50 -z-10 origin-left"
              />
            </span>
          </h2>

          {/* Subheadline */}
          <p className="text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {t('curriculum.subtitle', "Most AI tutors guess. Ours knows your exact curriculum—British, CBSE, Common Core, or IB—so every lesson builds toward what's actually on the test.")}
          </p>
        </motion.div>

        {/* Curriculum badges row */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-10"
        >
          {curriculaBadges.map((curriculum, index) => (
            <motion.div
              key={curriculum.code}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + index * 0.08 }}
              whileHover={{ y: -2, scale: 1.03 }}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all cursor-default"
            >
              <span className="text-lg">{curriculum.flag}</span>
              <span className="font-bold text-sm text-gray-800">{curriculum.name}</span>
              <CheckCircle2
                className="w-4 h-4"
                style={{ color: curriculum.color }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Feature cards - 2x2 grid */}
        <div className="grid sm:grid-cols-2 gap-4 md:gap-5 mb-10">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + index * 0.1, duration: 0.5 }}
              whileHover={{ y: -6, scale: 1.015 }}
              className="group bg-white p-5 md:p-6 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              {/* Icon badge */}
              <div
                className="w-12 h-12 md:w-14 md:h-14 rounded-xl border-3 border-black flex items-center justify-center mb-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                style={{ backgroundColor: feature.color }}
              >
                <feature.icon className="w-6 h-6 md:w-7 md:h-7 text-white" strokeWidth={2.5} />
              </div>

              {/* Content */}
              <h3 className="font-bold font-comic text-lg md:text-xl text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Trust indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          {/* Stats line */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 md:gap-3 px-5 py-3 bg-gray-900 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-6">
            <span className="text-nanobanana-yellow font-black text-lg md:text-xl">4,000+</span>
            <span className="text-white text-sm md:text-base">{t('curriculum.trustLine.standards', 'learning standards')}</span>
            <span className="text-gray-500 mx-1">•</span>
            <span className="text-nanobanana-green font-black text-lg md:text-xl">4</span>
            <span className="text-white text-sm md:text-base">{t('curriculum.trustLine.curricula', 'international curricula')}</span>
          </div>

          {/* Parent voice quote */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="text-gray-500 text-sm md:text-base italic max-w-lg mx-auto"
          >
            "{t('curriculum.parentVoice', "Finally—tutoring that actually knows what my child's school teaches.")}"
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
};

export default CurriculumSection;
