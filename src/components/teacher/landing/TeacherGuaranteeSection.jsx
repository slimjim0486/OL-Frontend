import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye } from 'lucide-react';

const trustCards = [
  {
    icon: Shield,
    title: '100% Satisfaction Guarantee',
    description: "Not happy with your materials? Regenerate as many times as you want for free. Downloads are backed by a 30-day refund guarantee.",
    color: '#7BAE7F',
  },
  {
    icon: Lock,
    title: 'Secure Checkout',
    description: 'Payments processed securely by Stripe. Your financial data never touches our servers.',
    color: '#2D5A4A',
  },
  {
    icon: Eye,
    title: 'Privacy First',
    description: 'FERPA and COPPA compliant. Your classroom data is encrypted and never shared with third parties.',
    color: '#D4A853',
  },
];

const badges = ['Stripe Secure', 'FERPA', 'COPPA', 'SSL Encrypted'];

const TeacherGuaranteeSection = () => {
  return (
    <section className="py-16 lg:py-20 bg-white relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">Buy With </span>
            <span className="text-teacher-chalk">Confidence</span>
          </h2>
        </motion.div>

        {/* Trust Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {trustCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-teacher-cream/50 rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-6 text-center hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  style={{ backgroundColor: `${card.color}15` }}
                >
                  <Icon className="w-7 h-7" style={{ color: card.color }} />
                </div>
                <h3 className="font-display font-black text-teacher-ink text-lg mb-2">{card.title}</h3>
                <p className="text-sm text-teacher-inkLight leading-relaxed">{card.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Badge Row */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex items-center justify-center gap-4 flex-wrap"
        >
          {badges.map((badge) => (
            <div
              key={badge}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teacher-cream rounded-lg border border-teacher-ink/10 text-xs font-semibold text-teacher-inkLight"
            >
              <Lock className="w-3 h-3" />
              {badge}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherGuaranteeSection;
