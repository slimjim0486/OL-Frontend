import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mic, Headphones, Globe, Play, Pause, Volume2, Sparkles } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherAudioUpdatesSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [isPlaying, setIsPlaying] = useState(false);

  const benefits = [
    {
      icon: Mic,
      title: t('landing.audioUpdates.benefit1.title', 'From 30 Minutes to 3'),
      description: t('landing.audioUpdates.benefit1.description', 'Select your lessons, and AI crafts a conversational script that sounds like you—no recording, no editing, no stress.'),
      color: '#D4A853', // gold
    },
    {
      icon: Headphones,
      title: t('landing.audioUpdates.benefit2.title', 'Parents Listen While Life Happens'),
      description: t('landing.audioUpdates.benefit2.description', 'Commutes, dinner prep, morning routines—your updates fit into the moments parents already have.'),
      color: '#2D5A4A', // chalk
    },
    {
      icon: Globe,
      title: t('landing.audioUpdates.benefit3.title', 'Every Family Feels Included'),
      description: t('landing.audioUpdates.benefit3.description', 'Reach parents in English, Arabic, Spanish, or French with professional-quality audio.'),
      color: '#7BAE7F', // sage
    },
  ];

  // Animated waveform bars
  const WaveformBars = () => (
    <div className="flex items-center gap-[3px] h-10">
      {[...Array(32)].map((_, i) => {
        const heights = [40, 65, 85, 55, 70, 90, 45, 75, 60, 80, 50, 95, 55, 70, 85, 45,
                        60, 90, 50, 75, 65, 85, 40, 70, 55, 80, 45, 65, 90, 50, 75, 60];
        return (
          <motion.div
            key={i}
            className="w-[3px] rounded-full"
            style={{
              backgroundColor: i < 12 ? '#D4A853' : '#E5E0D8',
              height: `${heights[i % heights.length]}%`
            }}
            animate={isPlaying ? {
              scaleY: [1, 0.4 + Math.random() * 0.6, 1],
            } : {}}
            transition={{
              duration: 0.4,
              repeat: Infinity,
              delay: i * 0.03,
              ease: "easeInOut"
            }}
          />
        );
      })}
    </div>
  );

  return (
    <section className="py-20 lg:py-28 bg-teacher-cream relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-teacher-gold/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-teacher-chalk/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      {/* Decorative sound waves */}
      <div className="absolute top-20 right-[15%] opacity-[0.04]">
        <svg width="200" height="120" viewBox="0 0 200 120" fill="none">
          <path d="M0 60 Q 25 20, 50 60 T 100 60 T 150 60 T 200 60" stroke="#2D5A4A" strokeWidth="4" fill="none"/>
          <path d="M0 60 Q 25 100, 50 60 T 100 60 T 150 60 T 200 60" stroke="#2D5A4A" strokeWidth="4" fill="none"/>
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 lg:mb-16"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-4 py-2 rounded-full font-bold text-sm border-2 border-teacher-gold/30 mb-6"
          >
            <Mic className="w-4 h-4" />
            {t('landing.audioUpdates.badge', 'NEW FEATURE')}
          </motion.div>

          {/* Headline */}
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display mb-5 leading-tight">
            <span className="text-teacher-ink">{t('landing.audioUpdates.headline', 'Turn Lesson Plans Into')}</span>
            <br />
            <span className="text-teacher-chalk">{t('landing.audioUpdates.headlineHighlight', 'Parent Conversations')}</span>
          </h2>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-teacher-inkLight max-w-2xl mx-auto leading-relaxed">
            {t('landing.audioUpdates.subheadline', "Create warm, podcast-style class summaries in minutes—so parents can finally hear what their child is learning, even on their busiest days.")}
          </p>
        </motion.div>

        {/* Audio Player Demo Card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto mb-16"
        >
          <div className="bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 md:p-8">
            {/* Player Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teacher-gold to-teacher-gold/80 border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
                  <Volume2 className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-teacher-ink text-lg leading-tight">
                    {t('landing.audioUpdates.demo.title', 'Week of December 23rd')}
                  </h3>
                  <p className="text-teacher-inkLight text-sm">
                    {t('landing.audioUpdates.demo.subtitle', 'Fractions & Solar System')}
                  </p>
                </div>
              </div>
              <span className="bg-teacher-sage/15 text-teacher-sage text-xs font-bold px-3 py-1.5 rounded-full border-2 border-teacher-sage/30">
                2:34
              </span>
            </div>

            {/* Waveform Visualization */}
            <div className="bg-teacher-cream/50 rounded-xl p-4 mb-6 border-2 border-teacher-ink/10">
              <WaveformBars />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Play Button */}
                <motion.button
                  onClick={() => setIsPlaying(!isPlaying)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-14 h-14 rounded-full bg-teacher-chalk border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] transition-all flex items-center justify-center text-white"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-1" />
                  )}
                </motion.button>
                <div className="text-sm text-teacher-inkLight">
                  <span className="text-teacher-ink font-medium">0:47</span> / 2:34
                </div>
              </div>

              {/* Share indicator */}
              <div className="hidden sm:flex items-center gap-2 text-sm text-teacher-inkLight">
                <div className="flex -space-x-2 rtl:space-x-reverse">
                  <div className="w-7 h-7 rounded-full bg-teacher-chalk/20 border-2 border-white flex items-center justify-center text-xs font-bold text-teacher-chalk">S</div>
                  <div className="w-7 h-7 rounded-full bg-teacher-gold/20 border-2 border-white flex items-center justify-center text-xs font-bold text-teacher-gold">M</div>
                  <div className="w-7 h-7 rounded-full bg-teacher-sage/20 border-2 border-white flex items-center justify-center text-xs font-bold text-teacher-sage">J</div>
                </div>
                <span>{t('landing.audioUpdates.demo.listeners', '24 parents listened')}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-3 gap-5 mb-16">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <div
                className="w-12 h-12 rounded-xl border-2 border-black flex items-center justify-center mb-4"
                style={{ backgroundColor: `${benefit.color}20` }}
              >
                <benefit.icon className="w-6 h-6" style={{ color: benefit.color }} />
              </div>
              <h3 className="font-bold text-teacher-ink text-lg mb-2">
                {benefit.title}
              </h3>
              <p className="text-teacher-inkLight text-sm leading-relaxed">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Emotional Hook Quote */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mb-12"
        >
          <div className="max-w-3xl mx-auto relative">
            {/* Decorative quotes */}
            <div className="absolute -top-4 -left-2 text-6xl text-teacher-gold/20 font-serif leading-none">"</div>
            <div className="absolute -bottom-8 -right-2 text-6xl text-teacher-gold/20 font-serif leading-none rotate-180">"</div>

            <p className="text-xl md:text-2xl text-teacher-ink font-medium leading-relaxed px-8">
              {t('landing.audioUpdates.quote1', 'You became a teacher to make a difference—not to spend Sunday nights drafting newsletters.')}
              <span className="text-teacher-chalk"> {t('landing.audioUpdates.quote2', "Audio Updates gives parents a front-row seat to their child's classroom")}</span>,
              {t('landing.audioUpdates.quote3', ' and gives you back your time.')}
            </p>
          </div>
        </motion.div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="inline-flex items-center gap-2 bg-teacher-gold text-white font-bold text-lg px-8 py-4 rounded-full border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 transition-all"
          >
            <Sparkles className="w-5 h-5" />
            {t('landing.audioUpdates.ctaButton', 'Create Your First Audio Update')}
          </Link>
          <p className="text-teacher-inkLight text-sm mt-4">
            {t('landing.audioUpdates.ctaNote', 'Free to try • No credit card required')}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherAudioUpdatesSection;
