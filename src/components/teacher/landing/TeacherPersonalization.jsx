import React from 'react';
import { motion } from 'framer-motion';
import { Users, Globe, Heart, Check, X } from 'lucide-react';

const pillars = [
  {
    icon: Users,
    title: 'Knows Your Students',
    description: 'Tell Ollie your grade level, subjects, and student groups. Every material is tailored to your specific classroom composition.',
    color: '#2D5A4A',
  },
  {
    icon: Globe,
    title: 'Speaks Your Curriculum',
    description: "6 curriculum frameworks with native understanding. Not just topic alignment — the right question formats, feedback style, and assessment approach for your framework.",
    color: '#D4A853',
    badges: ['Common Core', 'British NC', 'IB PYP', 'CBSE', 'ICSE', 'Arabic MOE'],
  },
  {
    icon: Heart,
    title: 'Learns Your Style',
    description: 'Ollie adapts to how YOU teach. Approve what you love, edit what needs tweaking, regenerate what doesn\'t fit. Every signal makes future materials more you.',
    color: '#C75B39',
  },
];

const TeacherPersonalization = () => {
  return (
    <section className="py-16 lg:py-24 bg-teacher-cream relative overflow-hidden">
      <div className="absolute top-0 left-1/3 w-72 h-72 bg-teacher-gold/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">Not Generic AI. </span>
            <span className="text-teacher-chalk">Personalized for YOUR Classroom.</span>
          </h2>
        </motion.div>

        {/* 3 Pillars */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {pillars.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  style={{ backgroundColor: `${pillar.color}15` }}
                >
                  <Icon className="w-7 h-7" style={{ color: pillar.color }} />
                </div>
                <h3 className="font-display font-black text-teacher-ink text-lg mb-2">{pillar.title}</h3>
                <p className="text-sm text-teacher-inkLight leading-relaxed mb-3">{pillar.description}</p>

                {pillar.badges && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {pillar.badges.map((badge) => (
                      <span
                        key={badge}
                        className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-teacher-cream text-teacher-inkLight border border-teacher-ink/8"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Before/After Visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          {/* Generic */}
          <div className="flex items-center gap-3 bg-white/60 rounded-xl border-2 border-teacher-ink/10 px-5 py-4 opacity-50 relative">
            <X className="w-5 h-5 text-teacher-coral absolute -top-2 -right-2 bg-white rounded-full" />
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-400 text-lg">📄</span>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400 line-through">Generic Lesson Plan</p>
              <p className="text-xs text-gray-300">One-size-fits-all</p>
            </div>
          </div>

          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-teacher-gold font-black text-2xl"
          >
            →
          </motion.div>

          {/* Personalized */}
          <div className="flex items-center gap-3 bg-white rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] px-5 py-4 relative">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-2 -right-2"
            >
              <Check className="w-5 h-5 text-white bg-teacher-sage rounded-full p-0.5" />
            </motion.div>
            <div className="w-8 h-8 bg-teacher-gold/15 rounded-lg flex items-center justify-center">
              <span className="text-lg">✨</span>
            </div>
            <div>
              <p className="text-sm font-black text-teacher-ink">Your Lesson Plan</p>
              <p className="text-xs text-teacher-chalk font-semibold">Personalized by Ollie</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherPersonalization;
