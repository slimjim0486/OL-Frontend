import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, X, Sparkles } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

/**
 * Sticky Mobile CTA - "Torn Paper Tab" Style
 *
 * Appears on mobile devices after 25% scroll depth.
 * Dismissible with session-based persistence.
 * Features a distinctive torn paper edge aesthetic.
 */
const TeacherMobileStickyCTA = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Check if already dismissed this session
    const dismissed = sessionStorage.getItem('teacher-mobile-cta-dismissed');
    if (dismissed) {
      setIsDismissed(true);
      return;
    }

    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;

      // Show after 25% scroll
      if (scrollPercent > 25 && !isDismissed) {
        setIsVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDismissed]);

  const handleDismiss = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsVisible(false);
    setIsDismissed(true);
    sessionStorage.setItem('teacher-mobile-cta-dismissed', 'true');
  };

  // Only render on mobile/tablet
  if (!isMobile) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && !isDismissed && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
        >
          {/* Torn paper edge SVG */}
          <svg
            className="absolute -top-3 left-0 right-0 w-full h-4 text-teacher-cream"
            viewBox="0 0 400 16"
            preserveAspectRatio="none"
          >
            <path
              d="M0 16 L0 8 Q10 4, 20 8 T40 6 T60 10 T80 5 T100 9 T120 6 T140 10 T160 4 T180 8 T200 6 T220 10 T240 5 T260 8 T280 6 T300 10 T320 5 T340 8 T360 6 T380 10 T400 8 L400 16 Z"
              fill="currentColor"
            />
          </svg>

          {/* Main container */}
          <div className="bg-teacher-cream border-t-3 border-black px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.15)]">
            {/* Dismiss button */}
            <button
              onClick={handleDismiss}
              className="absolute top-1 right-2 p-1.5 text-teacher-inkLight hover:text-teacher-ink transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Content */}
            <Link
              to={buildPath('/teacher/signup')}
              className="flex items-center gap-3"
            >
              {/* Animated icon */}
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex-shrink-0 w-10 h-10 bg-teacher-gold rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center"
              >
                <Sparkles className="w-5 h-5 text-teacher-ink" />
              </motion.div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-teacher-ink font-black text-sm leading-tight">
                  {t('landing.mobileCta.headline', 'Start planning with Ollie')}
                </p>
                <p className="text-teacher-inkLight text-xs">
                  {t('landing.mobileCta.subheadline', '3 free exports/month • No credit card')}
                </p>
              </div>

              {/* CTA Button */}
              <div className="flex-shrink-0 bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink font-bold text-sm px-4 py-2.5 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5">
                <span>{t('landing.mobileCta.ctaButton', 'Start Free')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </div>
            </Link>

            {/* Progress dots - visual indicator */}
            <div className="flex justify-center gap-1.5 mt-2">
              <div className="w-6 h-1 bg-teacher-chalk rounded-full" />
              <div className="w-6 h-1 bg-teacher-chalk/30 rounded-full" />
              <div className="w-6 h-1 bg-teacher-chalk/30 rounded-full" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TeacherMobileStickyCTA;
