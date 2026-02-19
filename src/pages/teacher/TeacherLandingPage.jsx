import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  TeacherLandingNav,
  TeacherHeroSection,
  TeacherSocialProofBar,
  TeacherProblemSection,
  TeacherMeetOllieSection,
  TeacherWeeklyPrepSection,
  TeacherFeaturesSection,
  TeacherHowItWorksSection,
  TeacherCurriculumSection,
  TeacherTestimonialsSection,
  TeacherPricingSection,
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
  "name": "Orbit Learn — AI Teaching Assistant",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "All AI features free. Includes 3 free exports monthly, or unlimited for $9.99/month."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "ratingCount": "856",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "Meet Ollie — the AI teaching assistant that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week. 13+ content types, 6 curricula, auto-differentiation. Free to start."
};

// Organization Schema for Teacher Portal
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn for Teachers",
  "url": "https://orbitlearn.app/teacher",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "AI teaching assistant platform featuring Ollie — an AI co-teacher that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week with differentiated materials.",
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
    "AI Teaching Assistant",
    "Weekly Lesson Planning",
    "AI Lesson Plan Generation",
    "Quiz and Assessment Creation",
    "Flashcard Generation",
    "IEP Goal Writing",
    "Substitute Teacher Plan Generation",
    "Auto-Differentiation",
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
  "name": "Orbit Learn AI Teaching Assistant",
  "description": "AI teaching assistant that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week with differentiated materials.",
  "brand": {
    "@type": "Brand",
    "name": "Orbit Learn"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "reviewCount": "3",
    "bestRating": "5",
    "worstRating": "1"
  },
  "review": [
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "Priya Sharma"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "Ollie remembers that my ELL group needs extra scaffolding and my advanced kids need challenge extensions. I said 'Plan My Week' on Sunday night and had everything ready in 3 minutes. This isn't just AI -- it's a colleague.",
      "datePublished": "2025-12-01"
    },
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
      "reviewBody": "I was skeptical that AI could actually differentiate well. But Ollie learned after just two weeks that I prefer visual warm-ups and formal worksheets. The auto-differentiation for my three reading groups saves me 2 hours every single day.",
      "datePublished": "2025-11-20"
    },
    {
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": "James Wright"
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "reviewBody": "What sets Ollie apart is that it gets better over time. Week 1 was good. By week 4, the materials felt like I wrote them myself. It learned my tone, my style, even the way I like exit tickets formatted. Nothing else does this.",
      "datePublished": "2025-11-15"
    }
  ]
};

// HowTo Schema for teacher getting started
const teacherHowToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Set Up Your AI Teaching Assistant with Orbit Learn",
  "description": "A quick guide to onboarding with Ollie, your AI teaching assistant that remembers your classroom and plans your week.",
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
    }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Tell Ollie About You",
      "text": "Complete a 3-minute conversational onboarding. Tell Ollie your grade level, subjects, curriculum framework, and student groups. No forms to fill out — just chat naturally.",
      "url": "https://orbitlearn.app/teacher/signup"
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Create or Plan Your Week",
      "text": "Chat naturally with Ollie to create individual materials, or hit 'Plan My Week' for a full week of auto-differentiated lessons, quizzes, worksheets, and exit tickets across all your subjects.",
      "url": "https://orbitlearn.app/teacher/dashboard"
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Approve, Edit, and Download",
      "text": "Review your materials. Approve what works, edit to refine, or regenerate for a fresh take. Every interaction teaches Ollie your preferences and reinforces your favorites. Export to PDF or PowerPoint when ready.",
      "url": "https://orbitlearn.app/teacher/dashboard"
    }
  ]
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What makes Ollie different from ChatGPT?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "ChatGPT starts from zero every conversation. Ollie remembers your grade level, subjects, curriculum framework, student groups, teaching style, and favorite formats. It learns from every interaction — when you approve, edit, or regenerate materials, Ollie adapts. Plus, features like 'Plan My Week' generate a full week of differentiated materials in one click."
      }
    },
    {
      "@type": "Question",
      "name": "Is weekly planning really free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. All AI features are completely free — agent memory, weekly prep, differentiation, all 13+ content types. You can generate and preview unlimited materials at no cost. You get 3 free exports each month (PDF, PowerPoint, or Google Drive), then you can upgrade to Teacher Unlimited for $9.99/month."
      }
    },
    {
      "@type": "Question",
      "name": "How does Ollie learn my teaching style?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Ollie uses reinforcement learning from your feedback. Every time you approve a material, it reinforces your favorites. When you edit, it learns your preferences. When you regenerate, it learns what to avoid. Over time, Ollie adapts across 7 style dimensions including tone, scaffolding level, and question format."
      }
    },
    {
      "@type": "Question",
      "name": "What curricula does Ollie support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Ollie supports 6 curriculum frameworks with deep, native understanding: American (Common Core), British (National Curriculum), IB (PYP), CBSE, ICSE, and Arabic (MOE). Each curriculum gets the right question format, feedback style, and assessment approach."
      }
    },
    {
      "@type": "Question",
      "name": "How does auto-differentiation work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "During onboarding, you tell Ollie about your student groups. After that, every material generated automatically includes differentiated versions for each group with scaffolding adjustments, complexity changes, and modified pacing — all without extra work from you."
      }
    }
  ]
};

