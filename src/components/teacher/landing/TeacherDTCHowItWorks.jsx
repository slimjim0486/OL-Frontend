import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Sparkles, Download, ArrowRight, Package } from 'lucide-react';

const steps = [
  {
    number: '1',
    icon: MessageCircle,
    title: 'Share Your Classroom Details',
    description: 'Your grade level, subjects, curriculum, and student groups. A quick 3-minute chat so Ollie knows exactly who your students are.',
    color: '#D4A853',
  },
  {
    number: '2',
    icon: Sparkles,
    title: 'Ollie Plans Your Materials',
    description: 'Standards-aligned, differentiated for every student group. Preview the full plan — titles, descriptions, and standards — before committing.',
    color: '#2D5A4A',
  },
  {
    number: '3',
    icon: Download,
    title: 'Review, Approve, Download',
    description: 'Browse materials, generate on demand, download what you need as PDF or PowerPoint. Always in control.',
    color: '#7BAE7F',
  },
];

const TeacherDTCHowItWorks = () => {
  const scrollToPackages = () => {
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="how-it-works" className="py-16 lg:py-24 bg-white relative overflow-hidden scroll-mt-16">
      <div className="absolute top-20 right-[10%] w-48 h-48 bg-teacher-gold/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">From Purchase to Classroom </span>
            <span className="text-teacher-chalk">in 3 Steps</span>
          </h2>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connector line (desktop) */}
          <div className="hidden md:block absolute top-16 left-[16.5%] right-[16.5%] h-1 bg-teacher-ink/10 rounded-full" />

          <div className="grid md:grid-cols-3 gap-8 md:gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="text-center relative"
                >
                  {/* Number circle */}
                  <div className="relative inline-block mb-6">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] relative z-10"
                      style={{ backgroundColor: step.color }}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-white rounded-full border-2 border-black flex items-center justify-center z-20">
                      <span className="text-xs font-black text-teacher-ink">{step.number}</span>
                    </div>
                  </div>

                  <h3 className="font-display font-black text-teacher-ink text-lg mb-3">{step.title}</h3>
                  <p className="text-sm text-teacher-inkLight leading-relaxed max-w-xs mx-auto">{step.description}</p>

                  {/* Arrow between steps (mobile) */}
                  {i < steps.length - 1 && (
                    <div className="md:hidden flex justify-center my-4">
                      <ArrowRight className="w-5 h-5 text-teacher-ink/20 rotate-90" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Ollie contextualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center mt-12"
        >
          <div className="flex items-center gap-4 bg-teacher-cream rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] px-6 py-4 max-w-md">
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie — your AI teaching assistant"
              className="w-14 h-14 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            />
            <div className="text-left">
              <p className="font-display font-black text-teacher-ink text-base">Meet Ollie</p>
              <p className="text-sm text-teacher-inkLight">Your AI teaching assistant. Ollie learns your style and improves with every package.</p>
            </div>
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <button
            onClick={scrollToPackages}
            className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink text-base font-black px-8 py-4 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            <Package className="w-5 h-5" />
            Browse Packages
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherDTCHowItWorks;
