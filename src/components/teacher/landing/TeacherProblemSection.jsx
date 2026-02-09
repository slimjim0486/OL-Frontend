import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Clock, RefreshCcw, Users } from 'lucide-react';

const TeacherProblemSection = () => {
  const { t } = useTranslation('teacher');

  const painPoints = [
    {
      icon: Clock,
      title: t('landing.problem.card1.title', 'Sunday Night Prep'),
      description: t('landing.problem.card1.description', 'Hours building materials from scratch, every single week.'),
      color: '#C75B39',
      bgColor: '#C75B3915',
      rotate: '-2deg',
    },
    {
      icon: RefreshCcw,
      title: t('landing.problem.card2.title', 'Copy-Paste AI'),
      description: t('landing.problem.card2.description', "Generic tools that forget you every time you open them."),
      color: '#5A6B7C',
      bgColor: '#5A6B7C10',
      rotate: '1deg',
    },
    {
      icon: Users,
      title: t('landing.problem.card3.title', 'Differentiation Overwhelm'),
      description: t('landing.problem.card3.description', '3-4 versions of everything for different learners. Every. Single. Day.'),
      color: '#7B5EA7',
      bgColor: '#7B5EA710',
      rotate: '-1deg',
    },
  ];

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-b from-teacher-cream to-teacher-paper relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-display leading-tight mb-4">
            <span className="text-teacher-ink">{t('landing.problem.headline', "You Didn't Become a Teacher to Spend Sundays on ")} </span>
            <span className="text-teacher-terracotta">{t('landing.problem.headlineHighlight', 'Lesson Plans')}</span>
          </h2>

          <p className="text-base md:text-lg text-teacher-inkLight max-w-2xl mx-auto">
            {t('landing.problem.subheadline', 'Yet here you are -- planning, differentiating, reporting, documenting. Every AI tool promises to help, but none of them actually remember your classroom.')}
          </p>
        </motion.div>

        {/* Pain point cards */}
        <div className="grid sm:grid-cols-3 gap-4 md:gap-6 mb-12">
          {painPoints.map((point, index) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 20, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: point.rotate }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ rotate: '0deg', y: -4 }}
              className="bg-white p-5 md:p-6 rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-default"
            >
              {/* Sticky note tape */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3 bg-teacher-cream/80 border border-black/10 rounded-sm hidden sm:block" />

              <div
                className="w-12 h-12 rounded-xl border-3 border-black flex items-center justify-center mb-4"
                style={{ backgroundColor: point.bgColor }}
              >
                <point.icon className="w-6 h-6" style={{ color: point.color }} />
              </div>

              <h3 className="font-black font-display text-teacher-ink text-lg mb-2">{point.title}</h3>
              <p className="text-sm text-teacher-inkLight leading-relaxed">{point.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Transition text */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-lg md:text-xl font-bold text-teacher-chalk italic">
            {t('landing.problem.transition', 'What if your AI assistant actually knew your classroom?')}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherProblemSection;
