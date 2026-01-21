import React from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Sparkles,
  MessageCircle,
  BookOpen,
  Volume2,
  BarChart3,
  Activity,
  Users,
  Shield,
  Quote
} from 'lucide-react';

// Screenshot image paths for optimized loading
const SCREENSHOT_IMAGES = {
  lessonCanvas: {
    webp: {
      small: '/assets/images/optimized/lesson-canvas-600.webp',
      large: '/assets/images/optimized/lesson-canvas-1200.webp',
    },
    png: {
      small: '/assets/images/optimized/lesson-canvas-600.png',
      large: '/assets/images/optimized/lesson-canvas-1200.png',
    },
  },
  parentDashboard: {
    webp: {
      small: '/assets/images/optimized/parent-dashboard-600.webp',
      large: '/assets/images/optimized/parent-dashboard-1200.webp',
    },
    png: {
      small: '/assets/images/optimized/parent-dashboard-600.png',
      large: '/assets/images/optimized/parent-dashboard-1200.png',
    },
  },
};

const childFeatures = [
  { icon: BookOpen, label: 'Interactive lessons that explain, not just present' },
  { icon: MessageCircle, label: 'Chat with AI tutor anytime' },
  { icon: Sparkles, label: 'Flashcards & quizzes built-in' },
  { icon: Volume2, label: 'Read aloud for younger learners' },
];

const parentFeatures = [
  { icon: BarChart3, label: 'Track progress at a glance' },
  { icon: Activity, label: 'See exactly what they\'re learning' },
  { icon: Users, label: 'Manage multiple children easily' },
  { icon: Shield, label: 'Privacy controls always accessible' },
];

