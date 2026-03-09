import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, ClipboardCheck, Layers, FolderKanban,
  FileText, Target, Mic, Image,
  Zap, PenTool, GraduationCap, Users, Sparkles
} from 'lucide-react';
import Ollie from '../../Avatar/Ollie';

const TeacherFeaturesSection = () => {
  const { t } = useTranslation('teacher');
  const [typedText, setTypedText] = useState('');
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(true);

  const demoMessages = useMemo(() => [
    t('landing.features.demo.message1', 'Create a fractions quiz for grade 4 with answer key'),
    t('landing.features.demo.message2', "Create a sub plan for tomorrow -- I have the flu"),
    t('landing.features.demo.message3', 'Write IEP goals for a student with dyslexia'),
    t('landing.features.demo.message4', "Write a parent email about this week's reading progress"),
  ], [t]);

  // Large cards (2-col span on grid)
  const largeFeatures = useMemo(() => [
    {
      icon: BookOpen,
      title: t('landing.features.lessons.title', 'Lesson Plans'),
      description: t('landing.features.lessons.description', 'Complete, standards-aligned lesson plans with objectives, activities, and assessments.'),
      color: '#2D5A4A',
    },
    {
      icon: FolderKanban,
      title: t('landing.features.weeklyPrep.title', 'Classroom Packs'),
      description: t('landing.features.weeklyPrep.description', 'Multi-day sets of differentiated materials when you need more than one artifact.'),
      color: '#3B82F6',
    },
  ], [t]);

  // Medium cards
  const mediumFeatures = useMemo(() => [
    {
      icon: ClipboardCheck,
      title: t('landing.features.quizzes.title', 'Quizzes'),
      description: t('landing.features.quizzes.description', 'Auto-generated answer keys included'),
      color: '#7BAE7F',
    },
    {
      icon: Layers,
      title: t('landing.features.flashcards.title', 'Flashcards'),
      description: t('landing.features.flashcards.description', 'Study decks from any content'),
      color: '#D4A853',
    },
    {
      icon: FileText,
      title: t('landing.features.subPlans.title', 'Sub Plans'),
      description: t('landing.features.subPlans.description', 'Emergency-ready in 30 seconds'),
      color: '#C75B39',
    },
    {
      icon: Target,
      title: t('landing.features.iepGoals.title', 'IEP Goals'),
      description: t('landing.features.iepGoals.description', 'SMART goals with accommodations'),
      color: '#7B5EA7',
    },
  ], [t]);

  // Small compact cards
  const smallFeatures = useMemo(() => [
    { icon: Zap, title: t('landing.features.warmups.title', 'Warm-Ups'), color: '#C75B39' },
    { icon: PenTool, title: t('landing.features.exitTickets.title', 'Exit Tickets'), color: '#9333EA' },
    { icon: GraduationCap, title: t('landing.features.worksheets.title', 'Worksheets'), color: '#D4A853' },
    { icon: Users, title: t('landing.features.activities.title', 'Activities'), color: '#7BAE7F' },
    { icon: BookOpen, title: t('landing.features.homework.title', 'Homework'), color: '#2D5A4A' },
    { icon: Mic, title: t('landing.features.audioUpdates.title', 'Audio Updates'), color: '#3B82F6' },
    { icon: Image, title: t('landing.features.infographics.title', 'Infographics'), color: '#C75B39' },
  ], [t]);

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

        setTimeout(() => {
          setCurrentMessageIndex((prev) => (prev + 1) % demoMessages.length);
        }, 2500);
      }
    }, 45);

    return () => clearInterval(typingInterval);
  }, [currentMessageIndex]);

  return (
    <section id="features" className="py-16 lg:py-24 bg-gradient-to-b from-teacher-cream to-teacher-paper relative overflow-hidden">
      <div className="absolute top-20 right-10 w-48 h-48 bg-teacher-gold/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-56 h-56 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left - Chat Demo */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="order-2 lg:order-1 lg:sticky lg:top-32"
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
                    {isTyping && (
                      <div className="flex gap-1.5">
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-teacher-chalk" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-teacher-chalk" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-teacher-chalk" />
                      </div>
                    )}
                    {!isTyping && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-semibold text-teacher-ink">
                        {currentMessageIndex === 0 && t('landing.features.demo.result1', 'Standards-aligned quiz draft with answer key')}
                        {currentMessageIndex === 1 && t('landing.features.demo.result2', 'Emergency sub plan ready to print')}
                        {currentMessageIndex === 2 && t('landing.features.demo.result3', '5 SMART goals with accommodations')}
                        {currentMessageIndex === 3 && t('landing.features.demo.result4', 'Parent email draft with a warm, family-ready tone')}
                      </motion.p>
                    )}
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right - Bento Grid */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="order-1 lg:order-2"
          >
            {/* Section header */}
            <span className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-4 py-2 rounded-full font-bold text-sm border border-teacher-gold/25 mb-4">
              <Layers className="w-4 h-4" />
              {t('landing.features.badge', '13+ Content Types')}
            </span>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-display mb-2">
              <span className="text-teacher-ink">{t('landing.features.headline', 'Everything You Need.')} </span>
              <span className="text-teacher-chalk">{t('landing.features.headlineHighlight', 'Just Ask.')}</span>
            </h2>

            <p className="text-sm md:text-base text-teacher-inkLight mb-6 max-w-lg">
              {t('landing.features.subheadline', 'From lesson plans to IEP goals, Ollie generates professional content through natural conversation.')}
            </p>

            {/* Large feature cards */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {largeFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  <div
                    className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center mb-3"
                    style={{ backgroundColor: feature.color }}
                  >
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold font-display text-teacher-ink text-base mb-1">{feature.title}</h3>
                  <p className="text-xs text-teacher-inkLight leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Medium feature cards */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {mediumFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  whileHover={{ scale: 1.02, y: -3 }}
                  className="bg-white p-3 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div
                      className="w-7 h-7 rounded-md border border-black flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: feature.color }}
                    >
                      <feature.icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <h3 className="font-bold text-teacher-ink text-sm">{feature.title}</h3>
                  </div>
                  <p className="text-[11px] text-teacher-inkLight">{feature.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Small compact cards */}
            <div className="flex flex-wrap gap-2">
              {smallFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.03 }}
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${feature.color}20` }}
                  >
                    <feature.icon className="w-3 h-3" style={{ color: feature.color }} />
                  </div>
                  <span className="text-xs font-bold text-teacher-ink">{feature.title}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherFeaturesSection;
