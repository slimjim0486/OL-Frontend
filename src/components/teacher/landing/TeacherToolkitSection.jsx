import React from 'react';
import { motion } from 'framer-motion';
import { Mic, FileText, Target, Sparkles } from 'lucide-react';

const TeacherToolkitSection = () => {
  const tools = [
    {
      icon: Mic,
      title: 'Audio Updates',
      description: '2-5 minute podcast-style class summaries for parents',
      color: '#D4A853', // gold
      isNew: true,
    },
    {
      icon: FileText,
      title: 'Sub Plans',
      description: 'Complete substitute plans generated in under 60 seconds',
      color: '#2D5A4A', // chalk
      isNew: true,
    },
    {
      icon: Target,
      title: 'IEP Goals',
      description: 'SMART goals with accommodations for 13+ disability categories',
      color: '#7BAE7F', // sage
      isNew: true,
    },
  ];

  return (
    <section className="py-12 lg:py-16 bg-teacher-paper relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section Header - minimal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-3 py-1.5 rounded-full font-bold text-xs border border-teacher-gold/25 mb-4">
            <Sparkles className="w-3 h-3" />
            Teacher Toolkit
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-display">
            <span className="text-teacher-ink">Beyond lessons. </span>
            <span className="text-teacher-chalk">Real teacher tools.</span>
          </h2>
        </motion.div>

        {/* Tools Row */}
        <div className="grid sm:grid-cols-3 gap-4">
          {tools.map((tool, index) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -4 }}
              className="relative bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              {/* New badge */}
              {tool.isNew && (
                <span className="absolute -top-2 -right-2 bg-teacher-terracotta text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-black">
                  NEW
                </span>
              )}

              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${tool.color}20` }}
                >
                  <tool.icon className="w-5 h-5" style={{ color: tool.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-teacher-ink text-sm mb-0.5">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-teacher-inkLight leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeacherToolkitSection;
