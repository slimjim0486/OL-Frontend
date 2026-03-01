import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, BookOpen, FileText, CheckSquare, Layers, Sparkles, Star } from 'lucide-react';

const TeacherDTCHero = () => {
  const scrollToHowItWorks = (e) => {
    e.preventDefault();
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-teacher-cream">
        <div className="absolute inset-0 bg-teacher-mesh opacity-70" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(45,90,74,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(45,90,74,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
        <motion.div
          animate={{ y: [-15, 15, -15], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-40 left-[10%] w-16 h-16 bg-teacher-gold/15 rounded-3xl border-2 border-teacher-gold/20 hidden lg:block"
        />
        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-20 right-[15%] w-12 h-12 bg-teacher-terracotta/10 rounded-full border-2 border-teacher-terracotta/15 hidden lg:block"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left — Empathy-first text */}
          <div className="text-center lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-black font-display leading-[1.1] mb-5"
            >
              <span className="text-teacher-ink">You Didn't Sign Up to </span>
              <span className="relative inline-block">
                <span className="text-teacher-chalk">Spend Sundays Planning</span>
                <motion.svg
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="absolute -bottom-1 left-0 w-full"
                  viewBox="0 0 200 8"
                  fill="none"
                >
                  <motion.path
                    d="M0 4 Q50 0, 100 4 T200 4"
                    stroke="#D4A853"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-8 max-w-xl mx-auto lg:mx-0"
            >
              Differentiated lesson plans, warm-ups, worksheets, quizzes, exit tickets — for every student group, every subject, every week. What if it was already done for you?
            </motion.p>

            {/* Soft CTA — scroll to How It Works */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center lg:items-start gap-4"
            >
              <button
                onClick={scrollToHowItWorks}
                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink text-base md:text-lg font-black px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                See How It Works
                <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
              </button>
            </motion.div>
          </div>

          {/* Right — Floating material-type icons */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative flex justify-center items-center min-h-[320px] md:min-h-[380px]"
          >
            {/* Central glow */}
            <div className="absolute inset-16 rounded-full bg-gradient-to-br from-teacher-chalk/10 to-teacher-gold/10 blur-2xl" />

            {/* Top icon — Lesson Plans */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-20 md:w-24 md:h-24 bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-1"
            >
              <BookOpen className="w-8 h-8 md:w-9 md:h-9 text-teacher-chalk" />
              <span className="text-[10px] font-bold text-teacher-inkLight">Lessons</span>
            </motion.div>

            {/* Bottom icon — Quizzes */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-20 md:w-24 md:h-24 bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-1"
            >
              <CheckSquare className="w-8 h-8 md:w-9 md:h-9 text-teacher-sage" />
              <span className="text-[10px] font-bold text-teacher-inkLight">Quizzes</span>
            </motion.div>

            {/* Left icon — Worksheets */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-20 h-20 md:w-24 md:h-24 bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-1"
            >
              <FileText className="w-8 h-8 md:w-9 md:h-9 text-teacher-terracotta" />
              <span className="text-[10px] font-bold text-teacher-inkLight">Worksheets</span>
            </motion.div>

            {/* Right icon — Differentiation */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-20 h-20 md:w-24 md:h-24 bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-1"
            >
              <Layers className="w-8 h-8 md:w-9 md:h-9 text-teacher-plum" />
              <span className="text-[10px] font-bold text-teacher-inkLight">Differentiated</span>
            </motion.div>

            {/* Small accent badges */}
            <motion.div
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              className="absolute top-12 right-16 md:right-20 w-10 h-10 rounded-full bg-teacher-gold/15 border-2 border-teacher-gold/25 flex items-center justify-center"
            >
              <Sparkles className="w-4 h-4 text-teacher-gold" />
            </motion.div>
            <motion.div
              animate={{ y: [5, -5, 5] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="absolute bottom-12 left-16 md:left-20 w-9 h-9 rounded-full bg-teacher-chalk/10 border-2 border-teacher-chalk/15 flex items-center justify-center"
            >
              <Star className="w-3.5 h-3.5 text-teacher-chalk" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherDTCHero;
