import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sparkles, Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react';

const HeroSection = () => {
  const navigate = useNavigate();
  const { lang } = useParams();
  const { t } = useTranslation('landing');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const videoRef = useRef(null);

  // Autoplay on first load (muted, as required by browsers)
  useEffect(() => {
    const video = videoRef.current;
    if (video && !hasAutoPlayed) {
      // Small delay to ensure smooth page load
      const timer = setTimeout(() => {
        video.muted = true;
        setIsMuted(true);
        video.play()
          .then(() => {
            setIsPlaying(true);
            setShowPoster(false);
            setHasAutoPlayed(true);
            // Hide controls after autoplay starts
            setTimeout(() => setShowControls(false), 2000);
          })
          .catch((err) => {
            // Autoplay failed (user hasn't interacted with page yet)
            console.log('Autoplay prevented:', err);
            setShowPoster(true);
          });
      }, 800);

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
    <header className="relative pt-28 md:pt-36 pb-16 lg:pb-24 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient mesh background */}
        <div className="absolute inset-0 bg-gradient-to-br from-nanobanana-yellow/10 via-white to-nanobanana-blue/10" />

        {/* Floating orbs */}
        <motion.div
          animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-24 left-[8%] w-20 h-20 bg-nanobanana-yellow/40 rounded-full blur-2xl"
        />
        <motion.div
          animate={{ y: [10, -10, 10], rotate: [0, -5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute top-40 right-[12%] w-28 h-28 bg-nanobanana-blue/30 rounded-full blur-2xl"
        />
        <motion.div
          animate={{ y: [-8, 12, -8], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-32 left-[15%] w-24 h-24 bg-nanobanana-green/30 rounded-full blur-2xl"
        />
        <motion.div
          animate={{ y: [8, -12, 8] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          className="absolute bottom-48 right-[20%] w-16 h-16 bg-nanobanana-yellow/30 rounded-full blur-2xl"
        />

        {/* Decorative shapes */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-32 right-[5%] w-8 h-8 border-4 border-nanobanana-yellow rounded-lg opacity-40"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-40 left-[5%] w-6 h-6 bg-nanobanana-blue rounded-full opacity-30"
        />
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10 w-full">
        {/* Text content - centered */}
        <div className="text-center mb-10 md:mb-14">
          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-comic mb-5 leading-[1.1]"
          >
            <span className="text-gray-900">{t('hero.title1')} </span>
            <span className="relative inline-block">
              <span className="text-nanobanana-blue">{t('hero.title2')}</span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="absolute -bottom-1 left-0 w-full h-3 bg-nanobanana-yellow/50 -z-10 origin-left"
              />
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-6 font-medium max-w-2xl mx-auto"
          >
            {t('hero.subtitle')}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate(`/${lang || 'en'}/onboarding`)}
              className="group inline-flex items-center justify-center gap-3 bg-nanobanana-green text-white text-lg md:text-xl font-bold px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-[2px] active:shadow-none"
            >
              <Sparkles className="w-5 h-5" />
              {t('hero.cta')}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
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
          <div className="absolute -inset-1 sm:-inset-3 md:-inset-4 bg-gradient-to-br from-nanobanana-yellow via-nanobanana-blue to-nanobanana-green rounded-[1.5rem] sm:rounded-[2rem] md:rounded-[2.5rem] opacity-80 blur-sm" />
          <div className="absolute -inset-0.5 sm:-inset-2 md:-inset-3 bg-white rounded-[1.25rem] sm:rounded-[1.75rem] md:rounded-[2.25rem]" />

          {/* Video container with fun frame */}
          <div
            className="relative bg-gray-900 rounded-2xl md:rounded-3xl border-4 md:border-[6px] border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] cursor-pointer group"
            onClick={handlePlayPause}
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            {/* Browser-style header bar */}
            <div className="bg-gray-100 border-b-4 border-black px-4 py-2 md:py-3 flex items-center gap-2">
              <div className="flex gap-2">
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-red-400 border-2 border-black" />
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-nanobanana-yellow border-2 border-black" />
                <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-nanobanana-green border-2 border-black" />
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-white rounded-lg border-2 border-black px-4 py-1 text-sm md:text-base font-mono text-gray-500 truncate">
                  orbitlearn.app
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
                      src="/assets/images/video-poster.jpg"
                      alt="Orbit Learn - Watch how it works"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                playsInline
                muted={isMuted}
                onEnded={handleVideoEnd}
                preload="auto"
                aria-label="Orbit Learn explainer video showing how the AI tutor helps kids learn with personalized flashcards, quizzes, and study guides"
                title="How Orbit Learn Works"
              >
                <source src="https://pub-5f67b6f04e034f6b98ed3cd44ea0b10a.r2.dev/marketing/explainer-video.mp4" type="video/mp4" />
                Your browser does not support the video tag.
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
                        <Pause className="w-8 h-8 md:w-12 md:h-12 text-gray-900 fill-current" />
                      ) : hasEnded ? (
                        <RotateCcw className="w-8 h-8 md:w-12 md:h-12 text-gray-900" />
                      ) : (
                        <Play className="w-8 h-8 md:w-12 md:h-12 text-gray-900 fill-current ml-1" />
                      )}

                      {/* Pulsing ring animation when not playing */}
                      {!isPlaying && (
                        <>
                          <motion.div
                            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 rounded-full border-4 border-nanobanana-yellow"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                            className="absolute inset-0 rounded-full border-4 border-nanobanana-blue"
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
                              {t('hero.watchAgain')}
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                              {t('hero.watchHowItWorks')}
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

          {/* Floating decorative elements around video - hidden on very small screens */}
          <motion.div
            animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -right-1 sm:-right-4 md:-right-8 w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16"
          >
            <div className="w-full h-full bg-nanobanana-yellow rounded-xl border-2 sm:border-3 md:border-4 border-black rotate-12 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-xl sm:text-2xl md:text-3xl">⭐</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [5, -5, 5], rotate: [5, -5, 5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute -bottom-4 -left-1 sm:-left-4 md:-left-6 w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14"
          >
            <div className="w-full h-full bg-nanobanana-green rounded-full border-2 sm:border-3 md:border-4 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] sm:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-lg sm:text-xl md:text-2xl">🚀</span>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [-3, 7, -3], x: [2, -2, 2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="hidden sm:block absolute top-1/4 -left-6 md:-left-10 w-8 h-8 md:w-12 md:h-12"
          >
            <div className="w-full h-full bg-nanobanana-blue rounded-lg border-2 md:border-3 border-black -rotate-12 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="text-lg md:text-xl">📚</span>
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
          <p className="text-sm md:text-base text-gray-500 font-medium">
            {t('hero.timeSaved', 'Parents save')} <span className="text-gray-900 font-bold">{t('hero.timeSavedAmount', '5+ hours/week')}</span> {t('hero.timeSavedOn', 'on homework help')} •
            <span className="text-nanobanana-green font-bold"> {t('hero.safeForKids')}</span> •
            {t('hero.worksWith')} <span className="text-nanobanana-blue font-bold">{t('hero.anyCurriculum')}</span>
          </p>
        </motion.div>
      </div>
    </header>
  );
};

export default HeroSection;
