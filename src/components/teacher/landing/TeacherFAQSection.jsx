import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherFAQSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: t('landing.faq.q1.question', 'What makes Ollie different from ChatGPT?'),
      answer: t('landing.faq.q1.answer', 'ChatGPT starts from zero every conversation. Ollie remembers your grade level, subjects, curriculum framework, student groups, teaching style, and favorite formats. It learns from every interaction -- when you approve, edit, or regenerate materials, Ollie adapts. Plus, features like "Plan My Week" generate a full week of differentiated materials in one click, something generic AI tools can\'t do.'),
    },
    {
      question: t('landing.faq.q2.question', 'Is weekly planning really free?'),
      answer: t('landing.faq.q2.answer', 'Yes. All AI features are completely free -- agent memory, weekly prep, differentiation, all 13+ content types. You can generate and preview unlimited materials at no cost. You get 3 free exports each month (PDF, PowerPoint, or Google Drive), then you can upgrade to Teacher Unlimited for $9.99/month.'),
    },
    {
      question: t('landing.faq.q3.question', 'How does Ollie learn my teaching style?'),
      answer: t('landing.faq.q3.answer', 'Ollie uses reinforcement learning from your feedback. Every time you approve a material, it reinforces your favorites. When you edit something, it learns your preferences. When you regenerate, it learns what to avoid. Over time, Ollie adapts across 7 style dimensions -- tone, scaffolding level, question format, visual preferences, and more. Most teachers notice a significant improvement by week 3-4.'),
    },
    {
      question: t('landing.faq.q4.question', 'What curricula does Ollie support?'),
      answer: t('landing.faq.q4.answer', 'Ollie supports 6 curriculum frameworks with deep, native understanding -- not just alignment. American (Common Core), British (National Curriculum), IB (PYP), CBSE, ICSE, and Arabic (MOE). Each curriculum gets the right question format, feedback style, and assessment approach. A British teacher gets descriptive levels, while a CBSE teacher gets percentage marks.'),
    },
    {
      question: t('landing.faq.q5.question', 'How does auto-differentiation work?'),
      answer: t('landing.faq.q5.answer', 'During onboarding, you tell Ollie about your student groups (e.g., advanced, on-level, below-level, ELL). After that, every material Ollie generates automatically includes differentiated versions for each group. Worksheets get scaffolding adjustments, quizzes get complexity changes, and lessons get modified pacing -- all without extra work from you.'),
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 lg:py-20 bg-gradient-to-b from-white to-teacher-cream relative overflow-hidden">
      <div className="max-w-2xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header - simplified */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display mb-3">
            <span className="text-teacher-ink">{t('landing.faq.headline', 'Common')} </span>
            <span className="text-teacher-chalk">{t('landing.faq.headlineHighlight', 'Questions')}</span>
          </h2>
        </motion.div>

        {/* FAQ Accordion - compact */}
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-teacher-cream/50 transition-colors"
              >
                <span className="font-bold text-sm text-teacher-ink pr-4">{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0 w-7 h-7 bg-teacher-chalk/10 rounded-full flex items-center justify-center"
                >
                  <ChevronDown className="w-4 h-4 text-teacher-chalk" />
                </motion.div>
              </button>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 pt-0">
                      <div className="h-px bg-teacher-ink/10 mb-3" />
                      <p className="text-sm text-teacher-inkLight leading-relaxed">{faq.answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Simple help link */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-8 text-sm text-teacher-inkLight"
        >
          {t('landing.faq.moreQuestions', 'More questions?')}{' '}
          <a
            href="mailto:support@orbitlearn.com"
            className="text-teacher-chalk font-bold hover:underline"
          >
            {t('landing.faq.emailUs', 'Email us')}
          </a>
        </motion.p>

        {/* Final nudge CTA - Gold Star Achievement Style */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mt-12 pt-8 border-t border-teacher-ink/10"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group block max-w-sm mx-auto"
          >
            {/* Achievement card */}
            <div className="relative bg-gradient-to-br from-teacher-gold/10 via-white to-teacher-sage/10 p-6 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all">
              {/* Gold star badge */}
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-5 left-1/2 -translate-x-1/2"
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-teacher-gold rounded-full border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
                    <span className="text-xl">⭐</span>
                  </div>
                  {/* Sparkle effects */}
                  <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute -top-1 -right-1 w-3 h-3 bg-teacher-gold rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.8, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                    className="absolute -bottom-0.5 -left-1 w-2 h-2 bg-teacher-gold rounded-full"
                  />
                </div>
              </motion.div>

              {/* Content */}
              <div className="text-center mt-4">
                <h3 className="text-teacher-ink font-black text-lg mb-1">
                  {t('landing.faq.ctaTitle', 'Ready to level up?')}
                </h3>
                <p className="text-teacher-inkLight text-sm mb-4">
                  {t('landing.faq.ctaSubtitle', 'Join thousands of teachers saving 10+ hours every week')}
                </p>

                {/* Button */}
                <div className="inline-flex items-center gap-2 bg-teacher-chalk text-white font-bold px-6 py-3 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
                  <span>{t('landing.faq.ctaButton', 'Start Free Today')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </div>

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-3 mt-4 text-xs text-teacher-inkLight">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                    {t('landing.faq.badge1', 'No credit card')}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                    {t('landing.faq.badge2', 'Cancel anytime')}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherFAQSection;
