import React, { useLayoutEffect, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Menu, X, GraduationCap, DollarSign } from 'lucide-react';
import LanguageSwitcher from '../components/LanguageSwitcher';

import {
  HeroSection,
  ProblemSection,
  ProductShowcaseSection,
  // MeetOllieSection, // Commented out - replaced by ProductShowcaseSection
  CurriculumSection,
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
  "description": "AI-powered personalized tutoring platform for K-8 students. Meet Ollie, your child's friendly AI tutor that adapts lessons to their unique learning style.",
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
  "description": "Personalized AI tutoring that adapts to your child's learning style. Interactive lessons, flashcards, quizzes, and progress tracking for K-8 students."
};

// Individual Reviews Schema for GEO (AI citations)
const reviewsSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Orbit Learn",
  "description": "AI-powered personalized tutoring platform for K-8 students",
  "brand": {
    "@type": "Brand",
    "name": "Orbit Learn"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "10",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": [
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Sarah M."
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "My daughter used to dread homework time. Now she can't wait to chat with Ollie! Her math grades have improved so much.",
      "datePublished": "2024-11-15"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Michael T."
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "Finally, an educational app that's actually safe for kids. I love being able to see exactly what my son is learning.",
      "datePublished": "2024-11-10"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Jennifer L."
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "The flashcard feature is amazing! It saves me so much time and my kids actually enjoy studying with them.",
      "datePublished": "2024-10-28"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "David R."
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "Ollie explains things in a way that just clicks with my son. He went from struggling to confident in reading!",
      "datePublished": "2024-10-20"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Amanda K."
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "Worth every penny. The progress reports help me understand exactly where my daughter needs extra support.",
      "datePublished": "2024-10-05"
    }
  ]
};

