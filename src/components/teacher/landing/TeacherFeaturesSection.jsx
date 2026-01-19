import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, ClipboardCheck, Layers, Image, Sparkles, ArrowRight } from 'lucide-react';
import Ollie from '../../Avatar/Ollie';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherFeaturesSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [typedText, setTypedText] = useState('');
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  const demoMessages = [
    t('landing.features.demo.message1', 'Create a 5th grade lesson about fractions'),
    t('landing.features.demo.message2', 'Generate a quiz on the American Revolution'),
    t('landing.features.demo.message3', 'Make flashcards for Spanish vocabulary'),
    t('landing.features.demo.message4', 'Create an infographic on photosynthesis'),
  ];

  const features = [
    {
      icon: BookOpen,
      title: t('landing.features.lessons.title', 'Lessons'),
      description: t('landing.features.lessons.description', 'Complete lesson plans in under 60 seconds'),
      color: '#2D5A4A', // chalk
    },
    {
      icon: ClipboardCheck,
      title: t('landing.features.quizzes.title', 'Quizzes'),
      description: t('landing.features.quizzes.description', '5-20 questions with auto-generated answer keys'),
      color: '#7BAE7F', // sage
    },
    {
      icon: Layers,
      title: t('landing.features.flashcards.title', 'Flashcards'),
      description: t('landing.features.flashcards.description', '10-30 card study decks from any content'),
      color: '#D4A853', // gold
    },
    {
      icon: Image,
      title: t('landing.features.infographics.title', 'Infographics'),
      description: t('landing.features.infographics.description', 'Visual materials for K-12 subjects'),
      color: '#C75B39', // terracotta
    },
  ];

  // Typing animation effect
  useEffect(() => {
    const currentMessage = demoMessages[currentMessageIndex];
    let charIndex = 0;

    setTypedText('');
    setIsTyping(true);

    const typingInterval = setInterval(() => {
      if (charIndex < currentMessage.length) {
        setTypedText(currentMessage.slice(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);

        // Move to next message after delay
        setTimeout(() => {
          setCurrentMessageIndex((prev) => (prev + 1) % demoMessages.length);
        }, 2500);
      }
    }, 45);

    return () => clearInterval(typingInterval);
  }, [currentMessageIndex]);

  return (
    <section id="features" className="py-16 lg:py-20 bg-gradient-to-b from-teacher-cream to-teacher-paper relative overflow-hidden">
      {/* Background decorations - subtle */}
      <div className="absolute top-20 right-10 w-48 h-48 bg-teacher-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-56 h-56 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left - Interactive Demo */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="order-2 lg:order-1"
          >
            <div className="bg-teacher-chalk p-3 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <div className="bg-white rounded-xl border-4 border-black overflow-hidden">
                {/* Demo Header */}
                <div className="bg-teacher-paper px-4 py-3 border-b-4 border-black flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-3 border-black flex-shrink-0 bg-teacher-gold flex items-center justify-center overflow-hidden">
                    <Ollie size="small" isTyping={isTyping} />
                  </div>
                  <div>
                    <p className="font-bold text-teacher-ink text-sm">{t('landing.features.demo.askOllie', 'Ask Ollie anything')}</p>
                    <p className="text-xs text-teacher-inkLight">{t('landing.features.demo.aiAssistant', 'Your AI teaching assistant')}</p>
                  </div>
                </div>

                {/* Typing Demo */}
                <div className="p-4">
                  <div className="bg-teacher-cream rounded-lg border-2 border-teacher-ink/10 p-4 mb-4">
                    <p className="text-teacher-ink font-medium text-sm min-h-[24px]">
                      {typedText}
                      {isTyping && (
                        <span className="inline-block w-0.5 h-4 bg-teacher-chalk ml-0.5 animate-pulse" />
                      )}
                    </p>
                  </div>

                  {/* Generated Preview */}
                  <motion.div
                    key={currentMessageIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: isTyping ? 0.5 : 1, y: 0 }}
                    className="bg-gradient-to-br from-teacher-chalk/5 to-teacher-gold/5 rounded-lg p-4 border-2 border-teacher-chalk/20"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-teacher-gold" />
                      <span className="text-xs font-bold text-teacher-chalk">
                        {isTyping ? t('landing.features.demo.creating', 'Creating...') : t('landing.features.demo.ready', 'Ready!')}
                      </span>
                    </div>
                    {!isTyping && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        <p className="text-sm font-semibold text-teacher-ink mb-1">
                          {currentMessageIndex === 0 && t('landing.features.demo.result1', 'Introduction to Fractions')}
                          {currentMessageIndex === 1 && t('landing.features.demo.result2', 'American Revolution Quiz')}
                          {currentMessageIndex === 2 && t('landing.features.demo.result3', 'Spanish Vocabulary Cards')}
                          {currentMessageIndex === 3 && t('landing.features.demo.result4', 'Photosynthesis Diagram')}
                        </p>
                        <p className="text-xs text-teacher-inkLight">
                          {t('landing.features.demo.contentReady', 'Complete content ready for your classroom')}
                        </p>
                      </motion.div>
                    )}
                    {isTyping && (
                      <div className="flex gap-1.5">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                          className="w-2 h-2 rounded-full bg-teacher-chalk"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                          className="w-2 h-2 rounded-full bg-teacher-chalk"
                        />
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                          className="w-2 h-2 rounded-full bg-teacher-chalk"
                        />
                      </div>
                    )}
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right - Features Grid */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="order-1 lg:order-2"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display mb-6">
              <span className="text-teacher-ink">{t('landing.features.headline', 'Four tools.')} </span>
              <span className="text-teacher-chalk">{t('landing.features.headlineHighlight', 'Zero prep time.')}</span>
            </h2>

            {/* 2x2 Feature Grid - compact */}
            <div className="grid grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center mb-3"
                    style={{ backgroundColor: feature.color }}
                  >
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold font-display text-teacher-ink text-base mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-teacher-inkLight leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Simple stats */}
            <div className="mt-6 flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teacher-sage animate-pulse" />
                <span className="text-sm text-teacher-inkLight">
                  <span className="font-bold text-teacher-ink">{t('landing.features.stat1Value', '80%')}</span> {t('landing.features.stat1Label', 'less prep time')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teacher-gold animate-pulse" />
                <span className="text-sm text-teacher-inkLight">
                  <span className="font-bold text-teacher-ink">{t('landing.features.stat2Value', 'Standards')}</span> {t('landing.features.stat2Label', 'aligned')}
                </span>
              </div>
            </div>

            {/* CTA - Sticky Note Style */}
            <motion.div
              initial={{ opacity: 0, y: 15, rotate: -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: -1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mt-8 inline-block"
            >
              <Link
                to={buildPath('/teacher/signup')}
                className="group relative block"
              >
                {/* Sticky note shape */}
                <div className="relative bg-teacher-gold/90 px-6 py-4 rounded-sm border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.8)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.8)] hover:-translate-y-1 hover:rotate-0 transition-all duration-200">
                  {/* Tape effect at top */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-teacher-cream/80 border border-black/20 rounded-sm" />

                  {/* Content */}
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">✨</span>
                    <div className="text-left">
                      <span className="block text-teacher-ink font-black text-sm tracking-wide">
                        {t('landing.features.ctaTitle', 'Try it yourself')}
                      </span>
                      <span className="block text-teacher-ink/80 font-bold text-xs">
                        {t('landing.features.ctaSubtitle', 'Create a lesson in 60 seconds')}
                      </span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-teacher-ink group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </div>

                  {/* Handwritten style underline */}
                  <svg className="absolute -bottom-1 left-4 right-4 h-2" viewBox="0 0 100 8" preserveAspectRatio="none">
                    <path d="M0 4 Q25 0, 50 4 T100 4" stroke="#1a1a1a" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.3" />
                  </svg>
                </div>
              </Link>
              <p className="text-xs text-teacher-inkLight mt-3 ml-1 rtl:mr-1 rtl:ml-0 italic">
                {t('landing.features.noCreditCard', 'No credit card needed')}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherFeaturesSection;
