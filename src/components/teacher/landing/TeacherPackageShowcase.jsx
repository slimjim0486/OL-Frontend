import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  BookOpen, ClipboardCheck, Layers, ClipboardList, Target,
  Calendar, Mail, MessageSquare, ArrowRight, Sparkles, CheckCircle2,
} from 'lucide-react';

const CAPABILITIES = [
  {
    id: 'lessons',
    icon: BookOpen,
    title: 'Lesson Plans',
    description: 'Complete, standards-aligned lessons with objectives, activities, and assessments — auto-differentiated for every student group.',
    color: 'bg-blue-50 text-blue-600 border-blue-200',
  },
  {
    id: 'quizzes',
    icon: ClipboardCheck,
    title: 'Quizzes & Tests',
    description: 'Multiple choice, short answer, and open-ended questions with answer keys and rubrics. Aligned to the standards you\'re teaching.',
    color: 'bg-amber-50 text-amber-600 border-amber-200',
  },
  {
    id: 'flashcards',
    icon: Layers,
    title: 'Flashcards',
    description: 'Study-ready flashcard sets with terms, definitions, and visual cues. Perfect for vocabulary, key concepts, and review.',
    color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'weekly-prep',
    icon: Calendar,
    title: 'Weekly Prep',
    description: 'Say "Plan my week" and get a full week of warm-ups, lessons, worksheets, and exit tickets — for every subject, every day.',
    color: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    featured: true,
  },
  {
    id: 'sub-plans',
    icon: ClipboardList,
    title: 'Sub Plans',
    description: 'Emergency-ready substitute teacher plans with no-prep activities, schedules, and notes. Done in seconds.',
    color: 'bg-purple-50 text-purple-600 border-purple-200',
  },
  {
    id: 'iep-goals',
    icon: Target,
    title: 'IEP Goals',
    description: 'SMART, measurable IEP goals across disability categories with progress monitoring benchmarks.',
    color: 'bg-rose-50 text-rose-600 border-rose-200',
  },
  {
    id: 'parent-emails',
    icon: Mail,
    title: 'Parent Emails',
    description: 'Professional parent communications — newsletters, progress updates, conference prep — personalized to your classroom.',
    color: 'bg-sky-50 text-sky-600 border-sky-200',
  },
  {
    id: 'report-comments',
    icon: MessageSquare,
    title: 'Report Comments',
    description: 'Individualized report card comments that sound like you wrote them. Batch-generate for your whole class.',
    color: 'bg-orange-50 text-orange-600 border-orange-200',
  },
];

const BENEFITS = [
  'Standards-aligned to 6 curricula',
  'Auto-differentiated for student groups',
  'Ollie learns your style over time',
  'Generate freely, then export with 3 monthly exports or Unlimited',
];

const TeacherPackageShowcase = () => {
  const { buildPath } = useLocalizedPath();

  return (
    <section id="showcase" className="py-16 lg:py-24 bg-gradient-to-b from-teacher-cream to-white relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-chalk/10 text-teacher-chalk px-4 py-2 rounded-full font-bold text-sm border border-teacher-chalk/20 mb-6">
            <Sparkles className="w-4 h-4" />
            All Free to Generate
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">Everything You Need, </span>
            <span className="text-teacher-chalk">One Chat Away</span>
          </h2>
          <p className="text-base md:text-lg text-teacher-inkLight max-w-2xl mx-auto">
            Just tell Ollie what you need. Lesson plans, quizzes, IEP goals, sub plans — all generated in chat, personalized for your classroom.
          </p>
        </motion.div>

        {/* Benefits bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-10"
        >
          {BENEFITS.map((benefit) => (
            <div key={benefit} className="flex items-center gap-1.5 text-sm font-semibold text-teacher-chalk">
              <CheckCircle2 className="w-4 h-4" />
              {benefit}
            </div>
          ))}
        </motion.div>

        {/* Capability Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className={`relative flex flex-col bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all overflow-hidden ${
                  cap.featured ? 'ring-3 ring-teacher-gold/40' : ''
                }`}
              >
                {cap.featured && (
                  <div className="bg-teacher-gold text-teacher-ink text-xs font-black text-center py-1 border-b-2 border-black">
                    Most Popular
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${cap.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="font-display font-black text-teacher-ink text-base mb-2">{cap.title}</h3>
                  <p className="text-sm text-teacher-inkLight leading-relaxed flex-1">{cap.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <Link
            to={buildPath('/teacher/signup')}
            className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink text-base font-black px-8 py-4 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all"
          >
            <Sparkles className="w-5 h-5" />
            Start Generating Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="mt-4 text-sm text-teacher-inkLight">
            No credit card required. Generate unlimited content for free.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherPackageShowcase;
