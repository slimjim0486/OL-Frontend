import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  TeacherLandingNav,
  TeacherHeroSection,
  TeacherFeaturesSection,
  TeacherToolkitSection,
  TeacherPricingSection,
  TeacherAudioUpdatesSection,
  TeacherFAQSection,
  TeacherFinalCTASection,
  TeacherExitIntentPopup,
  TeacherMobileStickyCTA,
} from '../../components/teacher/landing';
import LandingFooter from '../../components/Landing/LandingFooter';

// JSON-LD Structured Data for Teacher Portal SEO
const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Orbit Learn Teacher Portal - AI Lesson Plan Generator",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free to generate and preview. Downloads from $1.99 or unlimited for $14.99/month."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "ratingCount": "856",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "AI-powered teaching assistant that generates lesson plans, quizzes, flashcards, and IEP goals in seconds. Save 10+ hours per week on lesson prep."
};

// Organization Schema for Teacher Portal
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn for Teachers",
  "url": "https://orbitlearn.app/teacher",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "AI-powered teaching assistant platform that helps educators create lesson plans, quizzes, flashcards, and IEP goals in seconds. Save 10+ hours per week on lesson prep.",
  "sameAs": [
    "https://www.facebook.com/orbitlearn",
    "https://www.instagram.com/orbitlearn",
    "https://twitter.com/orbitlearn"
  ],
  "areaServed": [
    { "@type": "Country", "name": "United Arab Emirates" },
    { "@type": "Country", "name": "Saudi Arabia" },
    { "@type": "Country", "name": "Qatar" },
    { "@type": "Country", "name": "Kuwait" },
    { "@type": "Country", "name": "Bahrain" },
    { "@type": "Country", "name": "Oman" },
    { "@type": "Country", "name": "United States" },
    { "@type": "Country", "name": "United Kingdom" }
  ],
  "serviceType": [
    "AI Lesson Plan Generation",
    "Quiz and Assessment Creation",
    "Flashcard Generation",
    "IEP Goal Writing",
    "Substitute Teacher Plan Generation",
    "Audio Class Updates for Parents"
  ],
  "availableLanguage": ["English", "Arabic"],
  "parentOrganization": {
    "@type": "Organization",
    "name": "Jasmine Entertainment FZE",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "AE"
    }
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer support",
    "email": "teachers@orbitlearn.app"
  }
};

// Teacher Reviews Schema from testimonials
const teacherReviewsSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Orbit Learn Teacher Portal",
  "description": "AI-powered lesson plan generator and teaching assistant for K-12 educators",
  "brand": {
    "@type": "Brand",
    "name": "Orbit Learn"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "5",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": [
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Sarah Mitchell"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "This has completely changed how I prepare for class. What used to take me 2-3 hours on Sunday nights now takes 15 minutes. My students love the quizzes and flashcards!",
      "datePublished": "2024-12-01"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Michael Rodriguez"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "The quiz generator is a game-changer for formative assessment. I can create targeted quizzes for every unit in minutes. The auto-generated answer keys save me hours every week.",
      "datePublished": "2024-11-20"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Jennifer Lee"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "I was skeptical about AI tools, but Ollie feels like having a teaching assistant. The lessons are actually good—aligned to standards and engaging. My prep time dropped by 70%.",
      "datePublished": "2024-11-15"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "David Kim"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "My students are more engaged than ever with the infographics and visual materials. I used to spend hours making them in Canva. Now Ollie does it in 30 seconds.",
      "datePublished": "2024-11-08"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Amanda Torres"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "As a first-year teacher, this has been a lifesaver. I can create professional-quality materials that veteran teachers are impressed by. It's leveled the playing field.",
      "datePublished": "2024-10-25"
    }
  ]
};

