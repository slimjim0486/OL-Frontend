import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Clock, Frown, MonitorPlay, Heart } from 'lucide-react';

// Pain point visual cards - each struggle gets its own visual treatment
const painPoints = [
  {
    icon: Clock,
    label: 'Nightly negotiations',
    color: '#F97316', // orange
    rotation: -3,
  },
  {
    icon: Frown,
    label: 'The tears',
    color: '#EF4444', // red
    rotation: 2,
  },
  {
    icon: MonitorPlay,
    label: 'YouTube rabbit holes',
    color: '#8B5CF6', // purple
    rotation: -2,
  },
  {
    icon: Heart,
    label: 'The guilt',
    color: '#EC4899', // pink
    rotation: 3,
  },
];

const ProblemSection = () => {
  const { t } = useTranslation('landing');

  return (
    <section className="py-16 lg:py-24 relative overflow-hidden">
      {/* Gradient background - warm/stressed tones */}
      <div className="absolute inset-0 bg-gradient-to-b from-orange-50/80 via-red-50/30 to-white" />

      {/* Scattered background shapes - visual chaos */}
      <div className="absolute top-[10%] left-[5%] w-20 h-20 bg-orange-200/40 rounded-lg rotate-12 blur-sm" />
      <div className="absolute top-[20%] right-[8%] w-16 h-16 bg-red-200/30 rounded-full blur-sm" />
      <div className="absolute bottom-[30%] left-[12%] w-12 h-12 bg-pink-200/40 rounded-lg -rotate-6 blur-sm" />
      <div className="absolute top-[40%] right-[15%] w-14 h-14 bg-purple-200/30 rounded-lg rotate-3 blur-sm" />
      <div className="absolute bottom-[20%] right-[10%] w-10 h-10 bg-orange-200/30 rounded-full blur-sm" />

      {/* Decorative scattered papers effect */}
      <motion.div
        animate={{ rotate: [0, 2, 0], y: [0, -3, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[15%] right-[20%] w-16 h-20 bg-white border-2 border-gray-200 rounded shadow-md rotate-12 hidden lg:block"
      />
      <motion.div
        animate={{ rotate: [0, -2, 0], y: [0, 4, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute bottom-[25%] left-[15%] w-14 h-18 bg-white border-2 border-gray-200 rounded shadow-md -rotate-6 hidden lg:block"
      />

      <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
        {/* Main headline - big and impactful */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-comic text-gray-900 leading-tight">
            {t('problem.title', "Homework shouldn't feel like this.")}
          </h2>
        </motion.div>

        {/* Pain point cards - scattered visual representation */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-3 md:gap-4 mb-10"
        >
          {painPoints.map((point, index) => (
            <motion.div
              key={point.label}
              initial={{ opacity: 0, scale: 0.8, rotate: point.rotation * 2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: point.rotation }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
              whileHover={{ scale: 1.05, rotate: 0 }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] cursor-default"
              style={{ transform: `rotate(${point.rotation}deg)` }}
            >
              <div
                className="w-8 h-8 rounded-lg border-2 border-black flex items-center justify-center"
                style={{ backgroundColor: `${point.color}20` }}
              >
                <point.icon className="w-4 h-4" style={{ color: point.color }} />
              </div>
              <span className="font-bold text-sm text-gray-800">{point.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* The emotional description - in a callout box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="max-w-2xl mx-auto mb-8"
        >
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl border-3 border-black p-6 md:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            {/* Decorative quotation mark */}
            <div className="absolute -top-4 -left-2 text-6xl text-orange-300 font-serif leading-none">"</div>

            <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-4 relative z-10">
              {t('problem.description', "The nightly negotiations. The tears. The YouTube rabbit holes when they're supposed to be studying. The guilt when you lose patience—again.")}
            </p>

            <p className="text-base md:text-lg text-gray-500 leading-relaxed">
              {t('problem.empathy', "You want to help, but you're not a teacher. You're exhausted. And tutors are expensive, inconsistent, or both.")}
            </p>
          </div>
        </motion.div>

        {/* Transition to solution - the breath of relief */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-center"
        >
          {/* Divider with fade effect */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-gray-300" />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-2 h-2 rounded-full bg-nanobanana-green"
            />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-gray-300" />
          </div>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const meetOllieSection = document.getElementById('meet-ollie');
              if (meetOllieSection) {
                meetOllieSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-3 px-8 py-4 bg-nanobanana-green text-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
          >
            <span className="text-xl md:text-2xl font-black font-comic">
              {t('problem.transition', "There's a better way.")}
            </span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="text-2xl"
            >
              ↓
            </motion.span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default ProblemSection;
