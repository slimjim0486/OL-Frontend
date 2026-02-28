import React from 'react';
import { motion } from 'framer-motion';
import { X, Check, Clock } from 'lucide-react';

const beforeItems = [
  '8+ hours every Sunday planning',
  'Generic worksheets from Google',
  'Same material for every student',
  'Scrambling for sub plans last-minute',
  'Report card comments from scratch',
];

const afterItems = [
  '30 minutes to review your week',
  'Personalized, standards-aligned resources',
  'Auto-differentiated for every group',
  'Sub Plan Vault ready when you need it',
  'Bulk report comments in your voice',
];

const TeacherBeforeAfter = () => {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-white to-teacher-cream relative overflow-hidden">
      <div className="absolute top-20 left-[10%] w-48 h-48 bg-teacher-coral/5 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">What Changes When </span>
            <span className="text-teacher-chalk">You Have Ollie</span>
          </h2>
        </motion.div>

        {/* Before / After Cards */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {/* Before */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
          >
            <div className="bg-teacher-coral/10 px-6 py-4 border-b-3 border-black">
              <h3 className="font-display font-black text-teacher-ink text-lg flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teacher-coral/20 flex items-center justify-center">
                  <X className="w-4 h-4 text-teacher-coral" />
                </div>
                Before Orbit Learn
              </h3>
            </div>
            <div className="p-6 space-y-3">
              {beforeItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-teacher-coral/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <X className="w-3 h-3 text-teacher-coral" />
                  </div>
                  <span className="text-sm text-teacher-inkLight">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* After */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
          >
            <div className="bg-teacher-sage/10 px-6 py-4 border-b-3 border-black">
              <h3 className="font-display font-black text-teacher-ink text-lg flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teacher-sage/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-teacher-sage" />
                </div>
                After Orbit Learn
              </h3>
            </div>
            <div className="p-6 space-y-3">
              {afterItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-5 h-5 rounded-full bg-teacher-sage/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-teacher-sage" />
                  </div>
                  <span className="text-sm text-teacher-ink font-medium">{item}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom stat */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 text-center"
        >
          <div className="inline-flex items-center gap-2 bg-teacher-chalk/10 rounded-xl px-6 py-3 border border-teacher-chalk/20">
            <Clock className="w-5 h-5 text-teacher-chalk" />
            <span className="text-sm font-bold text-teacher-ink">
              Teachers using Orbit Learn save an average of <span className="text-teacher-chalk">10+ hours per week</span>
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherBeforeAfter;
