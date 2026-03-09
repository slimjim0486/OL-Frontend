import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mic, FileText, Target, Sparkles, ArrowRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherToolkitSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();

  const tools = [
    {
      icon: Mic,
      title: t('landing.toolkit.audioUpdates.title', 'Audio Updates'),
      description: t('landing.toolkit.audioUpdates.description', '2-5 minute podcast-style class summaries for parents'),
      color: '#D4A853', // gold
      isNew: true,
    },
    {
      icon: FileText,
      title: t('landing.toolkit.subPlans.title', 'Sub Plans'),
      description: t('landing.toolkit.subPlans.description', 'Complete substitute plans generated in under 60 seconds'),
      color: '#2D5A4A', // chalk
      isNew: true,
    },
    {
      icon: Target,
      title: t('landing.toolkit.iepGoals.title', 'IEP Goals'),
      description: t('landing.toolkit.iepGoals.description', 'SMART goals with accommodations for 13+ disability categories'),
      color: '#7BAE7F', // sage
      isNew: true,
    },
  ];

  return (
    <section className="py-12 lg:py-16 bg-teacher-paper relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header - minimal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-3 py-1.5 rounded-full font-bold text-xs border border-teacher-gold/25 mb-4">
            <Sparkles className="w-3 h-3" />
            {t('landing.toolkit.badge', 'More Ways Ollie Can Help')}
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-display">
            <span className="text-teacher-ink">{t('landing.toolkit.headline', 'Beyond lessons.')} </span>
            <span className="text-teacher-chalk">{t('landing.toolkit.headlineHighlight', 'Real teacher tools.')}</span>
          </h2>
        </motion.div>

        {/* Tools Row */}
        <div className="grid sm:grid-cols-3 gap-4">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="relative bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              {/* New badge */}
              {tool.isNew && (
                <span className="absolute -top-2 -right-2 rtl:-right-auto rtl:-left-2 bg-teacher-terracotta text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-black">
                  {t('landing.toolkit.newBadge', 'NEW')}
                </span>
              )}

              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${tool.color}20` }}
                >
                  <tool.icon className="w-5 h-5" style={{ color: tool.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-teacher-ink text-sm mb-0.5">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-teacher-inkLight leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Section CTA - Chalkboard Style */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center mt-10"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group inline-block relative"
          >
            {/* Chalkboard background */}
            <div className="relative bg-teacher-chalk px-8 py-4 rounded-lg border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              {/* Chalk dust texture effect */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                                    radial-gradient(circle at 80% 30%, white 1px, transparent 1px),
                                    radial-gradient(circle at 40% 70%, white 1px, transparent 1px)`,
                  backgroundSize: '20px 20px'
                }}
              />

              {/* Content */}
              <div className="relative flex items-center gap-4">
                {/* Chalk icon */}
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center border border-white/30">
                  <span className="text-lg">🎯</span>
                </div>

                <div className="text-left rtl:text-right">
                  <span className="block text-white font-black text-sm tracking-wide" style={{ fontFamily: 'inherit' }}>
                    {t('landing.toolkit.ctaTitle', 'Included free on all plans')}
                  </span>
                  <span className="flex items-center gap-1.5 text-white/80 font-medium text-xs mt-0.5">
                    {t('landing.toolkit.ctaSubtitle', 'Try the full toolkit')}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </span>
                </div>
              </div>

              {/* Chalk underline animation */}
              <motion.div
                className="absolute bottom-2 left-8 right-8 h-0.5 bg-teacher-gold/60 rounded-full origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.4 }}
              />
            </div>

            {/* Floating chalk piece */}
            <motion.div
              animate={{ rotate: [0, 10, 0], y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-2 -right-2 w-6 h-2 bg-white rounded-full border border-black/20 shadow-sm"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherToolkitSection;
