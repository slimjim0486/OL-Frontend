import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherHeroSection = () => {
  const { buildPath } = useLocalizedPath();
  return (
    <section className="relative pt-28 pb-12 lg:pt-36 lg:pb-16 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-teacher-cream">
        {/* Mesh gradient */}
        <div className="absolute inset-0 bg-teacher-mesh opacity-70" />

        {/* Grid pattern */}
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

        {/* Decorative shapes - subtle */}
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

      <div className="relative z-10 max-w-4xl mx-auto px-6 md:px-12 text-center">
        {/* Headline - simplified */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display leading-[1.1] mb-5"
        >
          <span className="text-teacher-ink">Create Lessons in </span>
          <span className="relative inline-block">
            <span className="text-teacher-chalk">47 Seconds</span>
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

        {/* Subheadline - one line */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-8 max-w-2xl mx-auto"
        >
          AI-powered lesson plans, quizzes, flashcards, and IEP goals. Free tier includes 100 credits/month.
        </motion.p>

        {/* Single CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group inline-flex items-center justify-center gap-2 bg-teacher-chalk text-white text-base md:text-lg font-bold px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            <Zap className="w-5 h-5" />
            Start Free — No Credit Card
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* Simple trust line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-sm text-teacher-inkLight"
        >
          Join 10,000+ teachers saving hours every week
        </motion.p>
      </div>
    </section>
  );
};

export default TeacherHeroSection;