// HowTo Schema for getting started process
const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Get Started with Orbit Learn AI Tutoring",
  "description": "A simple 3-step guide to set up personalized AI-powered tutoring for your child with Orbit Learn.",
  "totalTime": "PT5M",
  "estimatedCost": {
    "@type": "MonetaryAmount",
    "currency": "USD",
    "value": "0"
  },
  "tool": [
    {
      "@type": "HowToTool",
      "name": "Web browser (Chrome, Safari, Firefox, or Edge)"
    },
    {
      "@type": "HowToTool",
      "name": "Educational content to upload (worksheet, textbook page, or PDF)"
    }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Upload Any Lesson",
      "text": "Snap a photo of a worksheet, upload a PDF, or paste text from any educational material. Orbit Learn accepts textbook pages, homework assignments, curriculum documents, or any learning content you want your child to master.",
      "image": "https://orbitlearn.app/assets/images/landing/how-it-works-upload.png",
      "url": "https://orbitlearn.app/#how-it-works"
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "AI Magic Happens",
      "text": "Our AI instantly analyzes the uploaded content, identifies key concepts, and structures it for optimal learning. Within seconds, Ollie creates personalized flashcards, interactive quizzes, and a comprehensive study guide tailored to your child's grade level.",
      "image": "https://orbitlearn.app/assets/images/landing/how-it-works-ai-magic.png",
      "url": "https://orbitlearn.app/#how-it-works"
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Learn with Ollie",
      "text": "Your child can now chat with Ollie about the lesson, ask questions, practice with flashcards, and take quizzes. Ollie adapts explanations to your child's learning style and provides encouraging feedback. Parents can track all progress from the dashboard.",
      "image": "https://orbitlearn.app/assets/images/landing/how-it-works-learn.png",
      "url": "https://orbitlearn.app/#how-it-works"
    }
  ]
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn is an AI-powered educational platform designed for K-8 students (pre-K through 8th grade). It features Ollie, a friendly AI tutor that creates personalized lessons, interactive flashcards, and adaptive quizzes based on your child's unique learning style and pace. Parents can upload any learning material (worksheets, textbook pages, or curriculum documents), and Ollie transforms them into engaging, age-appropriate content. The platform includes a parent dashboard for tracking progress, setting learning goals, and ensuring a safe learning environment. Orbit Learn is COPPA compliant and serves families across the UAE, Saudi Arabia, Qatar, Kuwait, and beyond."
      }
    },
    {
      "@type": "Question",
      "name": "What ages is Orbit Learn designed for?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn is designed for K-8 students, covering pre-K through 8th grade. The platform automatically adapts content difficulty, vocabulary, and visual presentation based on each child's age and grade level. Younger learners (pre-K through 2nd grade) receive more visual content with larger text and simpler explanations, while older students (3rd through 8th grade) get more detailed content with advanced concepts. Parents can add multiple children to one account, and each child gets their own personalized learning profile with age-appropriate content."
      }
    },
    {
      "@type": "Question",
      "name": "How does AI-powered learning work for kids?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI-powered learning uses artificial intelligence to personalize education for each child. Orbit Learn's AI tutor, Ollie, analyzes your child's responses, learning patterns, and progress to adapt lessons in real-time. When a child struggles with a concept, Ollie provides additional explanations and practice. When they excel, Ollie introduces more challenging material. The AI generates custom flashcards, quizzes, and study guides from any content you upload. Unlike traditional one-size-fits-all curriculum, AI learning ensures your child always works at the optimal difficulty level for maximum engagement and retention."
      }
    },
    {
      "@type": "Question",
      "name": "Is AI safe for children's education?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, when designed with proper safeguards like Orbit Learn. Our platform is fully COPPA (Children's Online Privacy Protection Act) compliant and follows GDPR and UAE PDPL data protection standards. All AI-generated content passes through multiple safety filters to ensure age-appropriateness. We never show third-party ads, never sell user data, and give parents complete control through the parent dashboard. Parents can review all AI interactions, set usage limits, and monitor their child's activity. Orbit Learn's AI is specifically trained for educational content only, with no access to inappropriate topics."
      }
    },
    {
      "@type": "Question",
      "name": "What subjects does Orbit Learn cover?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn supports all K-8 subjects including Math, Science, English Language Arts, Social Studies, and Reading Comprehension. The platform is curriculum-agnostic, meaning it works with any educational content you upload—whether it's Common Core aligned materials, UK National Curriculum, UAE MOE standards, or homeschool curriculum. Simply upload a worksheet, textbook page, or lesson plan, and Ollie transforms it into personalized lessons, flashcards, and quizzes. The AI adapts the content to your child's grade level and learning style automatically."
      }
    },
    {
      "@type": "Question",
      "name": "How much does Orbit Learn cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn offers a free tier and two paid plans. The FREE plan includes 10 lessons per month for 1 child—perfect for trying the platform. The FAMILY plan costs $7.99/month (or $57.99/year, saving 40%) and includes unlimited lessons for up to 2 children. The FAMILY PLUS plan costs $14.99/month (or $107.99/year) and supports up to 4 children with unlimited lessons. All paid plans include a 7-day free trial. There are no long-term contracts, and you can cancel anytime. We accept all major credit cards and regional payment methods."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a free version of Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn offers a completely free tier that never expires. The FREE plan includes 10 AI-generated lessons per month for 1 child, access to all subjects, flashcard and quiz generation, and the full parent dashboard for progress tracking. It's perfect for families who want to try AI-powered tutoring before committing to a paid plan. No credit card is required to sign up for the free tier. When you're ready for unlimited lessons or need to add more children, you can upgrade to a paid plan with a 7-day free trial."
      }
    },
    {
      "@type": "Question",
      "name": "How is Orbit Learn different from Khan Academy or ABCmouse?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn differs in three key ways: personalization, content flexibility, and AI interaction. Unlike Khan Academy's pre-made video library or ABCmouse's fixed curriculum, Orbit Learn creates custom lessons from YOUR content—upload any worksheet, textbook, or curriculum document and get personalized AI-generated lessons. Second, Ollie is an interactive AI tutor your child can ask questions to, not just a video player. Third, our AI adapts in real-time to your child's responses, adjusting difficulty and explanations instantly. Orbit Learn complements these platforms by transforming your existing curriculum into engaging, adaptive content."
      }
    },
    {
      "@type": "Question",
      "name": "Does Orbit Learn support Arabic language?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn fully supports Arabic language content. The platform interface is available in both English and Arabic, and Ollie can process and generate lessons from Arabic-language educational materials. This makes Orbit Learn ideal for families in the UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, and Oman who use Arabic curriculum. You can upload Arabic worksheets, textbooks, or MOE-aligned content, and Ollie will create Arabic flashcards, quizzes, and explanations. Bilingual families can also use both languages within the same account for different children or subjects."
      }
    },
    {
      "@type": "Question",
      "name": "Can I track my child's learning progress?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn includes a comprehensive parent dashboard for tracking your child's progress. You can see completed lessons, quiz scores, time spent learning, and mastery levels by subject. The dashboard highlights areas where your child excels and identifies concepts that need more practice. You'll receive weekly progress summaries via email, and you can set learning goals and track completion. For families with multiple children, each child has their own progress profile. The dashboard also shows AI-generated insights about your child's learning patterns and personalized recommendations for improvement."
      }
    },
    {
      "@type": "Question",
      "name": "Does Orbit Learn work offline?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn requires an internet connection for AI-powered features like lesson generation, quiz creation, and interacting with Ollie. However, previously generated flashcards and study materials can be downloaded as PDFs for offline review. We recommend having a stable internet connection for the best experience, as the AI personalization happens in real-time. The platform works on any modern web browser (Chrome, Safari, Firefox, Edge) on desktop, tablet, or mobile devices. A dedicated mobile app for iOS and Android is coming soon with improved offline capabilities."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get started with Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Getting started with Orbit Learn takes less than 5 minutes. First, create a free parent account with your email. Next, add your child's profile with their name, age, and grade level—this helps Ollie personalize content appropriately. Then upload any learning material (photo of a worksheet, PDF, or typed text), and Ollie will generate your first personalized lesson, flashcards, and quiz within seconds. No credit card is required for the free tier. You can explore all features with your 10 free monthly lessons before deciding to upgrade. Start your child's personalized AI learning journey at orbitlearn.app."
      }
    }
  ]
};

