import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Sparkles, Clock, Globe, Zap } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import Ollie from '../../Avatar/Ollie';

const TeacherHeroSection = () => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();

  // Chat mockup state
  const [visibleMessages, setVisibleMessages] = useState([]);
  const [typingText, setTypingText] = useState('');
  const [isOllieTyping, setIsOllieTyping] = useState(false);
  const [showPreviewCards, setShowPreviewCards] = useState(false);
  const [chatCycle, setChatCycle] = useState(0);
  const chatRef = useRef(null);

  const chatMessages = [
    {
      sender: 'ollie',
      text: t('landing.hero.chat.ollie1', "Good morning, Ms. Chen! I see you're teaching fractions this week. Want me to plan the whole week?"),
    },
    {
      sender: 'teacher',
      text: t('landing.hero.chat.teacher1', 'Yes, but make the worksheets easier for Group B'),
    },
    {
      sender: 'ollie',
      text: t('landing.hero.chat.ollie2', 'Done! I created 5 days of materials with Group B scaffolding. Your Monday warm-up is ready to preview.'),
    },
  ];

  const previewCards = [
    { label: t('landing.hero.chat.card1', 'Lesson'), color: '#3B82F6' },
    { label: t('landing.hero.chat.card2', 'Quiz'), color: '#7BAE7F' },
    { label: t('landing.hero.chat.card3', 'Worksheet'), color: '#D4A853' },
    { label: t('landing.hero.chat.card4', 'Exit Ticket'), color: '#9333EA' },
  ];

  // Auto-playing chat simulation
  useEffect(() => {
    let cancelled = false;

    const runChat = async () => {
      // Reset state
      setVisibleMessages([]);
      setTypingText('');
      setIsOllieTyping(false);
      setShowPreviewCards(false);

      await delay(1000);

      for (let i = 0; i < chatMessages.length; i++) {
        if (cancelled) return;
        const msg = chatMessages[i];

        if (msg.sender === 'ollie') {
          setIsOllieTyping(true);
          await delay(1200);
          if (cancelled) return;
          setIsOllieTyping(false);
          setVisibleMessages((prev) => [...prev, msg]);
        } else {
          // Type teacher message character by character
          setTypingText('');
          for (let c = 0; c <= msg.text.length; c++) {
            if (cancelled) return;
            setTypingText(msg.text.slice(0, c));
            await delay(35);
          }
          await delay(400);
          if (cancelled) return;
          setTypingText('');
          setVisibleMessages((prev) => [...prev, msg]);
        }

        await delay(1500);
      }

      // Show preview cards after final message
      if (!cancelled) {
        await delay(800);
        setShowPreviewCards(true);
      }

      // Restart after pause
      await delay(6000);
      if (!cancelled) {
        setChatCycle((c) => c + 1);
      }
    };

    runChat();

    return () => {
      cancelled = true;
    };
  }, [chatCycle]);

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

        {/* Decorative shapes */}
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
          <div className="text-center lg:text-left rtl:lg:text-right">
            {/* Badge pill */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-4 py-2 rounded-full font-bold text-sm border border-teacher-gold/25 mb-6"
            >
              <Sparkles className="w-4 h-4" />
              {t('landing.hero.badge', 'Meet Ollie -- Your AI Co-Teacher')}
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-black font-display leading-[1.1] mb-5"
            >
              <span className="text-teacher-ink">{t('landing.hero.headline', 'Your AI Teaching Assistant That ')} </span>
              <span className="relative inline-block">
                <span className="text-teacher-chalk">{t('landing.hero.headlineHighlight', 'Actually Knows You')}</span>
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

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base md:text-lg lg:text-xl text-teacher-inkLight mb-8 max-w-xl mx-auto lg:mx-0"
            >
              {t('landing.hero.subheadline', 'Ollie remembers your students, learns your style, remembers your favorite formats, and plans your entire week -- so you can focus on what made you become a teacher.')}
            </motion.p>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center lg:items-start gap-4 mb-8"
            >
              <Link
                to={buildPath('/teacher/signup')}
                className="group inline-flex items-center justify-center gap-2 bg-teacher-chalk text-white text-base md:text-lg font-bold px-8 py-4 rounded-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                <Sparkles className="w-5 h-5" />
                {t('landing.hero.ctaButton', "Meet Ollie -- It's Free")}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-sm"
            >
              <span className="flex items-center gap-1.5 text-teacher-inkLight">
                <Clock className="w-4 h-4 text-teacher-chalk" />
                <span className="font-bold text-teacher-ink">{t('landing.hero.badge1', 'Save 10+ hours/week')}</span>
              </span>
              <span className="flex items-center gap-1.5 text-teacher-inkLight">
                <Globe className="w-4 h-4 text-teacher-gold" />
                <span className="font-bold text-teacher-ink">{t('landing.hero.badge2', 'Works with any curriculum')}</span>
              </span>
              <span className="flex items-center gap-1.5 text-teacher-inkLight">
                <Zap className="w-4 h-4 text-teacher-sage" />
                <span className="font-bold text-teacher-ink">{t('landing.hero.badge3', 'Free to start')}</span>
              </span>
            </motion.div>
          </div>

          {/* Right - Chat mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative"
          >
            {/* Decorative frame */}
            <div className="absolute -inset-3 md:-inset-4 bg-gradient-to-br from-teacher-gold via-teacher-chalk to-teacher-terracotta rounded-[2rem] md:rounded-[2.5rem] opacity-80 blur-sm" />
            <div className="absolute -inset-2 md:-inset-3 bg-teacher-cream rounded-[1.75rem] md:rounded-[2.25rem]" />

            {/* Browser chrome frame */}
            <div className="relative bg-white rounded-2xl md:rounded-3xl border-4 md:border-[6px] border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              {/* Browser bar */}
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

              {/* Chat area */}
              <div ref={chatRef} className="p-4 md:p-6 min-h-[320px] md:min-h-[380px] flex flex-col justify-end space-y-3">
                {/* Rendered messages */}
                {visibleMessages.map((msg, i) => (
                  <motion.div
                    key={`${chatCycle}-${i}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex items-end gap-2 ${msg.sender === 'teacher' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'ollie' && (
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-black bg-teacher-gold flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <Ollie size="small" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm md:text-base font-medium ${
                        msg.sender === 'ollie'
                          ? 'bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-teacher-ink rounded-bl-md'
                          : 'bg-teacher-chalk text-white rounded-br-md'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {/* Teacher typing indicator */}
                {typingText && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-end gap-2 justify-end"
                  >
                    <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-br-md bg-teacher-chalk text-white text-sm md:text-base font-medium">
                      {typingText}
                      <span className="inline-block w-0.5 h-4 bg-white/70 ml-0.5 animate-pulse" />
                    </div>
                  </motion.div>
                )}

                {/* Ollie typing dots */}
                {isOllieTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-end gap-2"
                  >
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-black bg-teacher-gold flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <Ollie size="small" isTyping={true} />
                    </div>
                    <div className="bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] px-4 py-3 rounded-2xl rounded-bl-md flex gap-1.5">
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                        className="w-2 h-2 rounded-full bg-teacher-chalk"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 rounded-full bg-teacher-chalk"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 rounded-full bg-teacher-chalk"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Preview cards */}
                {showPreviewCards && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex gap-2 pt-2 overflow-x-auto pb-1"
                  >
                    {previewCards.map((card, i) => (
                      <motion.div
                        key={card.label}
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: i * 0.1, type: 'spring', damping: 15 }}
                        className="flex-shrink-0 px-3 py-2 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-white text-xs md:text-sm font-bold"
                        style={{ backgroundColor: card.color }}
                      >
                        {card.label}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Floating decorative elements */}
            <motion.div
              animate={{ y: [-5, 5, -5], rotate: [-5, 5, -5] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-6 -right-4 md:-right-8 w-12 h-12 md:w-16 md:h-16"
            >
              <div className="w-full h-full bg-teacher-gold rounded-xl border-3 md:border-4 border-black rotate-12 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-2xl md:text-3xl">&#11088;</span>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [5, -5, 5], rotate: [5, -5, 5] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute -bottom-4 -left-4 md:-left-6 w-10 h-10 md:w-14 md:h-14"
            >
              <div className="w-full h-full bg-teacher-chalk rounded-full border-3 md:border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <span className="text-xl md:text-2xl">&#127822;</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default TeacherHeroSection;
