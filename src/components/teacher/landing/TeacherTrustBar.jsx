import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Layers, Globe, Star } from 'lucide-react';

const metrics = [
  { icon: Clock, value: '10+', label: 'Hours Saved Weekly', color: '#2D5A4A' },
  { icon: Layers, value: '13+', label: 'Resource Types', color: '#D4A853' },
  { icon: Globe, value: '6', label: 'Curriculum Frameworks', color: '#C75B39' },
  { icon: Star, value: '4.9', label: 'Teacher Rating', color: '#7BAE7F' },
];

const TeacherTrustBar = () => {
  return (
    <section className="py-8 lg:py-10 bg-white border-y-2 border-teacher-ink/5">
      <div className="max-w-6xl mx-auto px-6 md:px-8">
        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {metrics.map((metric, i) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-2" style={{ backgroundColor: `${metric.color}15` }}>
                  <Icon className="w-5 h-5" style={{ color: metric.color }} />
                </div>
                <div className="text-2xl md:text-3xl font-black font-display text-teacher-ink">{metric.value}</div>
                <div className="text-xs md:text-sm font-semibold text-teacher-inkLight">{metric.label}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Trusted by row */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-8 pt-6 border-t border-teacher-ink/5"
        >
          <p className="text-center text-xs font-semibold text-teacher-inkLight/60 uppercase tracking-wider mb-4">
            Trusted by teachers across 20+ countries
          </p>
          <div className="flex items-center justify-center gap-6 md:gap-10 flex-wrap">
            {['International Schools', 'Public Schools', 'Charter Schools', 'Private Academies', 'Homeschool Co-ops'].map((name) => (
              <span
                key={name}
                className="text-xs md:text-sm font-bold text-teacher-ink/20 tracking-wide uppercase whitespace-nowrap"
              >
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherTrustBar;
