import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Brain, Sparkles, GraduationCap, TrendingUp } from 'lucide-react';
import Ollie from '../../Avatar/Ollie';

const TeacherMeetOllieSection = () => {
  const { t } = useTranslation('teacher');
  const [activeRing, setActiveRing] = useState(null);

  const memoryLayers = useMemo(() => [
    {
      id: 'identity',
      label: t('landing.meetOllie.ring1.label', 'Teacher Identity'),
      example: t('landing.meetOllie.ring1.example', 'Ms. Chen, 4th Grade, IB'),
      color: '#2D5A4A',
      radius: 70,
      labelAngle: 0,
    },
    {
      id: 'classroom',
      label: t('landing.meetOllie.ring2.label', 'Classroom Context'),
      example: t('landing.meetOllie.ring2.example', '3 groups: Advanced, On-Level, ELL'),
      color: '#7BAE7F',
      radius: 100,
      labelAngle: 72,
    },
    {
      id: 'curriculum',
      label: t('landing.meetOllie.ring3.label', 'Curriculum State'),
      example: t('landing.meetOllie.ring3.example', 'Fractions: 3/5 standards covered'),
      color: '#D4A853',
      radius: 130,
      labelAngle: 144,
    },
    {
      id: 'style',
      label: t('landing.meetOllie.ring4.label', 'Style Preferences'),
      example: t('landing.meetOllie.ring4.example', 'Visual warm-ups, formal tone'),
      color: '#C75B39',
      radius: 160,
      labelAngle: 216,
    },
    {
      id: 'history',
      label: t('landing.meetOllie.ring5.label', 'Interaction History'),
      example: t('landing.meetOllie.ring5.example', '12 approved, 3 edited last week'),
      color: '#7B5EA7',
      radius: 190,
      labelAngle: 288,
    },
  ], [t]);

  const capabilities = useMemo(() => [
    {
      icon: Brain,
      title: t('landing.meetOllie.cap1.title', 'Remembers Everything'),
      description: t('landing.meetOllie.cap1.description', 'Your identity, classroom setup, curriculum progress, and teaching style -- all stored between sessions.'),
      color: '#2D5A4A',
    },
    {
      icon: Sparkles,
      title: t('landing.meetOllie.cap2.title', 'Learns Your Style'),
      description: t('landing.meetOllie.cap2.description', 'Every time you approve, edit, or regenerate, Ollie adjusts across 7 style dimensions to match you.'),
      color: '#D4A853',
    },
    {
      icon: GraduationCap,
      title: t('landing.meetOllie.cap3.title', 'Speaks Your Curriculum'),
      description: t('landing.meetOllie.cap3.description', '6 frameworks with native question styles, feedback patterns, and assessment approaches.'),
      color: '#C75B39',
    },
    {
      icon: TrendingUp,
      title: t('landing.meetOllie.cap4.title', 'Gets Smarter Over Time'),
      description: t('landing.meetOllie.cap4.description', 'Materials become more "you" with each interaction. Week 4 feels nothing like week 1.'),
      color: '#7BAE7F',
    },
  ], [t]);

  return (
    <section id="meet-ollie" className="py-16 lg:py-24 bg-gradient-to-b from-teacher-cream via-white to-teacher-paper relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-teacher-gold/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-teacher-chalk/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-chalk/10 text-teacher-chalk px-4 py-2 rounded-full font-bold text-sm border border-teacher-chalk/20 mb-6">
            <Brain className="w-4 h-4" />
            {t('landing.meetOllie.badge', 'Not Just Another AI Tool')}
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display mb-4">
            <span className="text-teacher-ink">{t('landing.meetOllie.headline1', 'Meet ')} </span>
            <span className="text-teacher-gold">{t('landing.meetOllie.headlineHighlight', 'Ollie')}</span>
            <span className="text-teacher-ink">{t('landing.meetOllie.headline2', '. The First AI Assistant')}</span>
            <br className="hidden sm:block" />
            <span className="text-teacher-ink"> {t('landing.meetOllie.headline3', 'That ')}</span>
            <span className="text-teacher-chalk">{t('landing.meetOllie.headline4', 'Remembers Your Classroom')}</span>
          </h2>

          <p className="text-base md:text-lg lg:text-xl text-teacher-inkLight max-w-3xl mx-auto">
            {t('landing.meetOllie.subheadline', 'Other AI tools start from zero every time. Ollie remembers your teaching style, your student groups, your curriculum progress, your favorite formats, and what worked last week.')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left - Memory Visualization */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex justify-center"
          >
            <div className="relative w-[340px] h-[340px] md:w-[420px] md:h-[420px]">
              {/* Concentric rings */}
              {memoryLayers.map((layer, i) => {
                const isActive = activeRing === layer.id;
                const size = (layer.radius * 2) + 20;
                return (
                  <motion.div
                    key={layer.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * i, type: 'spring', damping: 20 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full cursor-pointer transition-all duration-300"
                    style={{
                      width: `${size}px`,
                      height: `${size}px`,
                      border: `2px ${isActive ? 'solid' : 'dashed'} ${layer.color}${isActive ? 'ff' : '40'}`,
                      backgroundColor: isActive ? `${layer.color}08` : 'transparent',
                    }}
                    onClick={() => setActiveRing(isActive ? null : layer.id)}
                    onMouseEnter={() => setActiveRing(layer.id)}
                    onMouseLeave={() => setActiveRing(null)}
                  >
                    {/* Ring label - positioned at unique angle on circumference */}
                    <div
                      className="absolute px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold whitespace-nowrap transition-all duration-200 z-[5]"
                      style={{
                        backgroundColor: isActive ? layer.color : `${layer.color}20`,
                        color: isActive ? 'white' : layer.color,
                        top: `${50 - 50 * Math.cos((layer.labelAngle * Math.PI) / 180)}%`,
                        left: `${50 + 50 * Math.sin((layer.labelAngle * Math.PI) / 180)}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      {layer.label}
                    </div>
                  </motion.div>
                );
              })}

              {/* Center - Ollie */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 md:w-24 md:h-24 bg-teacher-gold rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center z-10">
                <Ollie size="large" />
              </div>

              {/* Active ring tooltip */}
              <AnimatePresence>
                {activeRing && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-4 py-3 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] text-center z-20 whitespace-nowrap"
                  >
                    <p className="text-xs font-bold text-teacher-ink">
                      {memoryLayers.find((l) => l.id === activeRing)?.label}
                    </p>
                    <p className="text-xs text-teacher-inkLight">
                      {memoryLayers.find((l) => l.id === activeRing)?.example}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Ambient pulse animation */}
              <motion.div
                animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full rounded-full border border-teacher-gold/20"
              />
            </div>
          </motion.div>

          {/* Right - 4 Capabilities */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-4"
          >
            {capabilities.map((cap, index) => (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 4 }}
                className="flex gap-4 p-4 md:p-5 bg-white rounded-xl md:rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <div
                  className="w-12 h-12 md:w-14 md:h-14 rounded-xl border-3 border-black flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: cap.color }}
                >
                  <cap.icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                </div>
                <div>
                  <h3 className="font-bold font-display text-teacher-ink text-base md:text-lg mb-1">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-teacher-inkLight leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherMeetOllieSection;
