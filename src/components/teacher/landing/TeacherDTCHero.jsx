import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Send,
  CheckCircle2,
  Sparkles,
  Users,
  Star,
} from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

/* ------------------------------------------------------------------ */
/*  Mock chat conversation data                                       */
/* ------------------------------------------------------------------ */
const chatMessages = [
  {
    role: 'user',
    text: 'Create a 3rd grade fractions quiz with word problems',
  },
  {
    role: 'ollie',
    text: "Here's your quiz! 8 questions aligned to CCSS 3.NF, differentiated for 3 groups:",
    hasContent: true,
  },
];

const quizPreview = {
  title: 'Fractions Quiz — Grade 3',
  standard: 'CCSS 3.NF.A.1',
  questions: [
    { num: 1, text: 'Maria ate 2/4 of a pizza. What fraction is equal to 2/4?', level: 'On Level' },
    { num: 2, text: 'Draw a number line. Place 3/8 on it.', level: 'Above Grade' },
    { num: 3, text: 'Color 1/3 of the shapes below.', level: 'Below Grade' },
  ],
};

/* ------------------------------------------------------------------ */
/*  Typing indicator component                                        */
/* ------------------------------------------------------------------ */
const TypingDots = () => (
  <div className="flex items-center gap-1 px-1">
    {[0, 1, 2].map((i) => (
      <motion.div
        key={i}
        className="w-1.5 h-1.5 rounded-full bg-teacher-chalk/50"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
      />
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Hero Component                                                    */
/* ------------------------------------------------------------------ */
const TeacherDTCHero = () => {
  const { buildPath } = useLocalizedPath();

  const scrollToHowItWorks = (e) => {
    e.preventDefault();
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* Background — subtle grid + floating accents */}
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
        {/* Floating background shapes */}
        <motion.div
          animate={{ y: [-15, 15, -15], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-40 left-[8%] w-14 h-14 bg-teacher-gold/10 rounded-3xl border-2 border-teacher-gold/15 hidden lg:block"
        />
        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-24 right-[12%] w-10 h-10 bg-teacher-terracotta/8 rounded-full border-2 border-teacher-terracotta/12 hidden lg:block"
        />
        <motion.div
          animate={{ y: [8, -12, 8], rotate: [0, -3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-60 right-[6%] w-8 h-8 bg-teacher-chalk/8 rounded-xl border-2 border-teacher-chalk/10 hidden xl:block"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
          {/* ============================================ */}
          {/*  LEFT — Headlines, CTAs, Social Proof        */}
          {/* ============================================ */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-1.5 rounded-full border-2 border-teacher-chalk/15 mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-teacher-gold" />
              <span className="text-xs font-bold text-teacher-chalk tracking-wide uppercase">
                Your Teaching Agent
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-[1.625rem] sm:text-4xl md:text-5xl lg:text-[2.75rem] xl:text-[3.25rem] font-black font-display leading-[1.1] mb-5"
            >
              <span className="text-teacher-ink">Monday-Ready Materials.</span>
              <br className="hidden sm:block" />
              <span className="text-teacher-ink"> Without </span>
              <span className="relative inline-block">
                <span className="text-teacher-chalk">Sunday Planning.</span>
                <motion.svg
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  className="absolute -bottom-1 left-0 w-full"
                  viewBox="0 0 200 8"
                  fill="none"
                  preserveAspectRatio="none"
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

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Ollie learns your classroom, remembers your preferences, and turns your goals into differentiated lessons, quizzes, worksheets, parent emails, and other materials you can actually teach from.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center lg:items-start gap-3 sm:gap-4 mb-6"
            >
              {/* Primary — Get Started Free */}
              <Link
                to={buildPath('/teacher/signup')}
                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink text-base md:text-lg font-black px-7 py-3.5 rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:shadow-[7px_7px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                Start Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
              </Link>

              {/* Secondary — See How It Works */}
              <button
                onClick={scrollToHowItWorks}
                className="group inline-flex items-center justify-center gap-2 bg-white text-teacher-ink text-base font-bold px-6 py-3.5 rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                See How It Works
                <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
              </button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="text-sm text-teacher-inkLight mb-6"
            >
              Start free with 3 exports/month. Upgrade to Teacher Unlimited for unlimited exports.
            </motion.p>

            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-sm text-teacher-inkLight"
            >
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-teacher-chalk" />
                <span className="font-semibold text-teacher-ink">2,000+</span> teachers
              </span>
              <span className="hidden sm:inline text-teacher-ink/20">|</span>
              <span className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-teacher-gold text-teacher-gold" />
                ))}
                <span className="ml-1 font-medium">4.9/5</span>
              </span>
              <span className="hidden sm:inline text-teacher-ink/20">|</span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
                3 free exports/month
              </span>
            </motion.div>
          </div>

          {/* ============================================ */}
          {/*  RIGHT — Mock Ollie Chat Interface           */}
          {/* ============================================ */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative overflow-hidden sm:overflow-visible"
          >
            {/* Glow behind the card */}
            <div className="absolute inset-0 sm:-inset-4 bg-gradient-to-br from-teacher-chalk/8 to-teacher-gold/8 rounded-[2rem] blur-2xl" />

            {/* Chat window */}
            <div className="relative bg-white rounded-2xl border-2 sm:border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              {/* Titlebar */}
              <div className="flex items-center gap-3 px-4 py-3 bg-teacher-chalk border-b-3 border-black">
                <div className="w-8 h-8 rounded-full border-2 border-white/30 overflow-hidden bg-white/20 flex-shrink-0">
                  <img
                    src="/assets/images/ollie-avatar.png"
                    alt="Ollie"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white leading-tight">Ollie</p>
                  <p className="text-[11px] text-white/70 leading-tight">Your AI teaching agent</p>
                </div>
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-teacher-sage border border-white/20" />
                  <span className="text-[10px] text-white/60 font-medium">Online</span>
                </div>
              </div>

              {/* Chat messages */}
              <div className="px-3 sm:px-4 py-3 sm:py-4 space-y-3 bg-gradient-to-b from-teacher-cream/40 to-white min-h-[220px] sm:min-h-[280px] md:min-h-[320px]">
                {/* User message */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                  className="flex justify-end"
                >
                  <div className="max-w-[80%] bg-teacher-chalk text-white text-sm px-4 py-2.5 rounded-2xl rounded-br-md shadow-sm">
                    {chatMessages[0].text}
                  </div>
                </motion.div>

                {/* Ollie typing indicator → message */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 1.2 }}
                  className="flex gap-2 items-start"
                >
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-teacher-cream border-2 border-teacher-chalk/20 flex-shrink-0 mt-0.5">
                    <img
                      src="/assets/images/ollie-avatar.png"
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="max-w-[85%] space-y-2">
                    <div className="bg-white text-sm text-teacher-ink px-4 py-2.5 rounded-2xl rounded-bl-md border border-teacher-ink/8 shadow-sm">
                      <p>{chatMessages[1].text}</p>
                    </div>

                    {/* Generated quiz card */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 1.8 }}
                      className="bg-white rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
                    >
                      {/* Quiz header */}
                      <div className="px-3 py-2 bg-teacher-cream/60 border-b border-teacher-ink/8 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-teacher-ink">{quizPreview.title}</p>
                          <p className="text-[10px] text-teacher-inkLight">{quizPreview.standard}</p>
                        </div>
                        <span className="text-[9px] font-bold text-teacher-chalk bg-teacher-chalk/10 px-2 py-0.5 rounded-full border border-teacher-chalk/20">
                          8 Questions
                        </span>
                      </div>

                      {/* Quiz questions preview */}
                      <div className="px-3 py-2 space-y-1.5">
                        {quizPreview.questions.map((q) => (
                          <div key={q.num} className="flex gap-2 items-start">
                            <span className="text-[10px] font-black text-teacher-chalk bg-teacher-chalk/10 w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                              {q.num}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] text-teacher-ink leading-snug truncate">
                                {q.text}
                              </p>
                            </div>
                            <span className="text-[8px] font-bold text-teacher-inkLight bg-teacher-cream px-1.5 py-0.5 rounded flex-shrink-0 whitespace-nowrap">
                              {q.level}
                            </span>
                          </div>
                        ))}
                        <p className="text-[10px] text-teacher-inkLight italic pt-0.5">
                          + 5 more questions...
                        </p>
                      </div>

                      {/* Action buttons row */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.4 }}
                        className="px-3 py-2 bg-teacher-cream/40 border-t border-teacher-ink/6 flex items-center gap-2"
                      >
                        <button className="text-[10px] font-bold text-white bg-teacher-chalk px-3 py-1 rounded-md border border-teacher-chalkDark hover:bg-teacher-chalkLight transition-colors">
                          Approve
                        </button>
                        <button className="text-[10px] font-bold text-teacher-ink bg-white px-3 py-1 rounded-md border border-teacher-ink/15 hover:bg-teacher-cream transition-colors">
                          Edit
                        </button>
                        <button className="text-[10px] font-bold text-teacher-ink bg-white px-3 py-1 rounded-md border border-teacher-ink/15 hover:bg-teacher-cream transition-colors">
                          Regenerate
                        </button>
                      </motion.div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>

              {/* Input bar */}
              <div className="px-3 py-2.5 border-t-2 border-teacher-ink/10 bg-white">
                <div className="flex items-center gap-2 bg-teacher-cream/60 rounded-xl px-3 py-2 border border-teacher-ink/10">
                  <span className="text-xs text-teacher-inkLight/60 flex-1 truncate">
                    Ask Ollie to create anything...
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-teacher-chalk flex items-center justify-center flex-shrink-0">
                    <Send className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge — bottom right (hidden on very small screens) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 2.6, type: 'spring', stiffness: 200 }}
              className="hidden sm:flex absolute -bottom-3 right-0 sm:-right-2 md:-right-4 bg-white rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] px-3 py-2 items-center gap-2"
            >
              <div className="w-6 h-6 rounded-full bg-teacher-sage/15 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-teacher-ink leading-tight">Auto-differentiated</p>
                <p className="text-[9px] text-teacher-inkLight leading-tight">3 student groups</p>
              </div>
            </motion.div>

            {/* Floating badge — top left (hidden on very small screens) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 2.8, type: 'spring', stiffness: 200 }}
              className="hidden sm:flex absolute -top-3 left-0 sm:-left-2 md:-left-4 bg-white rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] px-3 py-2 items-center gap-2"
            >
              <div className="w-6 h-6 rounded-full bg-teacher-gold/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-teacher-gold" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-teacher-ink leading-tight">Standards-aligned</p>
                <p className="text-[9px] text-teacher-inkLight leading-tight">CCSS, IB, British NC...</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherDTCHero;
