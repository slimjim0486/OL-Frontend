import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Sparkles, Star } from 'lucide-react';

/**
 * WelcomeCelebration Component
 *
 * A special celebration modal that appears when a new child user first loads
 * their dashboard, welcoming them with a "Welcome Explorer" badge and 25 XP.
 *
 * Features a space/exploration theme with Ollie the mascot welcoming the child.
 */
const WelcomeCelebration = ({ badge, xpAwarded = 25, onClose }) => {
  const { t } = useTranslation('child');
  const [showStars, setShowStars] = useState(false);

  // Trigger star burst animation after initial render
  useEffect(() => {
    const timer = setTimeout(() => setShowStars(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // Auto-dismiss after 6 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose?.();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  // Generate random positions for floating stars
  const starPositions = [
    { top: '10%', left: '15%', delay: 0.2, size: 16 },
    { top: '20%', right: '20%', delay: 0.4, size: 20 },
    { top: '65%', left: '10%', delay: 0.6, size: 14 },
    { top: '75%', right: '15%', delay: 0.3, size: 18 },
    { top: '40%', left: '5%', delay: 0.5, size: 12 },
    { top: '50%', right: '8%', delay: 0.1, size: 16 },
  ];

  return (
    <div className="flex flex-col items-center justify-center w-full relative">
      {/* Floating stars around the modal */}
      <AnimatePresence>
        {showStars && starPositions.map((pos, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0, 1.2, 1, 0.5],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 2,
              delay: pos.delay,
              repeat: Infinity,
              repeatDelay: 1,
            }}
            className="absolute text-nanobanana-yellow pointer-events-none"
            style={{
              top: pos.top,
              left: pos.left,
              right: pos.right,
            }}
          >
            <Star
              className="fill-nanobanana-yellow"
              style={{ width: pos.size, height: pos.size }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Speech bubble from Ollie */}
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
        className="relative mb-4"
      >
        <div className="bg-nanobanana-yellow border-4 border-black rounded-2xl px-5 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative">
          <p className="text-base font-bold text-gray-900 text-center">
            {t('gamification.welcomeMessage', "Hi there, explorer! Welcome to Orbit Learn!")}
          </p>
          {/* Speech bubble tail */}
          <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
            <div className="w-4 h-4 bg-nanobanana-yellow border-r-4 border-b-4 border-black transform rotate-45" />
          </div>
        </div>
        {/* Ollie indicator */}
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute -top-2 -right-2 text-2xl"
        >
          <span role="img" aria-label="Ollie">🦉</span>
        </motion.div>
      </motion.div>

      {/* Badge container with rocket animation */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: 'spring',
          damping: 12,
          stiffness: 200,
          delay: 0.2,
        }}
        className="relative mb-4"
      >
        {/* Glow effect behind badge */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className="absolute inset-0 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 rounded-full blur-xl opacity-60"
        />

        {/* Badge circle */}
        <div className="relative w-28 h-28 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-full border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
          {/* Inner glow ring */}
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/30 to-transparent" />

          {/* Rocket icon with launch animation */}
          <motion.div
            animate={{
              y: [2, -2, 2],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Rocket className="w-14 h-14 text-white drop-shadow-lg" strokeWidth={2.5} />
          </motion.div>

          {/* Sparkle effects */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0"
          >
            <Sparkles className="absolute top-1 right-1 w-5 h-5 text-yellow-300" />
            <Sparkles className="absolute bottom-2 left-2 w-4 h-4 text-yellow-300" />
          </motion.div>
        </div>
      </motion.div>

      {/* Badge name */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-3xl font-black font-comic text-gray-900 mb-1 text-center"
      >
        {badge?.name || t('gamification.welcomeExplorer', 'Welcome Explorer')}
      </motion.h2>

      {/* Badge description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-base text-gray-600 mb-4 text-center"
      >
        {badge?.description || t('gamification.firstBadgeDesc', 'Your first badge! You started your learning journey.')}
      </motion.p>

      {/* XP reward with floating animation */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 400 }}
        className="relative"
      >
        <motion.div
          animate={{
            y: [0, -6, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="bg-gradient-to-r from-nanobanana-green to-emerald-500 text-white font-black text-2xl px-6 py-2 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
        >
          +{xpAwarded} XP
        </motion.div>

        {/* Floating particles around XP */}
        <motion.span
          animate={{
            y: [-20, -40],
            x: [0, -10],
            opacity: [1, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.8 }}
          className="absolute -top-2 -left-1 text-sm font-bold text-nanobanana-green"
        >
          +
        </motion.span>
        <motion.span
          animate={{
            y: [-20, -35],
            x: [0, 10],
            opacity: [1, 0],
          }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 1.2 }}
          className="absolute -top-2 -right-1 text-sm font-bold text-nanobanana-green"
        >
          +
        </motion.span>
      </motion.div>

      {/* Start exploring button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClose}
        className="mt-6 px-8 py-3 bg-nanobanana-green text-white font-bold text-lg rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2"
      >
        <Rocket className="w-5 h-5" />
        {t('gamification.startExploring', "Let's Explore!")}
      </motion.button>

      {/* Decorative orbit rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] pointer-events-none opacity-10"
      >
        <div className="absolute inset-0 border-2 border-dashed border-purple-500 rounded-full" />
        <div className="absolute inset-8 border-2 border-dashed border-pink-500 rounded-full" />
        <div className="absolute inset-16 border-2 border-dashed border-indigo-500 rounded-full" />
      </motion.div>
    </div>
  );
};

export default WelcomeCelebration;
