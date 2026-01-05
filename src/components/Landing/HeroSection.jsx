import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <header className="relative pt-28 md:pt-32 pb-12 lg:pb-16 overflow-hidden min-h-[70vh] flex items-center">
      {/* Background decorations - simplified */}
      <div className="absolute top-32 left-10 w-24 h-24 bg-nanobanana-yellow/30 rounded-full blur-3xl" />
      <div className="absolute top-48 right-20 w-32 h-32 bg-nanobanana-blue/20 rounded-full blur-3xl" />
      <div className="absolute bottom-32 left-1/3 w-28 h-28 bg-nanobanana-green/20 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10 w-full text-center">
        {/* Main headline - impactful and simple */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-comic mb-5 leading-[1.1]"
        >
          <span className="text-gray-900">Your Child's </span>
          <span className="relative inline-block">
            <span className="text-nanobanana-blue">AI Tutor</span>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="absolute -bottom-1 left-0 w-full h-3 bg-nanobanana-yellow/50 -z-10 origin-left"
            />
          </span>
        </motion.h1>

        {/* Simple subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-8 font-medium max-w-2xl mx-auto"
        >
          Upload any lesson. Ollie creates flashcards, quizzes, and study guides instantly.
        </motion.p>

        {/* Single powerful CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6"
        >
          <button
            onClick={() => navigate('/onboarding')}
            className="group inline-flex items-center justify-center gap-3 bg-nanobanana-green text-white text-lg md:text-xl font-bold px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-[2px] active:shadow-none"
          >
            <Sparkles className="w-5 h-5" />
            Start Free — No Credit Card
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Simple trust line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-sm text-gray-500"
        >
          Trusted by 10,000+ families • Safe for kids • Works with any curriculum
        </motion.p>
      </div>
    </header>
  );
};

export default HeroSection;
