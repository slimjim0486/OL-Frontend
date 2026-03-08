import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherFinalCTASection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  return (
    <section className="relative py-16 lg:py-20 overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-teacher-chalk via-teacher-chalkLight to-teacher-sage" />

      {/* Pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
        }}
      />

      {/* Decorative shapes - minimal */}
      <motion.div
        animate={{ y: [-10, 10, -10] }}
        transition={{ duration: 7, repeat: Infinity }}
        className="absolute top-16 left-[15%] w-14 h-14 bg-white/10 rounded-2xl hidden lg:block"
      />
      <motion.div
        animate={{ y: [8, -8, 8] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="absolute bottom-20 right-[20%] w-10 h-10 bg-teacher-gold/30 rounded-full hidden lg:block"
      />

      <div className="max-w-3xl mx-auto px-6 md:px-8 relative z-10 text-center">
        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-display text-white leading-tight mb-4"
        >
          {t('landing.finalCta.headline', 'Teach with an Agent That Knows Your Classroom')}
        </motion.h2>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-base md:text-lg text-white/90 mb-8 max-w-2xl mx-auto"
        >
          {t('landing.finalCta.subheadline', 'Start free, ask Ollie for the materials you need, and upgrade only when unlimited exports become the obvious next step.')}
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group inline-flex items-center justify-center gap-2 bg-teacher-gold text-teacher-ink text-base md:text-lg font-black px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,0.3)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)] transition-all"
          >
            <Sparkles className="w-5 h-5" />
            {t('landing.finalCta.ctaButton', 'Get Started Free')}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </motion.div>

        {/* Price anchor */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-sm text-white/70"
        >
          {t('landing.finalCta.footerNote', 'Unlimited generation • 3 free exports/month • No credit card required')}
        </motion.p>
      </div>
    </section>
  );
};

export default TeacherFinalCTASection;
