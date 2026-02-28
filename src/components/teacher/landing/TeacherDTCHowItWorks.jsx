import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, MessageCircle, Download, ArrowRight, Package } from 'lucide-react';

const steps = [
  {
    number: '1',
    icon: ShoppingBag,
    title: 'Choose Your Package',
    description: 'Pick from Starter Kit ($29), Semester Saver ($89), Year-Round Classroom ($199), or specialty packs. One-time purchase, no subscription required.',
    color: '#D4A853',
  },
  {
    number: '2',
    icon: MessageCircle,
    title: 'Tell Ollie About Your Classroom',
    description: 'A 3-minute chat to learn your grade level, subjects, curriculum, and student groups. Ollie uses this to personalize every resource.',
    color: '#2D5A4A',
  },
  {
    number: '3',
    icon: Download,
    title: 'Review & Download',
    description: 'Your materials generate in minutes. Review each one, approve or regenerate, then download as PDF or PowerPoint. Progressive packages deliver new content weekly.',
    color: '#7BAE7F',
  },
];

const TeacherDTCHowItWorks = () => {
  const scrollToPackages = () => {
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="how-it-works" className="py-16 lg:py-24 bg-white relative overflow-hidden">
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

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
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
