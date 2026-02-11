import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, ArrowRight, Sparkles, CheckCircle, Layers, Users } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const SUBJECTS = ['Math', 'ELA'];

const MATERIAL_TYPES = [
  { type: 'warm_up', label: 'Warm-Up', color: '#C75B39' },
  { type: 'lesson', label: 'Lesson', color: '#3B82F6' },
  { type: 'worksheet', label: 'Worksheet', color: '#D4A853' },
  { type: 'exit_ticket', label: 'Exit Ticket', color: '#9333EA' },
];

const DIFF_TABS = ['Base', 'Above', 'On-Level', 'Below', 'ELL'];

const TeacherWeeklyPrepSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [animationPhase, setAnimationPhase] = useState('idle'); // idle, filling, done
  const [filledCells, setFilledCells] = useState([]);
  const [activeDiffTab, setActiveDiffTab] = useState(0);
  const [progress, setProgress] = useState(0);
  const sectionRef = useRef(null);
  const hasAnimated = useRef(false);

  // Build all cells for 2 subjects x 5 days x 4 material types
  const allCells = [];
  for (let si = 0; si < SUBJECTS.length; si++) {
    for (let di = 0; di < DAYS.length; di++) {
      for (let mi = 0; mi < MATERIAL_TYPES.length; mi++) {
        allCells.push({ subject: si, day: di, material: mi });
      }
    }
  }

  // Scroll-triggered animation
  useEffect(() => {
    if (hasAnimated.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          startAnimation();
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const startAnimation = async () => {
    setAnimationPhase('filling');
    setFilledCells([]);
    setProgress(0);

    // Fill cells one by one
    for (let i = 0; i < allCells.length; i++) {
      await delay(60);
      setFilledCells((prev) => [...prev, i]);
      setProgress(Math.round(((i + 1) / allCells.length) * 100));
    }

    await delay(400);
    setAnimationPhase('done');

    // Cycle differentiation tabs
    let tabIndex = 0;
    const tabInterval = setInterval(() => {
      tabIndex = (tabIndex + 1) % DIFF_TABS.length;
      setActiveDiffTab(tabIndex);
    }, 2000);

    return () => clearInterval(tabInterval);
  };

  // Auto-cycle diff tabs after done
  useEffect(() => {
    if (animationPhase !== 'done') return;
    const interval = setInterval(() => {
      setActiveDiffTab((prev) => (prev + 1) % DIFF_TABS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [animationPhase]);

  const isCellFilled = (subjectIdx, dayIdx, materialIdx) => {
    const cellIndex = subjectIdx * (DAYS.length * MATERIAL_TYPES.length) + dayIdx * MATERIAL_TYPES.length + materialIdx;
    return filledCells.includes(cellIndex);
  };

  return (
    <section ref={sectionRef} className="py-16 lg:py-24 bg-gradient-to-b from-teacher-paper to-teacher-cream relative overflow-hidden">
      <div className="absolute top-20 right-10 w-48 h-48 bg-teacher-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-56 h-56 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-terracotta/10 text-teacher-terracotta px-4 py-2 rounded-full font-bold text-sm border border-teacher-terracotta/20 mb-6">
            <Calendar className="w-4 h-4" />
            {t('landing.weeklyPrep.badge', 'Signature Feature')}
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display mb-4">
            <span className="text-teacher-ink">{t('landing.weeklyPrep.headline1', "Say '")} </span>
            <span className="text-teacher-chalk">{t('landing.weeklyPrep.headlineHighlight', 'Plan My Week')}</span>
            <span className="text-teacher-ink">{t('landing.weeklyPrep.headline2', "' and Go Home Early")}</span>
          </h2>

          <p className="text-base md:text-lg lg:text-xl text-teacher-inkLight max-w-3xl mx-auto">
            {t('landing.weeklyPrep.subheadline', 'One button. Five days of differentiated materials across every subject. Warm-ups, lessons, worksheets, exit tickets -- all tailored to your students and reinforced by your saved favorites.')}
          </p>
        </motion.div>

        {/* Weekly Calendar Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-2xl md:rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden mb-8"
        >
          {/* Progress bar */}
          <div className="bg-teacher-cream border-b-3 border-black px-4 md:px-6 py-3 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-teacher-gold" />
            <span className="font-bold text-teacher-ink text-sm">
              {animationPhase === 'done'
                ? t('landing.weeklyPrep.progressDone', 'Week planned!')
                : animationPhase === 'filling'
                  ? t('landing.weeklyPrep.progressGenerating', 'Generating materials...')
                  : t('landing.weeklyPrep.progressReady', 'Ready to plan')
              }
            </span>
            <div className="flex-1 h-2 bg-teacher-ink/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-teacher-chalk rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-xs font-bold text-teacher-inkLight">{progress}%</span>
            {animationPhase === 'done' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                <CheckCircle className="w-5 h-5 text-teacher-sage" />
              </motion.div>
            )}
          </div>

          {/* Calendar grid */}
          <div className="p-3 md:p-5 overflow-x-auto">
            {SUBJECTS.map((subject, si) => (
              <div key={subject} className={si > 0 ? 'mt-4' : ''}>
                <p className="text-xs font-bold text-teacher-inkLight uppercase tracking-wider mb-2 px-1">{subject}</p>
                <div className="grid grid-cols-5 gap-1.5 md:gap-2">
                  {DAYS.map((day, di) => (
                    <div key={day} className="space-y-1 md:space-y-1.5">
                      {si === 0 && (
                        <p className="text-[10px] md:text-xs font-bold text-teacher-ink text-center">{day}</p>
                      )}
                      {MATERIAL_TYPES.map((mat, mi) => {
                        const filled = isCellFilled(si, di, mi);
                        return (
                          <motion.div
                            key={mat.type}
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={filled ? { opacity: 1, scale: 1 } : { opacity: 0.15, scale: 1 }}
                            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                            className="h-6 md:h-8 rounded-md md:rounded-lg border border-black/20 flex items-center justify-center"
                            style={{
                              backgroundColor: filled ? mat.color : '#f3f4f6',
                            }}
                          >
                            {filled && (
                              <span className="text-[8px] md:text-[10px] font-bold text-white truncate px-1">
                                {mat.label}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Differentiation tabs */}
          {animationPhase === 'done' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-t-3 border-black bg-teacher-cream/50 px-4 md:px-6 py-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-teacher-chalk" />
                <span className="text-xs font-bold text-teacher-ink">
                  {t('landing.weeklyPrep.diffLabel', 'Auto-differentiated:')}
                </span>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {DIFF_TABS.map((tab, i) => (
                  <motion.button
                    key={tab}
                    animate={{
                      backgroundColor: activeDiffTab === i ? '#2D5A4A' : '#ffffff',
                      color: activeDiffTab === i ? '#ffffff' : '#1E2A3A',
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-colors"
                    onClick={() => setActiveDiffTab(i)}
                  >
                    {tab}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-6 mb-8 text-sm"
        >
          <span className="flex items-center gap-2 text-teacher-inkLight">
            <Layers className="w-4 h-4 text-teacher-chalk" />
            <span className="font-bold text-teacher-ink">~20 materials/day</span>
          </span>
          <span className="flex items-center gap-2 text-teacher-inkLight">
            <Users className="w-4 h-4 text-teacher-gold" />
            <span className="font-bold text-teacher-ink">Auto-differentiated</span>
          </span>
          <span className="flex items-center gap-2 text-teacher-inkLight">
            <Sparkles className="w-4 h-4 text-teacher-sage" />
            <span className="font-bold text-teacher-ink">Approve, edit, or regenerate to reinforce favorites</span>
          </span>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group inline-flex items-center gap-2 bg-teacher-chalk text-white font-bold text-lg px-8 py-4 rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] transition-all"
          >
            <Calendar className="w-5 h-5" />
            {t('landing.weeklyPrep.ctaButton', 'Plan Your First Week Free')}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default TeacherWeeklyPrepSection;
