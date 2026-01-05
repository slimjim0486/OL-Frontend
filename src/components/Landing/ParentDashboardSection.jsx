import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Shield, Users, Eye, Lock, Bell } from 'lucide-react';

const ParentDashboardSection = () => {
  const features = [
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'See what your child is learning in real-time',
      color: '#4169E1',
    },
    {
      icon: Shield,
      title: 'Safe & COPPA Compliant',
      description: 'Built with child safety as the top priority',
      color: '#32CD32',
    },
    {
      icon: Users,
      title: 'Multiple Kids',
      description: 'Manage all your children from one account',
      color: '#FFD700',
    },
    {
      icon: Eye,
      title: 'Full Visibility',
      description: 'Review chat history and learning sessions',
      color: '#FF69B4',
    },
    {
      icon: Lock,
      title: 'Content Controls',
      description: 'Control what topics your child can access',
      color: '#9B59B6',
    },
    {
      icon: Bell,
      title: 'Weekly Reports',
      description: 'Get email summaries of achievements',
      color: '#E67E22',
    },
  ];

  return (
    <section id="for-parents" className="py-16 lg:py-20 bg-gradient-to-b from-blue-50/50 to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-56 h-56 bg-blue-200/15 rounded-full blur-3xl" />

      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-comic mb-3">
            <span className="text-gray-900">Parents stay </span>
            <span className="text-purple-600">in control.</span>
          </h2>
          <p className="text-base md:text-lg text-gray-600 max-w-xl mx-auto">
            Complete visibility without hovering. Safety built in.
          </p>
        </motion.div>

        {/* Compact 3x2 grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white p-4 rounded-xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${feature.color}15` }}
                >
                  <feature.icon className="w-5 h-5" style={{ color: feature.color }} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm mb-0.5">{feature.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust badges - consolidated */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <span className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black bg-green-50 text-green-700">
            COPPA Compliant
          </span>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black bg-blue-50 text-blue-700">
            No Ads Ever
          </span>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black bg-purple-50 text-purple-700">
            Data Encrypted
          </span>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-black bg-yellow-50 text-yellow-700">
            No Data Selling
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default ParentDashboardSection;