// VideoObject Schema for explainer video
const videoSchema = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "How Orbit Learn Works - AI Tutoring for Kids",
  "description": "See how Orbit Learn's AI tutor Ollie transforms any lesson into personalized flashcards, quizzes, and study guides in under 60 seconds. Safe, COPPA-compliant AI education for K-8 students.",
  "thumbnailUrl": "https://orbitlearn.app/assets/images/video-poster.jpg",
  "uploadDate": "2025-01-16",
  "duration": "PT39S",
  "contentUrl": "https://pub-5f67b6f04e034f6b98ed3cd44ea0b10a.r2.dev/marketing/explainer-video.mp4",
  "embedUrl": "https://orbitlearn.app/",
  "publisher": {
    "@type": "Organization",
    "name": "Orbit Learn",
    "logo": {
      "@type": "ImageObject",
      "url": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png"
    }
  },
  "inLanguage": "en",
  "isFamilyFriendly": true
};

// LocalBusiness Schema for UAE presence
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Orbit Learn",
  "description": "AI-powered educational platform for K-8 students, headquartered in Sharjah, UAE. Serving families across the Gulf region with personalized AI tutoring.",
  "url": "https://orbitlearn.app",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "image": "https://orbitlearn.app/assets/images/og-image-home.png",
  "telephone": "+971507493651",
  "email": "support@orbitlearn.app",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Publishing City",
    "addressLocality": "Sharjah",
    "addressRegion": "Sharjah",
    "postalCode": "",
    "addressCountry": "AE"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "25.2866",
    "longitude": "55.4387"
  },
  "areaServed": [
    { "@type": "Country", "name": "United Arab Emirates" },
    { "@type": "Country", "name": "Saudi Arabia" },
    { "@type": "Country", "name": "Qatar" },
    { "@type": "Country", "name": "Kuwait" },
    { "@type": "Country", "name": "Bahrain" },
    { "@type": "Country", "name": "Oman" }
  ],
  "priceRange": "Free - $14.99/month",
  "openingHours": "Mo-Su 00:00-24:00",
  "sameAs": [
    "https://www.facebook.com/orbitlearn",
    "https://www.instagram.com/orbitlearn",
    "https://twitter.com/orbitlearn"
  ]
};

