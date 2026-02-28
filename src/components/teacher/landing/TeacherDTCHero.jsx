import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Zap, Package, Star, Sparkles } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const packages = [
  { name: 'Starter Kit', price: '$29', resources: '~50 resources', rotation: '-3deg', delay: 0, color: '#2D5A4A' },
  { name: 'Semester Saver', price: '$89', resources: '~400 resources', rotation: '0deg', delay: 0.1, color: '#D4A853' },
  { name: 'Year-Round', price: '$199', resources: '~2,000 resources', rotation: '3deg', delay: 0.2, color: '#2D5A4A', featured: true },
];

const TeacherDTCHero = () => {
  const { buildPath } = useLocalizedPath();

  const scrollToPackages = (e) => {
    e.preventDefault();
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToWhatsInside = (e) => {
    e.preventDefault();
    document.getElementById('whats-inside')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-teacher-cream">
        <div className="absolute inset-0 bg-teacher-mesh opacity-70" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(45,90,74,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(45,90,74,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
        <motion.div
          animate={{ y: [-15, 15, -15], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-40 left-[10%] w-16 h-16 bg-teacher-gold/15 rounded-3xl border-2 border-teacher-gold/20 hidden lg:block"
        />
        <motion.div
          animate={{ y: [10, -10, 10] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-20 right-[15%] w-12 h-12 bg-teacher-terracotta/10 rounded-full border-2 border-teacher-terracotta/15 hidden lg:block"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left - Text + CTA */}
          <div className="text-center lg:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-black font-display leading-[1.1] mb-5"
            >
              <span className="text-teacher-ink">Your Entire Year of Teaching Materials. </span>
              <span className="relative inline-block">
                <span className="text-teacher-chalk">Personalized by AI.</span>
                <motion.svg
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="absolute -bottom-1 left-0 w-full"
                  viewBox="0 0 200 8"
                  fill="none"
                >
                  <motion.path
                    d="M0 4 Q50 0, 100 4 T200 4"
                    stroke="#D4A853"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-6 max-w-xl mx-auto lg:mx-0"
            >
              Standards-aligned, differentiated resources created specifically for your classroom. Choose a package, tell Ollie about your students, and get materials ready in minutes.
            </motion.p>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-sm font-semibold text-teacher-inkLight mb-8"
            >
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-teacher-gold" />
                2,000+ resources per package
              </span>
              <span className="hidden sm:inline text-teacher-ink/20">|</span>
              <span>6 curricula</span>
              <span className="hidden sm:inline text-teacher-ink/20">|</span>
              <span>Auto-differentiated</span>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center lg:items-start gap-4 mb-8"
            >
              <button
                onClick={scrollToPackages}
                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink text-base md:text-lg font-black px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <Package className="w-5 h-5" />
                Browse All Packages
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={scrollToWhatsInside}
                className="inline-flex items-center gap-1 text-teacher-chalk font-bold text-base hover:underline"
              >
                See what's inside
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-teacher-inkLight"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teacher-sage" />
                Secure Checkout
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teacher-sage" />
                FERPA Compliant
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teacher-sage" />
                100% Satisfaction Guarantee
              </span>
            </motion.div>
          </div>

          {/* Right - Floating Package Cards */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative flex justify-center items-center min-h-[360px] md:min-h-[420px]"
          >
            {packages.map((pkg, i) => (
              <motion.div
                key={pkg.name}
                initial={{ opacity: 0, y: 30, rotate: 0 }}
                animate={{ opacity: 1, y: 0, rotate: pkg.rotation }}
                transition={{ duration: 0.6, delay: 0.4 + pkg.delay, type: 'spring', damping: 15 }}
                className="absolute"
                style={{
                  left: `${i * 28}%`,
                  zIndex: pkg.featured ? 10 : i,
                }}
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
                  className={`w-48 md:w-56 bg-white rounded-2xl border-4 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${
                    pkg.featured ? 'ring-4 ring-teacher-gold/40' : ''
                  }`}
                >
                  {pkg.featured && (
                    <div className="bg-teacher-gold text-teacher-ink text-xs font-black text-center py-1 border-b-2 border-black">
                      Most Popular
                    </div>
                  )}
                  <div className="p-5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      style={{ backgroundColor: pkg.color }}
                    >
                      {pkg.featured ? (
                        <Star className="w-5 h-5 text-white" />
                      ) : i === 0 ? (
                        <Package className="w-5 h-5 text-white" />
                      ) : (
                        <Sparkles className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <h3 className="font-display font-black text-teacher-ink text-base mb-1">{pkg.name}</h3>
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-2xl font-black text-teacher-chalk">{pkg.price}</span>
                      <span className="text-xs text-teacher-inkLight">one-time</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-semibold text-teacher-gold">
                      <Zap className="w-3 h-3" />
                      {pkg.resources}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TeacherDTCHero;