// HowTo Schema for teacher getting started
const teacherHowToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Create AI-Powered Lesson Plans with Orbit Learn",
  "description": "A simple guide to generating lesson plans, quizzes, and flashcards in seconds using Orbit Learn's AI teaching assistant.",
  "totalTime": "PT2M",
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
      "name": "Curriculum content (PDF, text, or topic description)"
    }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Sign Up for Free",
      "text": "Create your free teacher account at orbitlearn.app/teacher with your email address. No credit card required. Generate and preview unlimited lessons, quizzes, and flashcards.",
      "url": "https://orbitlearn.app/teacher/signup"
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Upload Your Content",
      "text": "Click 'Create Content' from your dashboard. Upload a PDF, paste text, or simply describe your lesson topic. The AI works with any subject area and grade level from K-12.",
      "url": "https://orbitlearn.app/teacher/create"
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Generate and Customize",
      "text": "In under 60 seconds, the AI generates a complete lesson plan, quiz, or flashcard set. Review the content, make any edits in our built-in editor, and export to PDF, Google Slides, or PowerPoint. Your content is saved to your library for future use.",
      "url": "https://orbitlearn.app/teacher/content"
    }
  ]
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much does Orbit Learn for Teachers cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn is free to generate and preview unlimited lessons. Downloads are paid: $1.99 for a lesson PDF or $2.99 for the full bundle. Unlimited downloads are available for $14.99/month or $99/year."
      }
    },
    {
      "@type": "Question",
      "name": "What is included in the full bundle?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The bundle includes the lesson PDF, quiz + answer key, flashcards, infographic, Google Slides export, and PowerPoint export."
      }
    },
    {
      "@type": "Question",
      "name": "Do I need a subscription to create lessons?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No. You can generate and preview unlimited lessons, quizzes, and flashcards for free. You only pay when you download."
      }
    },
    {
      "@type": "Question",
      "name": "When should I choose Unlimited downloads?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "If you download five or more lessons in a month, Unlimited downloads is the better value. Five bundles cost $14.95, which is essentially the same as $14.99/month."
      }
    },
    {
      "@type": "Question",
      "name": "Can I cancel Unlimited anytime?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Cancel anytime from the billing portal and keep access until the end of your billing period."
      }
    }
  ]
};

const TeacherLandingPage = () => {
  const { isAuthenticated, isReady } = useTeacherAuth();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // Redirect authenticated teachers to dashboard
  useEffect(() => {
    if (isReady && isAuthenticated) {
      navigate(buildPath('/teacher/dashboard'), { replace: true });
    }
  }, [isAuthenticated, isReady, navigate, buildPath]);

  // Show loading state while checking auth
  if (!isReady) {
    return (
      <div className="min-h-screen bg-teacher-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-teacher-chalk border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-teacher-inkLight font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render landing page for authenticated users (they'll be redirected)
  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-teacher-cream overflow-x-hidden">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>AI Lesson Plan Generator | Create Lessons in 47 Seconds | Orbit Learn</title>
        <meta name="description" content="Create lesson plans, quizzes, flashcards, and IEP goals in seconds with AI. Generate and preview for free, then download from $1.99 or go Unlimited." />
        <meta name="keywords" content="AI lesson plan generator, teacher tools, lesson planning software, quiz generator, flashcard maker, IEP goal writer, substitute teacher plans, AI teaching assistant, classroom technology, educational AI" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/teacher" />
        <meta property="og:title" content="AI Lesson Plan Generator for Teachers | Orbit Learn" />
        <meta property="og:description" content="Create lesson plans, quizzes, and IEP goals in seconds with AI. Save 10+ hours per week. Free plan available." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/teacher" />
        <meta name="twitter:title" content="AI Lesson Plan Generator for Teachers | Orbit Learn" />
        <meta name="twitter:description" content="Create lesson plans, quizzes, and IEP goals in seconds with AI. Save 10+ hours per week. Free plan available." />
        <meta name="twitter:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />

        {/* Additional SEO */}
        <link rel="canonical" href="https://orbitlearn.app/teacher" />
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
          {JSON.stringify(teacherReviewsSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(teacherHowToSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(videoSchema)}
        </script>
      </Helmet>

      {/* Navigation */}
      <TeacherLandingNav />

      {/* Hero Section - simplified */}
      <TeacherHeroSection />

      {/* Features Section - now includes interactive demo */}
      <TeacherFeaturesSection />

      {/* Teacher Toolkit - Audio Updates, Sub Plans, IEP Goals */}
      <TeacherToolkitSection />

      {/* Audio Updates Feature Section */}
      <TeacherAudioUpdatesSection />

      {/* Pricing Section */}
      <TeacherPricingSection />

      {/* FAQ Section - trimmed to 3 questions */}
      <TeacherFAQSection />

      {/* Final CTA Section */}
      <TeacherFinalCTASection />

      {/* Footer */}
      <LandingFooter />

      {/* Exit Intent Popup - Teacher Toolkit Lead Capture */}
      <TeacherExitIntentPopup />

      {/* Sticky Mobile CTA - Appears after 25% scroll on mobile */}
      <TeacherMobileStickyCTA />
    </div>
  );
};

export default TeacherLandingPage;
