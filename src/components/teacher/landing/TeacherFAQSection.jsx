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
      question: t('landing.faq.q1.question', 'What is included on the free plan?'),
      answer: t('landing.faq.q1.answer', 'The free plan includes unlimited generation and preview across lesson plans, quizzes, flashcards, weekly prep, IEP goals, substitute plans, communications, and more. You also get 3 exports each month before needing Teacher Unlimited.'),
    },
    {
      question: t('landing.faq.q2.question', 'How is this different from Teachers Pay Teachers?'),
      answer: t('landing.faq.q2.answer', 'Teachers Pay Teachers gives you fixed resources. Ollie plans and generates materials for your actual classroom — your curriculum, your student groups, your teaching style, and your weekly needs. The more you use Ollie, the better it gets.'),
    },
    {
      question: t('landing.faq.q3.question', 'How does Ollie personalize my materials?'),
      answer: t('landing.faq.q3.answer', 'After signing up, you tell Ollie about your grades, subjects, curriculum, and student groups. Ollie uses that classroom memory to generate better weekly plans and materials, then refines its output based on every approval, edit, and regeneration.'),
    },
    {
      question: t('landing.faq.q4.question', 'How much does Teacher Unlimited cost?'),
      answer: t('landing.faq.q4.answer', 'Teacher Unlimited is $9.99/month or $95.99/year. It removes the free plan export cap and gives you unlimited exports across PDF, PowerPoint, and Google Drive.'),
    },
    {
      question: t('landing.faq.q5.question', 'How does it work?'),
      answer: t('landing.faq.q5.answer', 'Sign up free, tell Ollie about your classroom, then start with Weekly Prep or ask for a specific resource. Review what Ollie made, export what you need, and let your feedback improve the next round.'),
    },
    {
      question: t('landing.faq.q6.question', 'What about Weekly Prep?'),
      answer: t('landing.faq.q6.answer', 'Weekly Prep is the highest-leverage workflow in Orbit Learn. Ollie generates a week of differentiated warm-ups, lessons, worksheets, and exit tickets so you can review the week instead of building it from scratch.'),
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
                {t('landing.faq.badge1', '3 free exports/month')}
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