const ScreenshotCard = ({
  title,
  subtitle,
  images,
  imageAlt,
  features,
  accentColor,
  delay = 0,
  badge,
  badgeColor
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col h-full"
    >
      {/* Card Container - h-full to stretch to match sibling */}
      <div className="bg-white rounded-[1.5rem] border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden transition-all duration-300 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 h-full flex flex-col">
        {/* Header with badge */}
        <div
          className="px-5 py-4 border-b-4 border-black flex items-center gap-3"
          style={{ backgroundColor: accentColor }}
        >
          <motion.span
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: delay + 0.3, type: "spring", stiffness: 400 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border-2 border-black bg-white font-bold text-sm"
          >
            {badge}
          </motion.span>
          <div>
            <h3 className="text-xl md:text-2xl font-black font-comic text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,0.3)]">
              {title}
            </h3>
          </div>
        </div>

        {/* Screenshot Container - flex-1 to fill available space */}
        <div className="p-4 bg-gradient-to-b from-gray-50 to-white flex-1 flex flex-col">
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
            className="relative rounded-xl overflow-hidden border-2 border-gray-200 shadow-lg flex-1 flex items-center justify-center bg-gray-50"
          >
            <picture>
              <source
                srcSet={`${images.webp.small} 1x, ${images.webp.large} 2x`}
                type="image/webp"
              />
              <img
                src={images.png.small}
                srcSet={`${images.png.small} 1x, ${images.png.large} 2x`}
                alt={imageAlt}
                className="w-full h-full object-contain"
                loading="lazy"
                width="600"
                height="383"
              />
            </picture>
            {/* Subtle gradient overlay for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none" />
          </motion.div>
        </div>

        {/* Subtitle */}
        <div className="px-5 pb-2">
          <p className="text-gray-600 font-medium text-sm md:text-base">
            {subtitle}
          </p>
        </div>

        {/* Features Grid */}
        <div className="p-5 pt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: delay + 0.4 + index * 0.1 }}
                className="flex items-start gap-2.5 group"
              >
                <div
                  className="w-7 h-7 rounded-lg border-2 border-black flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${badgeColor}20` }}
                >
                  <feature.icon className="w-4 h-4" style={{ color: badgeColor }} />
                </div>
                <span className="text-sm font-medium text-gray-700 leading-tight pt-0.5">
                  {feature.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProductShowcaseSection = () => {
  const { t } = useTranslation('landing');
  const { lang } = useParams();

  return (
    <section
      id="product-showcase"
      className="py-16 lg:py-24 relative overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/80 via-white to-green-50/50" />

      {/* Decorative elements */}
      <motion.div
        animate={{
          y: [-10, 10, -10],
          rotate: [0, 5, 0]
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] left-[5%] w-16 h-16 bg-nanobanana-yellow/30 rounded-2xl rotate-12 blur-sm hidden lg:block"
      />
      <motion.div
        animate={{
          y: [10, -10, 10],
          rotate: [0, -5, 0]
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-[20%] right-[8%] w-12 h-12 bg-nanobanana-blue/20 rounded-full blur-sm hidden lg:block"
      />
      <motion.div
        animate={{
          y: [-5, 5, -5],
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute bottom-[30%] left-[8%] w-10 h-10 bg-nanobanana-green/25 rounded-lg -rotate-6 blur-sm hidden lg:block"
      />
      <motion.div
        animate={{
          y: [8, -8, 8]
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[15%] right-[12%] w-14 h-14 bg-pink-200/30 rounded-xl rotate-12 blur-sm hidden lg:block"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 lg:mb-16"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-nanobanana-green/15 text-nanobanana-green px-4 py-2 rounded-full font-bold text-sm mb-4 border-2 border-nanobanana-green/30"
          >
            <Sparkles className="w-4 h-4" />
            {t('productShowcase.badge', 'See It In Action')}
          </motion.span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-comic text-gray-900 leading-tight mb-3">
            {t('productShowcase.title', 'What Learning Looks Like Now')}
          </h2>

          <p className="text-lg md:text-xl text-gray-500 font-medium max-w-2xl mx-auto">
            {t('productShowcase.subtitle', '(From homework battles to "Can I do one more?")')}
          </p>
        </motion.div>

        {/* Screenshots Grid */}
        {/* Mobile: Parent first (anxiety reduction), Desktop: Child first (engagement) */}
        {/* items-stretch ensures both cards are equal height */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8 mb-12 lg:mb-16 items-stretch">
          {/* Parent View - Shows first on mobile */}
          <div className="order-1 lg:order-2 h-full">
            <ScreenshotCard
              title={t('productShowcase.parentCard.title', 'What You See')}
              subtitle={t('productShowcase.parentCard.subtitle', 'Full visibility. Complete control. Zero guesswork.')}
              images={SCREENSHOT_IMAGES.parentDashboard}
              imageAlt="Orbit Learn Parent Dashboard showing children's progress, lessons completed, and learning activity"
              features={parentFeatures}
              accentColor="#4169E1" // nanobanana-blue
              badgeColor="#4169E1"
              badge={
                <>
                  <Shield className="w-4 h-4 text-nanobanana-blue" />
                  <span className="text-nanobanana-blue">{t('productShowcase.parentCard.badge', 'Parent Dashboard')}</span>
                </>
              }
              delay={0.1}
            />
          </div>

          {/* Child View - Shows second on mobile */}
          <div className="order-2 lg:order-1 h-full">
            <ScreenshotCard
              title={t('productShowcase.childCard.title', 'What Maya Sees')}
              subtitle={t('productShowcase.childCard.subtitle', 'A beautiful, focused learning space that kids actually want to use')}
              images={SCREENSHOT_IMAGES.lessonCanvas}
              imageAlt="Orbit Learn lesson interface showing interactive English lesson on adjectives with AI chat assistant"
              features={childFeatures}
              accentColor="#32CD32" // nanobanana-green
              badgeColor="#32CD32"
              badge={
                <>
                  <Sparkles className="w-4 h-4 text-nanobanana-green" />
                  <span className="text-nanobanana-green">{t('productShowcase.childCard.badge', 'Learning View')}</span>
                </>
              }
              delay={0}
            />
          </div>
        </div>

        {/* Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="max-w-3xl mx-auto mb-12"
        >
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl border-3 border-black p-6 md:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            {/* Quote icon */}
            <div className="absolute -top-4 -left-2 w-10 h-10 bg-nanobanana-yellow rounded-full border-3 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Quote className="w-5 h-5 text-black fill-black" />
            </div>

            <blockquote className="text-lg md:text-xl text-gray-700 leading-relaxed mb-4 pl-4">
              {t('productShowcase.testimonial.quote', "I checked the app after bedtime—she'd done 45 minutes of extra practice. On her own. I nearly cried.")}
            </blockquote>

            <div className="flex items-center gap-3 pl-4">
              <div className="w-10 h-10 bg-gradient-to-br from-nanobanana-blue to-nanobanana-green rounded-full border-2 border-black flex items-center justify-center text-white font-bold">
                S
              </div>
              <div>
                <p className="font-bold text-gray-900">{t('productShowcase.testimonial.author', 'Sarah M.')}</p>
                <p className="text-sm text-gray-500">{t('productShowcase.testimonial.location', 'Dubai')}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-center"
        >
          <Link
            to={`/${lang || 'en'}/onboarding`}
            reloadDocument
            className="inline-flex items-center gap-3 px-8 py-4 bg-nanobanana-blue text-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all font-bold text-lg md:text-xl"
          >
            <span className="font-comic">
              {t('productShowcase.cta', 'Try Free — See For Yourself')}
            </span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              →
            </motion.span>
          </Link>

          <p className="mt-4 text-sm text-gray-500 font-medium">
            {t('productShowcase.ctaSubtext', 'No credit card required • Set up in under 2 minutes')}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ProductShowcaseSection;
