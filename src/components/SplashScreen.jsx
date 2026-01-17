import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * Native app splash screen - shows branding before transitioning to login
 * Only used in Capacitor (iOS/Android) builds
 */
const SplashScreen = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    // Show splash for 2 seconds, then fade out and navigate
    const fadeTimer = setTimeout(() => {
      setOpacity(0);
    }, 2000);

    const navTimer = setTimeout(() => {
      navigate(`/${lang || 'en'}/login`, { replace: true });
    }, 2500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [navigate, lang]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-500"
      style={{
        background: 'linear-gradient(180deg, #FDF8F3 0%, #F5F0EB 100%)',
        opacity: opacity,
      }}
    >
      {/* Ollie mascot */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative mb-8"
      >
        <img
          src="/assets/orbit-learn-logo-icon.png"
          alt="Ollie"
          className="w-48 h-48 object-contain"
        />
      </motion.div>

      {/* App name */}
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="text-3xl font-bold text-gray-800 mb-2"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        Orbit Learn
      </motion.h1>

      {/* Tagline */}
      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="text-lg text-gray-500"
      >
        Your AI Learning Companion
      </motion.p>

      {/* Loading dots */}
      <div className="absolute bottom-20 flex space-x-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-violet-400"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default SplashScreen;