// Breadcrumb Schema for homepage
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://orbitlearn.app"
    }
  ]
};

const HomePage = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  // Scroll to section helper for mobile menu
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Orbit Learn | AI Tutor for K-8 Students | Personalized Learning</title>
        <meta name="description" content="Meet Ollie, your child's friendly AI tutor! Orbit Learn provides personalized lessons, interactive flashcards, and quizzes that adapt to your child's unique learning style. COPPA compliant and parent-approved." />
        <meta name="keywords" content="AI tutor for kids, personalized learning, children's education, homework help, online tutoring, educational app, learning platform, kids education, AI learning, adaptive learning" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/" />
        <meta property="og:title" content="Orbit Learn | AI Tutor for K-8 Students" />
        <meta property="og:description" content="Meet Ollie, your child's friendly AI tutor! Personalized lessons that adapt to your child's unique learning style." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/" />
        <meta name="twitter:title" content="Orbit Learn | AI Tutor for K-8 Students" />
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
        <script type="application/ld+json">
          {JSON.stringify(reviewsSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(howToSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(videoSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(localBusinessSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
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

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 md:gap-3">
            {/* Language Switcher */}
            <LanguageSwitcher variant="icon" />

            <button
              onClick={() => scrollToSection('pricing')}
              className="inline-flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 font-bold text-gray-500 hover:text-nanobanana-blue transition-colors rounded-xl hover:bg-nanobanana-blue/5 text-sm"
            >
              {t('common:nav.pricing', 'Pricing')}
            </button>
            <Link
              to={`/${lang || 'en'}/teacher`}
              className="inline-flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 font-bold text-gray-500 hover:text-[#2D5A4A] transition-colors rounded-xl hover:bg-[#2D5A4A]/5 text-sm"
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
              {t('hero.cta', 'Try Free — No Credit Card')}
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:bg-black/5 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 bg-white/95 backdrop-blur-xl rounded-2xl border-2 border-black/10 shadow-[0_8px_32px_rgba(0,0,0,0.15)] p-4"
            >
              <div className="space-y-1">
                <button
                  onClick={() => scrollToSection('pricing')}
                  className="flex items-center gap-3 w-full px-4 py-3 text-base font-semibold text-gray-700 hover:bg-nanobanana-blue/10 rounded-xl transition-colors"
                >
                  <DollarSign className="w-5 h-5 text-nanobanana-blue" />
                  {t('common:nav.pricing', 'Pricing')}
                </button>
                <Link
                  to={`/${lang || 'en'}/teacher`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 w-full px-4 py-3 text-base font-semibold text-gray-700 hover:bg-[#2D5A4A]/10 rounded-xl transition-colors"
                >
                  <GraduationCap className="w-5 h-5 text-[#2D5A4A]" />
                  {t('common:nav.teachers', 'For Teachers')}
                </Link>
              </div>

              <div className="mt-4 pt-4 border-t border-black/10 space-y-2">
                {/* Language Switcher for mobile */}
                <div className="px-4 py-2">
                  <LanguageSwitcher variant="full" />
                </div>
                <Link
                  to={`/${lang || 'en'}/login`}
                  reloadDocument
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block w-full text-center px-4 py-3 text-base font-bold text-gray-700 hover:bg-black/5 rounded-xl transition-colors"
                >
                  {t('common:nav.login', 'Sign In')}
                </Link>
                <Link
                  to={`/${lang || 'en'}/onboarding`}
                  reloadDocument
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-nanobanana-blue text-white text-base font-bold rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                >
                  {t('hero.ctaMobile', 'Try Free')}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Main Content - Simplified flow */}
      <main>
        {/* 1. Hero Section - pain point hook */}
        <HeroSection />

        {/* 2. Problem Section - validate the struggle */}
        <ProblemSection />

        {/* 3. Product Showcase - show actual screenshots */}
        <ProductShowcaseSection />

        {/* OLD: Meet Ollie - the solution (replaced with ProductShowcaseSection) */}
        {/* <MeetOllieSection /> */}

        {/* 4. Curriculum-Specific Tutoring - key differentiator */}
        <CurriculumSection />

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
