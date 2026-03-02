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
      question: t('landing.faq.q1.question', 'What can Ollie generate for free?'),
      answer: t('landing.faq.q1.answer', 'Ollie generates unlimited teaching resources for free — lesson plans, quizzes, flashcards, worksheets, warm-ups, exit tickets, IEP goals, substitute plans, parent emails, and report comments. Every resource is standards-aligned and auto-differentiated for your student groups (above grade, on level, below grade, and ELL). You only pay a small fee when you want to download as PDF or PowerPoint.'),
    },
    {
      question: t('landing.faq.q2.question', 'How is this different from Teachers Pay Teachers?'),
      answer: t('landing.faq.q2.answer', 'Teachers Pay Teachers sells generic templates made by other teachers. Orbit Learn creates resources personalized by AI specifically for YOUR classroom — your grade level, your curriculum, your student groups. Every material is freshly generated and differentiated, not a one-size-fits-all PDF. Plus, Ollie learns your teaching style over time, so materials get better the more you use them. And generation is completely free.'),
    },
    {
      question: t('landing.faq.q3.question', 'How does Ollie personalize my materials?'),
      answer: t('landing.faq.q3.answer', 'After signing up, you complete a 3-minute chat with Ollie where you share your grade level, subjects, curriculum framework, and student groups. Ollie then generates every resource tailored to your specific classroom. Over time, Ollie also learns from your feedback — when you approve, edit, or regenerate materials, it adapts across 7 style dimensions including tone, scaffolding level, and question format.'),
    },
    {
      question: t('landing.faq.q4.question', 'Is it really free to use?'),
      answer: t('landing.faq.q4.answer', 'Yes! Generating content is completely free with no limits. You can create as many lesson plans, quizzes, flashcards, and other resources as you need. You only pay a small per-download fee when you want to export as PDF or PowerPoint.'),
    },
    {
      question: t('landing.faq.q5.question', 'How does it work?'),
      answer: t('landing.faq.q5.answer', 'Sign up free, tell Ollie about your classroom in a quick chat, then start asking for what you need. Say "Create a 3rd grade fractions quiz" or "Plan my week" and Ollie generates it right in the conversation. Review, approve, edit, or regenerate — then download when ready.'),
    },
    {
      question: t('landing.faq.q6.question', 'What about Weekly Prep?'),
      answer: t('landing.faq.q6.answer', 'Say "Plan my week" and Ollie generates a full week of differentiated materials — warm-ups, lessons, worksheets, and exit tickets for every subject, every day. Review and approve each material individually or approve all at once.'),
    },
    {
      question: t('landing.faq.q7.question', 'What curricula do you support?'),
      answer: t('landing.faq.q7.answer', 'Ollie supports 6 curriculum frameworks with deep, native understanding: American (Common Core), British (National Curriculum), IB (PYP), CBSE, ICSE, and Arabic (MOE). Each curriculum gets the right question formats, feedback styles, and assessment approaches — not just topic alignment.'),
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

        {/* Final nudge CTA - Get Started */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mt-12 pt-8 border-t border-teacher-ink/10"
        >
          <div className="text-center">
            <p className="text-sm text-teacher-inkLight mb-4">
              {t('landing.faq.ctaSubtitle', 'Ready to get personalized teaching resources?')}
            </p>
            <Link
              to={buildPath('/teacher/signup')}
              className="group inline-flex items-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink font-bold px-6 py-3 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all"
            >
              <span>{t('landing.faq.ctaButton', 'Get Started Free')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
            <div className="flex items-center justify-center gap-3 mt-4 text-xs text-teacher-inkLight">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                {t('landing.faq.badge1', 'Free to generate')}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                {t('landing.faq.badge2', 'No credit card required')}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherFAQSection;
