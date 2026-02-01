import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Zap, Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TeacherHeroSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const videoRef = useRef(null);

  // Handle when video starts playing (from autoplay or user action)
  const handleVideoPlay = () => {
    setIsPlaying(true);
    setShowPoster(false);
    setHasAutoPlayed(true);
    // Hide controls after video starts playing
    setTimeout(() => setShowControls(false), 2000);
  };

  // Fallback autoplay attempt for browsers that block native autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (video && !hasAutoPlayed) {
      // Short delay to ensure video element is ready
      const timer = setTimeout(() => {
        // Only attempt programmatic play if video isn't already playing
        if (video.paused) {
          video.muted = true;
          setIsMuted(true);
          video.play()
            .then(() => {
              // handleVideoPlay will be called by onPlay event
            })
            .catch((err) => {
              // Autoplay failed - show poster for manual play
              console.log('Autoplay prevented:', err);
              setShowPoster(true);
            });
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [hasAutoPlayed]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        // If video ended, restart from beginning
        if (hasEnded) {
          videoRef.current.currentTime = 0;
          setHasEnded(false);
        }
        videoRef.current.play();
        setIsPlaying(true);
        setShowPoster(false);
        // Unmute when user explicitly clicks play
        if (!hasAutoPlayed || hasEnded) {
          videoRef.current.muted = false;
          setIsMuted(false);
        }
      }
    }
  };

  const handleMuteToggle = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
    setShowControls(true);
    setHasEnded(true);
    setShowPoster(true);
  };

  return (
    <section className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-teacher-cream">
        {/* Mesh gradient */}
        <div className="absolute inset-0 bg-teacher-mesh opacity-70" />

        {/* Grid pattern */}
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

        {/* Decorative shapes - subtle */}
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

      <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-8">
        {/* Text content - centered */}
        <div className="text-center mb-10 md:mb-14">
          {/* Headline - simplified */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-display leading-[1.1] mb-5"
          >
            <span className="text-teacher-ink">{t('landing.hero.headline', 'Create Lessons in ')} </span>
            <span className="relative inline-block">
              <span className="text-teacher-chalk">{t('landing.hero.headlineHighlight', '47 Seconds')}</span>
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

          {/* Subheadline - one line */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-8 max-w-2xl mx-auto"
          >
            {t('landing.hero.subheadline', 'AI-powered lesson plans, quizzes, flashcards, and IEP goals. Generate and preview free. Download from $1.99 or go Unlimited.')}
          </motion.p>

          {/* Single CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to={buildPath('/teacher/signup')}
              className="group inline-flex items-center justify-center gap-2 bg-teacher-chalk text-white text-base md:text-lg font-bold px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              <Zap className="w-5 h-5" />
              {t('landing.hero.ctaButton', 'Start Free — No Credit Card')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </motion.div>
        </div>

        {/* Video showcase section */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative max-w-4xl mx-auto"
        >
          {/* Decorative frame elements */}
          <div className="absolute -inset-3 md:-inset-4 bg-gradient-to-br from-teacher-gold via-teacher-chalk to-teacher-terracotta rounded-[2rem] md:rounded-[2.5rem] opacity-80 blur-sm" />
          <div className="absolute -inset-2 md:-inset-3 bg-teacher-cream rounded-[1.75rem] md:rounded-[2.25rem]" />

          {/* Video container with fun frame */}
          <div
            className="relative bg-gray-900 rounded-2xl md:rounded-3xl border-4 md:border-[6px] border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] cursor-pointer group"
            onClick={handlePlayPause}
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            {/* Browser-style header bar */}
            <div className="bg-teacher-cream border-b-4 border-black px-4 py-2 md:py-3 flex items-center gap-2">
              <div className="flex gap-2">
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-teacher-terracotta border-2 border-black" />
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-teacher-gold border-2 border-black" />
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-teacher-chalk border-2 border-black" />
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-white rounded-lg border-2 border-black px-4 py-1 text-sm md:text-base font-mono text-teacher-inkLight truncate">
                  orbitlearn.app/teacher
                </div>
              </div>
            </div>

            {/* Video element */}
            <div className="relative aspect-video bg-gray-900">
              {/* Poster image - shown before autoplay and after video ends */}
              <AnimatePresence>
                {showPoster && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 z-10"
                  >
                    <img
                      src="/assets/images/teacher-video-poster.jpg"
                      alt={t('landing.hero.videoPosterAlt', 'Orbit Learn for Teachers - Watch how it works')}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                playsInline
                autoPlay
                muted={isMuted}
                onPlay={handleVideoPlay}
                onEnded={handleVideoEnd}
                preload="auto"
                aria-label={t('landing.hero.videoAriaLabel', 'Orbit Learn for Teachers explainer video showing how educators can create AI-powered lessons, quizzes, and flashcards')}
                title={t('landing.hero.videoTitle', 'How Orbit Learn for Teachers Works')}
              >
                <source src="https://cdn.orbitlearn.app/static/marketing/teacher-explainer.mp4" type="video/mp4" />
                {t('landing.hero.videoNotSupported', 'Your browser does not support the video tag.')}
              </video>

              {/* Play/Pause/Replay overlay */}
              <AnimatePresence>
                {(showControls || !isPlaying) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 z-20 bg-black/30 flex items-center justify-center"
                  >
                    {/* Central play/replay button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`
                        relative flex items-center justify-center
                        w-20 h-20 md:w-28 md:h-28
                        bg-white rounded-full
                        border-4 md:border-[6px] border-black
                        shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]
                        hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]
                        hover:translate-y-[-2px]
                        transition-all duration-200
                        group/btn
                      `}
                      onClick={handlePlayPause}
                    >
                      {isPlaying ? (
                        <Pause className="w-8 h-8 md:w-12 md:h-12 text-teacher-ink fill-current" />
                      ) : hasEnded ? (
                        <RotateCcw className="w-8 h-8 md:w-12 md:h-12 text-teacher-ink" />
                      ) : (
                        <Play className="w-8 h-8 md:w-12 md:h-12 text-teacher-ink fill-current ml-1" />
                      )}

                      {/* Pulsing ring animation when not playing */}
                      {!isPlaying && (
                        <>
                          <motion.div
                            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 rounded-full border-4 border-teacher-gold"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                            className="absolute inset-0 rounded-full border-4 border-teacher-chalk"
                          />
                        </>
                      )}
                    </motion.button>

                    {/* Label - changes based on state */}
                    {!isPlaying && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2"
                      >
                        <span className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full border-2 border-black font-bold text-sm md:text-base shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                          {hasEnded ? (
                            <>
                              <RotateCcw className="w-4 h-4" />
                              {t('landing.hero.watchAgain', 'Watch Again')}
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 bg-teacher-terracotta rounded-full animate-pulse" />
                              {t('landing.hero.seeHowItWorks', 'See How It Works')}
                            </>
                          )}
                        </span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mute/Unmute button - visible when playing or hovering */}
              <AnimatePresence>
                {isPlaying && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={handleMuteToggle}
                    className="absolute bottom-4 right-4 z-30 p-3 bg-black/70 hover:bg-black/90 rounded-full text-white transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-5 h-5" />
                    ) : (
                      <Volume2 className="w-5 h-5" />
                    )}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Floating decorative elements around video - teacher themed */}
          <motion.div
            animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -right-4 md:-right-8 w-12 h-12 md:w-16 md:h-16"
          >
            <div className="w-full h-full bg-teacher-gold rounded-xl border-3 md:border-4 border-black rotate-12 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-2xl md:text-3xl">⭐</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [5, -5, 5], rotate: [5, -5, 5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -bottom-4 -left-4 md:-left-6 w-10 h-10 md:w-14 md:h-14"
          >
            <div className="w-full h-full bg-teacher-chalk rounded-full border-3 md:border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-xl md:text-2xl">🍎</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [-3, 7, -3], x: [2, -2, 2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute top-1/4 -left-6 md:-left-10 w-8 h-8 md:w-12 md:h-12"
          >
            <div className="w-full h-full bg-teacher-terracotta/80 rounded-lg border-2 md:border-3 border-black -rotate-12 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-lg md:text-xl">📚</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [3, -7, 3], x: [-2, 2, -2] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            className="absolute bottom-1/4 -right-5 md:-right-8 w-9 h-9 md:w-11 md:h-11"
          >
            <div className="w-full h-full bg-teacher-cream rounded-lg border-2 md:border-3 border-black rotate-6 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-lg md:text-xl">✏️</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Trust badges below video */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-8 md:mt-12 text-center"
        >
          <p className="text-sm md:text-base text-teacher-inkLight font-medium">
            <span className="text-teacher-chalk font-bold">{t('landing.hero.badge1', 'Save 10+ hours/week')}</span> •
            {t('landing.hero.badge2Prefix', 'Works with ')} <span className="text-teacher-gold font-bold">{t('landing.hero.badge2Highlight', 'any curriculum')}</span> •
            <span className="text-teacher-ink font-bold">{t('landing.hero.badge3', '100% free to start')}</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherHeroSection;
