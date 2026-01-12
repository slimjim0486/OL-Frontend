import React, { useLayoutEffect, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../components/LanguageSwitcher';

import {
  HeroSection,
  MeetOllieSection,
  LearningToolsSection,
  ParentDashboardSection,
  TestimonialsSection,
  PricingSection,
  FinalCTASection,
  LandingFooter,
  ExitIntentPopup,
} from '../components/Landing';

// JSON-LD Structured Data for SEO
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn",
  "url": "https://orbitlearn.app",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "AI-powered personalized tutoring platform for kids ages 4-12. Meet Ollie, your child's friendly AI tutor that adapts lessons to their unique learning style.",
  "sameAs": [
    "https://www.facebook.com/orbitlearn",
    "https://www.instagram.com/orbitlearn",
    "https://twitter.com/orbitlearn"
  ],
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "AE"
  },
  "areaServed": ["AE", "SA", "QA", "KW", "BH", "OM"],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer support",
    "email": "support@orbitlearn.app"
  }
};

const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Orbit Learn - AI Tutor for Kids",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free tier with 10 lessons per month. Premium plans from $7.99/month."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "ratingCount": "1250",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "Personalized AI tutoring that adapts to your child's learning style. Interactive lessons, flashcards, quizzes, and progress tracking for ages 4-12."
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What ages is Orbit Learn designed for?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn is designed for children ages 4-12, with content and difficulty automatically adapting to each child's grade level and learning pace."
      }
    },
    {
      "@type": "Question",
      "name": "How does the AI tutor personalize learning?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Ollie, our AI tutor, analyzes your child's responses and learning patterns to adapt lesson difficulty, provide targeted practice, and identify areas needing extra attention."
      }
    },
    {
      "@type": "Question",
      "name": "Is Orbit Learn safe for children?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Orbit Learn is COPPA compliant with robust content filtering, parent controls, and no third-party advertising. Parents can monitor all activity through their dashboard."
      }
    }
  ]
};

const HomePage = () => {
  const [scrolled, setScrolled] = useState(false);
  const { t } = useTranslation(['landing', 'common']);
  const { lang } = useParams();

  // Ensure page starts at top when navigating here
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  // Track scroll for header visibility/style changes
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Orbit Learn | AI Tutor for Kids Ages 4-12 | Personalized Learning</title>
        <meta name="description" content="Meet Ollie, your child's friendly AI tutor! Orbit Learn provides personalized lessons, interactive flashcards, and quizzes that adapt to your child's unique learning style. COPPA compliant and parent-approved." />
        <meta name="keywords" content="AI tutor for kids, personalized learning, children's education, homework help, online tutoring, educational app, learning platform, kids education, AI learning, adaptive learning" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/" />
        <meta property="og:title" content="Orbit Learn | AI Tutor for Kids Ages 4-12" />
        <meta property="og:description" content="Meet Ollie, your child's friendly AI tutor! Personalized lessons that adapt to your child's unique learning style." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/" />
        <meta name="twitter:title" content="Orbit Learn | AI Tutor for Kids Ages 4-12" />
        <meta name="twitter:description" content="Meet Ollie, your child's friendly AI tutor! Personalized lessons that adapt to your child's unique learning style." />
        <meta name="twitter:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />

        {/* Additional SEO */}
        <link rel="canonical" href="https://orbitlearn.app/" />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="Orbit Learn" />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(organizationSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(softwareAppSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
      </Helmet>

      {/* Floating Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="fixed top-4 md:top-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl"
      >
        <div
          className={`
            flex justify-between items-center px-4 md:px-6 py-3 md:py-4
            rounded-2xl md:rounded-[1.25rem]
            transition-all duration-300 ease-out
            border-2 border-black/10
            ${scrolled
              ? 'bg-white/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.15)]'
              : 'bg-white/90 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.08)]'
            }
          `}
        >
          {/* Logo */}
          <Link to={`/${lang || 'en'}`} className="flex items-center">
            <picture>
              <source srcSet="/assets/images/optimized/logo-160.webp" type="image/webp" />
              <img
                src="/assets/images/optimized/logo-160.png"
                alt="Orbit Learn"
                className="h-16 md:h-20 w-auto"
                width="160"
                height="160"
                loading="eager"
                fetchpriority="high"
              />
            </picture>
          </Link>

          {/* Right side - Minimal CTAs */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Language Switcher */}
            <LanguageSwitcher variant="icon" className="hidden sm:flex" />

            <Link
              to={`/${lang || 'en'}/teacher`}
              className="hidden sm:inline-flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 font-bold text-gray-500 hover:text-[#2D5A4A] transition-colors rounded-xl hover:bg-[#2D5A4A]/5 text-sm"
            >
              {t('common:nav.teachers', 'For Teachers')}
            </Link>
            <Link
              to={`/${lang || 'en'}/login`}
              reloadDocument
              className="inline-flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 font-bold text-gray-700 hover:text-nanobanana-blue transition-colors rounded-xl hover:bg-black/5 text-sm md:text-base"
            >
              {t('common:nav.login', 'Sign In')}
            </Link>
            <Link
              to={`/${lang || 'en'}/onboarding`}
              reloadDocument
              className="inline-flex items-center justify-center bg-nanobanana-blue text-white px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl font-bold text-sm md:text-base border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-[1px] active:shadow-none"
            >
              {t('hero.cta', 'Get Started')}
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Main Content - Simplified flow */}
      <main>
        {/* 1. Hero Section - simplified */}
        <HeroSection />

        {/* 2. Meet Ollie - Interactive AI demo (engaging, keep it) */}
        <MeetOllieSection />

        {/* 3. Learning Tools - compact grid */}
        <LearningToolsSection />

        {/* 4. Parent Features - merged with safety */}
        <ParentDashboardSection />

        {/* 5. Testimonials - social proof */}
        <TestimonialsSection />

        {/* 6. Pricing - simplified */}
        <PricingSection />

        {/* 7. Final CTA */}
        <FinalCTASection />
      </main>

      {/* Footer */}
      <LandingFooter />

      {/* Exit Intent Popup */}
      <ExitIntentPopup />
    </div>
  );
};

export default HomePage;
