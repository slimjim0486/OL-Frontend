/**
 * Feature Announcement Banner
 * A dismissible banner for announcing new features to teachers
 * Uses localStorage to persist dismissal state
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Sparkles, Mail, ArrowRight } from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const STORAGE_KEY = 'teacher_dismissed_downloads_banner_v1';

const FeatureAnnouncementBanner = () => {
  const [isDismissed, setIsDismissed] = useState(true); // Start hidden to prevent flash
  const [isVisible, setIsVisible] = useState(false);
  const { buildPath } = useLocalizedPath();

  // Check localStorage on mount
  useEffect(() => {
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (!dismissed) {
      setIsDismissed(false);
      // Slight delay for entrance animation
      const timer = setTimeout(() => setIsVisible(true), 300);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    // Wait for exit animation before fully dismissing
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, 'true');
      setIsDismissed(true);
    }, 300);
  };

  if (isDismissed) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 30,
            mass: 1
          }}
          className="mb-6 relative overflow-hidden"
        >
          {/* Main banner container */}
          <div className="relative rounded-2xl border border-teacher-chalk/20 bg-gradient-to-br from-teacher-chalk/[0.08] via-teacher-paper to-teacher-gold/[0.06] shadow-teacher">
            {/* Decorative background elements */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl">
              {/* Subtle grid pattern */}
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(45,90,74,0.5) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(45,90,74,0.5) 1px, transparent 1px)
                  `,
                  backgroundSize: '24px 24px'
                }}
              />
              {/* Accent glow */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-teacher-gold/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-teacher-chalk/10 rounded-full blur-2xl" />
            </div>

            {/* Content */}
            <div className="relative px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex items-start gap-4">
                {/* Icon container with animated ring */}
                <div className="relative flex-shrink-0 hidden sm:block">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: 0.1
                    }}
                    className="relative"
                  >
                    {/* Pulsing ring */}
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-teacher-chalk/20"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0, 0.5]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                    {/* Icon background */}
                    <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight flex items-center justify-center shadow-lg">
                      <Download className="w-6 h-6 text-white" />
                    </div>
                    {/* Sparkle badge */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: "spring", stiffness: 500 }}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-teacher-gold flex items-center justify-center shadow-md"
                    >
                      <Sparkles className="w-3 h-3 text-white" />
                    </motion.div>
                  </motion.div>
                </div>

                {/* Text content */}
                <div className="flex-1 min-w-0">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                  >
                    {/* NEW badge + headline */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teacher-gold/20 text-teacher-gold border border-teacher-gold/30">
                        <Sparkles className="w-2.5 h-2.5" />
                        New
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-teacher-ink">
                        Your Exports, Saved & Emailed
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-teacher-inkLight leading-relaxed max-w-xl">
                      PowerPoint and PDF exports are now automatically saved to your Downloads page.
                      <span className="hidden sm:inline"> You'll also receive an email with download links</span>
                      <span className="inline-flex items-center gap-1 ml-1 text-teacher-chalk font-medium">
                        <Mail className="w-3.5 h-3.5" />
                        <span className="sm:hidden">Email backup included</span>
                        <span className="hidden sm:inline">— perfect if you need to step away!</span>
                      </span>
                    </p>
                  </motion.div>

                  {/* CTA Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="mt-3"
                  >
                    <Link
                      to={buildPath('/teacher/downloads')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight hover:from-teacher-chalkLight hover:to-teacher-chalk shadow-sm hover:shadow-md transition-all duration-200 group"
                    >
                      <Download className="w-4 h-4" />
                      View Downloads
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </motion.div>
                </div>

                {/* Dismiss button */}
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  onClick={handleDismiss}
                  className="flex-shrink-0 p-1.5 rounded-lg text-teacher-inkLight/50 hover:text-teacher-ink hover:bg-teacher-ink/5 transition-colors"
                  aria-label="Dismiss announcement"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Bottom accent line */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-teacher-chalk/30 to-transparent" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FeatureAnnouncementBanner;
