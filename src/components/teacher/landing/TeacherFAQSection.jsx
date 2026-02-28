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
      question: t('landing.faq.q1.question', "What's included in a teaching resource package?"),
      answer: t('landing.faq.q1.answer', 'Each package includes a complete set of differentiated teaching resources — lesson plans, warm-ups, worksheets, exit tickets, quizzes, flashcards, activities, and homework. Every resource is standards-aligned to your curriculum and automatically differentiated for your student groups (above grade, on level, below grade, and ELL). Package size varies from ~50 resources (Starter Kit) to ~2,000 resources (Year-Round Classroom).'),
    },
    {
      question: t('landing.faq.q2.question', 'How is this different from Teachers Pay Teachers?'),
      answer: t('landing.faq.q2.answer', 'Teachers Pay Teachers sells generic templates made by other teachers. Orbit Learn creates resources personalized by AI specifically for YOUR classroom — your grade level, your curriculum, your student groups. Every material is freshly generated and differentiated, not a one-size-fits-all PDF. Plus, Ollie learns your teaching style over time, so materials get better the more you use them.'),
    },
    {
      question: t('landing.faq.q3.question', 'How does Ollie personalize my materials?'),
      answer: t('landing.faq.q3.answer', 'After purchasing, you complete a 3-minute chat with Ollie where you share your grade level, subjects, curriculum framework, and student groups. Ollie then generates every resource tailored to your specific classroom. Over time, Ollie also learns from your feedback — when you approve, edit, or regenerate materials, it adapts across 7 style dimensions including tone, scaffolding level, and question format.'),
    },
    {
      question: t('landing.faq.q4.question', 'Can I preview materials before buying?'),
      answer: t('landing.faq.q4.answer', 'Yes! Each product page in our store includes sample previews so you can see the quality and style of resources before purchasing. You can also see examples of how materials are differentiated for different student groups.'),
    },
    {
      question: t('landing.faq.q5.question', 'What happens after I purchase?'),
      answer: t('landing.faq.q5.answer', "Your materials begin generating within minutes of completing the onboarding chat. For instant-delivery packages, you'll have everything ready to review right away. For progressive packages (Semester Saver, Year-Round), you get your first batch immediately and then receive new content weekly. Review each material, approve or regenerate, then download as PDF or PowerPoint."),
    },
    {
      question: t('landing.faq.q6.question', 'Do you offer refunds?'),
      answer: t('landing.faq.q6.answer', "Absolutely. We offer a 30-day satisfaction guarantee on all packages. If you're not happy with your materials, we'll either regenerate them with different parameters or issue a full refund — no questions asked."),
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

        {/* Final nudge CTA - Browse Packages */}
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
              to={buildPath('/teacher/store')}
              className="group inline-flex items-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink font-bold px-6 py-3 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all"
            >
              <span>{t('landing.faq.ctaButton', 'Browse Packages')}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
            <div className="flex items-center justify-center gap-3 mt-4 text-xs text-teacher-inkLight">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                {t('landing.faq.badge1', 'Starting at $29')}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-teacher-sage rounded-full" />
                {t('landing.faq.badge2', '30-day guarantee')}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherFAQSection;
