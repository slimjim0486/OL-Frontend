import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sun, FileText, CheckSquare, ClipboardCheck, Layers, Puzzle, Home, Sparkles, ArrowRight } from 'lucide-react';

const resourceTypes = [
  { icon: BookOpen, name: 'Lesson Plans', detail: 'Full-length, scaffolded lessons', color: '#2D5A4A' },
  { icon: Sun, name: 'Warm-Ups', detail: '5-minute bell ringers', color: '#D4A853' },
  { icon: FileText, name: 'Worksheets', detail: 'Practice & reinforcement', color: '#3B82F6' },
  { icon: CheckSquare, name: 'Exit Tickets', detail: 'Quick formative assessment', color: '#7B5EA7' },
  { icon: ClipboardCheck, name: 'Quizzes', detail: 'Standards-aligned assessments', color: '#C75B39' },
  { icon: Layers, name: 'Flashcards', detail: 'Study & review cards', color: '#7BAE7F' },
  { icon: Puzzle, name: 'Activities', detail: 'Hands-on engagement', color: '#E07B6B' },
  { icon: Home, name: 'Homework', detail: 'Take-home practice', color: '#1E2A3A' },
];

const diffLevels = [
  { label: 'Above Grade', color: '#7B5EA7', bg: '#7B5EA715' },
  { label: 'On Level', color: '#2D5A4A', bg: '#2D5A4A15' },
  { label: 'Below Grade', color: '#D4A853', bg: '#D4A85315' },
  { label: 'ELL Scaffolded', color: '#C75B39', bg: '#C75B3915' },
];

const TeacherWhatsInside = () => {
  return (
    <section id="whats-inside" className="py-10 md:py-16 lg:py-24 bg-white relative overflow-hidden">
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-teacher-sage/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">What Ollie Can Build </span>
            <span className="text-teacher-chalk">in One Workflow</span>
          </h2>
          <p className="text-base md:text-lg text-teacher-inkLight max-w-2xl mx-auto">
            Start with one goal and Ollie can generate the supporting materials around it.
          </p>
        </motion.div>

        {/* Resource Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-10">
          {resourceTypes.map((resource, i) => {
            const Icon = resource.icon;
            return (
              <motion.div
                key={resource.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-teacher-cream/50 rounded-2xl border-2 border-teacher-ink/8 p-3 sm:p-5 hover:border-teacher-chalk/30 hover:bg-white transition-all group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 border-2 border-black/10 group-hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)] transition-all"
                  style={{ backgroundColor: `${resource.color}12` }}
                >
                  <Icon className="w-6 h-6" style={{ color: resource.color }} />
                </div>
                <h3 className="font-display font-bold text-teacher-ink text-sm md:text-base mb-1">{resource.name}</h3>
                <p className="text-xs text-teacher-inkLight">{resource.detail}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Differentiation Callout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-teacher-chalk/5 via-teacher-gold/5 to-teacher-sage/5 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 text-center md:text-left">
              <h3 className="font-display font-black text-teacher-ink text-lg md:text-xl mb-2">
                Every resource is auto-differentiated
              </h3>
              <p className="text-sm text-teacher-inkLight">
                Each material can generate 3-4 versions tailored to your student groups
              </p>
            </div>

            {/* Visual: diff levels */}
            <div className="flex flex-wrap justify-center gap-2">
              {diffLevels.map((level, i) => (
                <motion.div
                  key={level.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 border-black/10 text-sm font-bold"
                  style={{ backgroundColor: level.bg, color: level.color }}
                >
                  {i > 0 && <ArrowRight className="w-3 h-3 -ml-5 mr-1 text-teacher-inkLight hidden md:block" />}
                  {level.label}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Powered by Ollie badge */}
          <div className="mt-4 flex justify-center md:justify-end">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teacher-inkLight/60">
              <Sparkles className="w-3 h-3" />
              Powered by Ollie
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherWhatsInside;
