import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Users, BookOpen, Sparkles } from 'lucide-react';

const benefits = [
  {
    icon: Clock,
    title: 'Save 10+ Hours Every Week',
    description: 'Turn prep from hours into minutes. Ollie gives you a strong first draft for the lesson, quiz, email, or activity you need next.',
    color: '#2D5A4A',
  },
  {
    icon: Users,
    title: 'Differentiated for Every Student',
    description: 'Every resource automatically adapted for your above-grade, on-level, below-grade, and ELL groups.',
    color: '#D4A853',
  },
  {
    icon: BookOpen,
    title: 'Tracks Your Curriculum',
    description: 'Ollie works across Common Core, British NC, IB, CBSE, ICSE, and Arabic MOE while keeping your planning grounded in your standards.',
    color: '#C75B39',
  },
  {
    icon: Sparkles,
    title: 'Learns Your Style',
    description: 'Approve, edit, or regenerate. Ollie uses those signals to make future materials feel more like you.',
    color: '#7B5EA7',
  },
];

const TeacherValueProps = () => {
  return (
    <section id="features" className="py-10 md:py-16 lg:py-20 bg-teacher-cream relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-64 h-64 bg-teacher-gold/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">Why Teachers Switch from </span>
            <span className="text-teacher-chalk">Prompt-and-Pray AI</span>
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {benefits.map((benefit, i) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  style={{ backgroundColor: `${benefit.color}15` }}
                >
                  <Icon className="w-7 h-7" style={{ color: benefit.color }} />
                </div>
                <h3 className="font-display font-black text-teacher-ink text-lg mb-2">{benefit.title}</h3>
                <p className="text-sm text-teacher-inkLight leading-relaxed">{benefit.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TeacherValueProps;
