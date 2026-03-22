import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { GraduationCap, MessageSquare, Star, BarChart3 } from 'lucide-react';

const TeacherCurriculumSection = () => {
  const { t } = useTranslation('teacher');
  const [activeTab, setActiveTab] = useState(0);

  const curricula = useMemo(() => [
    {
      name: t('landing.curriculum.american.name', 'American'),
      code: 'Common Core',
      philosophy: t('landing.curriculum.american.philosophy', 'Standards-based learning with emphasis on critical thinking and real-world connections.'),
      questionExample: t('landing.curriculum.american.question', '"Maria has 3/4 of a pizza. She gives 1/8 to her friend. Explain your thinking: How much does she have left?"'),
      feedbackExample: t('landing.curriculum.american.feedback', '"Excellent! I notice you used a great strategy!"'),
      assessment: t('landing.curriculum.american.assessment', 'Star ratings (1-5) with growth mindset feedback'),
      color: '#3B82F6',
    },
    {
      name: t('landing.curriculum.british.name', 'British'),
      code: 'NC',
      philosophy: t('landing.curriculum.british.philosophy', 'Structured mastery approach with clear progression through key stages.'),
      questionExample: t('landing.curriculum.british.question', '"Calculate 3/4 + 1/8. Show your working and explain how you found a common denominator."'),
      feedbackExample: t('landing.curriculum.british.feedback', '"Well done! You\'ve mastered this step. Can you think of another way?"'),
      assessment: t('landing.curriculum.british.assessment', 'Descriptive levels: Working towards / At expected / Greater depth'),
      color: '#2D5A4A',
    },
    {
      name: t('landing.curriculum.ib.name', 'IB'),
      code: 'PYP',
      philosophy: t('landing.curriculum.ib.philosophy', 'Inquiry-based learning that develops internationally-minded students.'),
      questionExample: t('landing.curriculum.ib.question', '"What do you notice about the fractions 3/4 and 1/8? What connections can you make?"'),
      feedbackExample: t('landing.curriculum.ib.feedback', '"What an interesting way to think about this! What else could you explore?"'),
      assessment: t('landing.curriculum.ib.assessment', 'No scores shown -- conceptual understanding levels with learner profile'),
      color: '#D4A853',
    },
    {
      name: t('landing.curriculum.cbse.name', 'CBSE'),
      code: 'CBSE',
      philosophy: t('landing.curriculum.cbse.philosophy', 'Comprehensive and rigorous academic program with structured mark-based assessment.'),
      questionExample: t('landing.curriculum.cbse.question', '"Q1. Simplify: 3/4 + 1/8 [2 marks]. Show your working."'),
      feedbackExample: t('landing.curriculum.cbse.feedback', '"Very good! That\'s the correct answer. Score: 2/2 marks"'),
      assessment: t('landing.curriculum.cbse.assessment', 'Percentage scores with marks-based tracking'),
      color: '#C75B39',
    },
    {
      name: t('landing.curriculum.icse.name', 'ICSE'),
      code: 'ICSE',
      philosophy: t('landing.curriculum.icse.philosophy', 'Balanced curriculum with emphasis on analytical skills and application.'),
      questionExample: t('landing.curriculum.icse.question', '"Solve the following showing all steps: 3/4 + 1/8. Express in lowest terms."'),
      feedbackExample: t('landing.curriculum.icse.feedback', '"Excellent work! Your presentation is clear and methodical."'),
      assessment: t('landing.curriculum.icse.assessment', 'Percentage with detailed working marks'),
      color: '#7B5EA7',
    },
    {
      name: t('landing.curriculum.arabic.name', 'Arabic'),
      code: 'MOE',
      philosophy: t('landing.curriculum.arabic.philosophy', 'Culturally rooted education blending modern pedagogy with Arabic traditions.'),
      questionExample: t('landing.curriculum.arabic.question', '"Solve: 3/4 + 1/8 with clear steps, showing the common denominator method."'),
      feedbackExample: t('landing.curriculum.arabic.feedback', '"Excellent effort! You demonstrated strong mathematical understanding."'),
      assessment: t('landing.curriculum.arabic.assessment', 'Percentage-based with teacher comments'),
      color: '#7BAE7F',
    },
  ], [t]);

  const activeCurriculum = curricula[activeTab];

  return (
    <section className="py-10 md:py-16 lg:py-24 bg-gradient-to-b from-white to-teacher-cream relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-teacher-gold/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-sage/15 text-teacher-sage px-4 py-2 rounded-full font-bold text-sm border border-teacher-sage/25 mb-6">
            <GraduationCap className="w-4 h-4" />
            {t('landing.curriculum.badge', '6 Curricula')}
          </span>

          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">{t('landing.curriculum.headline', 'Speaks Your Curriculum ')} </span>
            <span className="text-teacher-chalk">{t('landing.curriculum.headlineHighlight', 'Fluently')}</span>
          </h2>

          <p className="text-base md:text-lg text-teacher-inkLight max-w-2xl mx-auto">
            {t('landing.curriculum.subheadline', "Not just aligned -- deeply aware. Ollie understands how British teachers assess, how IB encourages inquiry, and how CBSE structures marks.")}
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide md:justify-center md:flex-wrap -mx-6 px-6 md:mx-0 md:px-0">
          {curricula.map((curr, i) => (
            <button
              key={curr.name}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2 rounded-xl text-sm font-bold border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all whitespace-nowrap ${
                activeTab === i
                  ? 'text-white -translate-y-0.5'
                  : 'bg-white text-teacher-ink hover:bg-gray-50'
              }`}
              style={activeTab === i ? { backgroundColor: curr.color } : {}}
            >
              {curr.name}
              <span className="ml-1 text-xs opacity-70">({curr.code})</span>
            </button>
          ))}
        </div>

        {/* Curriculum Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-2xl border-3 md:border-4 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] md:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
          >
            {/* Header bar */}
            <div
              className="px-6 py-4 border-b-3 border-black"
              style={{ backgroundColor: `${activeCurriculum.color}15` }}
            >
              <h3 className="font-black font-display text-lg text-teacher-ink">
                {activeCurriculum.name} <span className="text-teacher-inkLight font-normal text-sm">({activeCurriculum.code})</span>
              </h3>
              <p className="text-sm text-teacher-inkLight mt-1">{activeCurriculum.philosophy}</p>
            </div>

            <div className="p-6 space-y-5">
              {/* Question Format */}
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${activeCurriculum.color}15` }}>
                  <MessageSquare className="w-4 h-4" style={{ color: activeCurriculum.color }} />
                </div>
                <div>
                  <p className="text-xs font-bold text-teacher-inkLight uppercase tracking-wider mb-1">
                    {t('landing.curriculum.questionLabel', 'Question Format')}
                  </p>
                  <p className="text-sm text-teacher-ink italic bg-teacher-cream/50 p-3 rounded-lg border border-teacher-ink/5">
                    {activeCurriculum.questionExample}
                  </p>
                </div>
              </div>

              {/* Feedback Style */}
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${activeCurriculum.color}15` }}>
                  <Star className="w-4 h-4" style={{ color: activeCurriculum.color }} />
                </div>
                <div>
                  <p className="text-xs font-bold text-teacher-inkLight uppercase tracking-wider mb-1">
                    {t('landing.curriculum.feedbackLabel', 'Feedback Style')}
                  </p>
                  <p className="text-sm text-teacher-ink italic bg-teacher-cream/50 p-3 rounded-lg border border-teacher-ink/5">
                    {activeCurriculum.feedbackExample}
                  </p>
                </div>
              </div>

              {/* Assessment */}
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${activeCurriculum.color}15` }}>
                  <BarChart3 className="w-4 h-4" style={{ color: activeCurriculum.color }} />
                </div>
                <div>
                  <p className="text-xs font-bold text-teacher-inkLight uppercase tracking-wider mb-1">
                    {t('landing.curriculum.assessmentLabel', 'Assessment Approach')}
                  </p>
                  <p className="text-sm text-teacher-ink font-medium">{activeCurriculum.assessment}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default TeacherCurriculumSection;
