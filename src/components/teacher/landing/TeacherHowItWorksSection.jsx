import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Wand2, ThumbsUp, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherHowItWorksSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();

  const steps = [
    {
      number: '01',
      icon: MessageSquare,
      title: t('landing.howItWorks.step1.title', 'Tell Ollie About You'),
      description: t('landing.howItWorks.step1.description', '3-minute conversational onboarding. Tell Ollie your grade, subjects, curriculum, and student groups.'),
      color: '#2D5A4A',
      details: [
        t('landing.howItWorks.step1.detail1', 'Grade level and subjects'),
        t('landing.howItWorks.step1.detail2', 'Curriculum framework'),
        t('landing.howItWorks.step1.detail3', 'Student groups and needs'),
      ],
    },
    {
      number: '02',
      icon: Wand2,
      title: t('landing.howItWorks.step2.title', 'Ask for What You Need'),
      description: t('landing.howItWorks.step2.description', 'Start with a lesson, quiz, parent email, sub plan, IEP draft, or a full week if that is the job at hand.'),
      color: '#D4A853',
      details: [
        t('landing.howItWorks.step2.detail1', 'Natural chat with artifact-specific prompts'),
        t('landing.howItWorks.step2.detail2', 'Auto-differentiated for your groups'),
        t('landing.howItWorks.step2.detail3', '13+ content types available'),
      ],
    },
    {
      number: '03',
      icon: ThumbsUp,
      title: t('landing.howItWorks.step3.title', 'Approve, Edit, Download'),
      description: t('landing.howItWorks.step3.description', 'Review materials. Every approve, edit, or regenerate teaches Ollie your preferences.'),
      color: '#7BAE7F',
      details: [
        t('landing.howItWorks.step3.detail1', 'One-click approve or regenerate'),
        t('landing.howItWorks.step3.detail2', 'Download as PDF, PPTX, or print'),
        t('landing.howItWorks.step3.detail3', 'Ollie learns from every interaction'),
      ],
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-teacher-paper via-teacher-cream to-white relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: `
              linear-gradient(rgba(212,168,83,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(212,168,83,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <motion.div
        animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
        transition={{ duration: 7, repeat: Infinity }}
        className="absolute top-32 left-[5%] w-16 h-16 bg-teacher-gold/20 rounded-2xl border-2 border-teacher-gold/30 hidden lg:block"
      />
      <motion.div
        animate={{ y: [8, -8, 8] }}
        transition={{ duration: 5, repeat: Infinity }}
        className="absolute bottom-40 right-[8%] w-12 h-12 bg-teacher-chalk/15 rounded-full border-2 border-teacher-chalk/25 hidden lg:block"
      />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-terracotta/10 text-teacher-terracotta px-4 py-2 rounded-full font-bold text-sm border border-teacher-terracotta/20 mb-6">
            <Sparkles className="w-4 h-4" />
            {t('landing.howItWorks.badge', 'Quick Setup')}
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display mb-4">
            <span className="text-teacher-ink">{t('landing.howItWorks.headline', 'From Sign-Up to')} </span>
            <span className="text-teacher-chalk">{t('landing.howItWorks.headlineHighlight', 'First Draft')}</span>
            <span className="text-teacher-ink">{t('landing.howItWorks.headline2', ' in 5 Minutes')}</span>
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-24 left-[16.5%] right-[16.5%] h-1 bg-gradient-to-r from-teacher-chalk via-teacher-gold to-teacher-sage rounded-full" />

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                <div className="bg-white rounded-2xl md:rounded-3xl border-3 md:border-4 border-black p-5 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[7px_7px_0px_0px_rgba(0,0,0,1)] md:hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-4px] transition-all duration-300 h-full">
                  {/* Number Badge */}
                  <div
                    className="absolute -top-4 md:-top-5 left-6 md:left-8 w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl border-3 md:border-4 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] md:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    style={{ backgroundColor: step.color }}
                  >
                    <span className="text-white font-black text-sm md:text-lg">{step.number}</span>
                  </div>

                  {/* Icon */}
                  <div className="mt-4 md:mt-6 mb-4 md:mb-6">
                    <div
                      className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl border-2 md:border-3 border-black flex items-center justify-center"
                      style={{ backgroundColor: `${step.color}15` }}
                    >
                      <step.icon className="w-6 h-6 md:w-8 md:h-8" style={{ color: step.color }} />
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg md:text-xl font-black font-display text-teacher-ink mb-2 md:mb-3">
                    {step.title}
                  </h3>

                  <p className="text-sm md:text-base text-teacher-inkLight mb-4 md:mb-6 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Details */}
                  <ul className="space-y-1.5 md:space-y-2">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-1.5 md:gap-2">
                        <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" style={{ color: step.color }} />
                        <span className="text-xs md:text-sm text-teacher-ink font-medium">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Arrow - mobile only */}
                {index < steps.length - 1 && (
                  <div className="sm:hidden flex justify-center my-4">
                    <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                      <ArrowRight className="w-6 h-6 text-teacher-chalk rotate-90" />
                    </motion.div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-center mt-12 md:mt-16"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="inline-flex items-center gap-2 bg-teacher-chalk text-white font-bold text-lg px-8 py-4 rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] transition-all"
          >
            {t('landing.howItWorks.ctaButton', 'Start Your 5-Minute Setup')}
            <ArrowRight className="w-5 h-5 rtl:rotate-180" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherHowItWorksSection;