const TeacherLandingPage = () => {
  const { isAuthenticated, isReady } = useTeacherAuth();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // Redirect authenticated teachers to agent chat (agent-first experience)
  useEffect(() => {
    if (isReady && isAuthenticated) {
      navigate(buildPath('/teacher/agent/chat'), { replace: true });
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
        <title>AI Teaching Assistant | Plan Your Week in Minutes | Orbit Learn</title>
        <meta name="description" content="Meet Ollie — the AI teaching assistant that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week. 13+ content types. Free to start." />
        <meta name="keywords" content="AI teaching assistant, lesson planning AI, teacher AI tool, weekly lesson planner, auto differentiation, AI lesson plan generator, quiz generator, flashcard maker, IEP goal writer, substitute teacher plans, classroom AI, educational AI" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/teacher" />
        <meta property="og:title" content="AI Teaching Assistant That Actually Knows You | Orbit Learn" />
        <meta property="og:description" content="Meet Ollie — the AI teaching assistant that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week. 13+ content types. Free to start." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/teacher" />
        <meta name="twitter:title" content="AI Teaching Assistant That Actually Knows You | Orbit Learn" />
        <meta name="twitter:description" content="Meet Ollie — the AI teaching assistant that remembers your classroom, learns your style, remembers your favorite formats, and plans your entire week. 13+ content types. Free to start." />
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
      </Helmet>

      {/* Navigation */}
      <TeacherLandingNav />

      {/* Hero - New value prop with chat mockup */}
      <TeacherHeroSection />

      {/* Social Proof - Stats strip */}
      <TeacherSocialProofBar />

      {/* Problem Statement - Pain points */}
      <TeacherProblemSection />

      {/* Meet Ollie - Memory visualization */}
      <TeacherMeetOllieSection />

      {/* Weekly Prep - Signature feature showcase */}
      <TeacherWeeklyPrepSection />

      {/* Features - 13+ content types bento grid */}
      <TeacherFeaturesSection />

      {/* How It Works - 3-step onboarding */}
      <TeacherHowItWorksSection />

      {/* Curriculum - Tabbed showcase */}
      <TeacherCurriculumSection />

      {/* Testimonials - Agent-focused */}
      <TeacherTestimonialsSection />

      {/* Pricing - Free generation, 3 monthly exports, then unlimited */}
      <TeacherPricingSection />

      {/* FAQ - Agent-focused questions */}
      <TeacherFAQSection />

      {/* Final CTA */}
      <TeacherFinalCTASection />

      {/* Footer */}
      <LandingFooter />

      {/* Exit Intent Popup */}
      <TeacherExitIntentPopup />

      {/* Sticky Mobile CTA */}
      <TeacherMobileStickyCTA />
    </div>
  );
};

export default TeacherLandingPage;
