import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { TEACHER_DEFAULT_AUTH_PATH } from '../../constants/featureFlags';
import {
  TeacherLandingNav,
  TeacherDTCHero,
  TeacherValueProps,
  TeacherPackageShowcase,
  TeacherWhatsInside,
  TeacherPersonalization,
  TeacherDTCHowItWorks,
  TeacherBeforeAfter,
  TeacherCurriculumSection,
  TeacherTestimonialsSection,
  TeacherGuaranteeSection,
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
  "name": "Orbit Learn — Free AI Teaching Assistant",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free AI teaching assistant that generates personalized, standards-aligned lesson plans, quizzes, worksheets, and more for K-8 classrooms."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "ratingCount": "856",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "Ollie is your free AI teaching assistant. Generate personalized, standards-aligned lesson plans, quizzes, flashcards, IEP goals, and more — directly in chat. 6 curricula supported."
};

// Organization Schema for Teacher Portal
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn for Teachers",
  "url": "https://orbitlearn.app/teacher",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "Free AI teaching assistant that creates personalized, standards-aligned materials for your classroom — lesson plans, worksheets, quizzes, and more. Just chat with Ollie.",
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
    "Free AI Teaching Assistant",
    "Personalized Lesson Plans",
    "AI Lesson Plan Generation",
    "Quiz and Assessment Creation",
    "Flashcard Generation",
    "IEP Goal Writing",
    "Substitute Teacher Plan Generation",
    "Auto-Differentiation",
    "Weekly Prep Planning"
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
  "description": "Free AI teaching assistant that creates personalized, standards-aligned, differentiated materials for your classroom.",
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
      "author": { "@type": "Person", "name": "Priya Sharma" },
      "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
      "reviewBody": "Ollie remembers that my ELL group needs extra scaffolding and my advanced kids need challenge extensions. I said 'Plan My Week' on Sunday night and had everything ready in 3 minutes. This isn't just AI -- it's a colleague.",
      "datePublished": "2025-12-01"
    },
    {
      "@type": "Review",
      "author": { "@type": "Person", "name": "Sarah Mitchell" },
      "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
      "reviewBody": "I was skeptical that AI could actually differentiate well. But Ollie learned after just two weeks that I prefer visual warm-ups and formal worksheets. The auto-differentiation for my three reading groups saves me 2 hours every single day.",
      "datePublished": "2025-11-20"
    },
    {
      "@type": "Review",
      "author": { "@type": "Person", "name": "James Wright" },
      "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
      "reviewBody": "What sets Ollie apart is that it gets better over time. Week 1 was good. By week 4, the materials felt like I wrote them myself. It learned my tone, my style, even the way I like exit tickets formatted. Nothing else does this.",
      "datePublished": "2025-11-15"
    }
  ]
};

// HowTo Schema for teacher onboarding flow
const teacherHowToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Get Free Personalized Teaching Resources from Orbit Learn",
  "description": "Sign up free, tell Ollie about your classroom, and generate personalized materials in chat.",
  "totalTime": "PT5M",
  "estimatedCost": {
    "@type": "MonetaryAmount",
    "currency": "USD",
    "value": "0"
  },
  "tool": [
    { "@type": "HowToTool", "name": "Web browser (Chrome, Safari, Firefox, or Edge)" }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Sign Up Free",
      "text": "Create your free teacher account in seconds. No credit card required.",
      "url": "https://orbitlearn.app/teacher/signup"
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Tell Ollie About Your Classroom",
      "text": "Complete a 3-minute chat with Ollie. Share your grade level, subjects, curriculum framework, and student groups so every resource is personalized.",
      "url": "https://orbitlearn.app/teacher/signup"
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Generate & Download",
      "text": "Ask Ollie for anything — lesson plans, quizzes, flashcards, IEP goals, sub plans — and get it generated right in chat. Download as PDF or PowerPoint.",
      "url": "https://orbitlearn.app/teacher/signup"
    }
  ]
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What can Ollie generate for free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Ollie generates unlimited teaching resources for free — lesson plans, quizzes, flashcards, worksheets, IEP goals, substitute plans, parent emails, and report comments. Every resource is standards-aligned and auto-differentiated for your student groups. You only pay when you download as PDF or PowerPoint."
      }
    },
    {
      "@type": "Question",
      "name": "How is this different from Teachers Pay Teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Teachers Pay Teachers sells generic templates. Orbit Learn creates resources personalized by AI specifically for YOUR classroom — your grade level, your curriculum, your student groups. Every material is freshly generated and differentiated, not a one-size-fits-all PDF. And generation is completely free."
      }
    },
    {
      "@type": "Question",
      "name": "How does Ollie personalize my materials?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "After signing up, you complete a 3-minute chat with Ollie to share your classroom details. Ollie generates every resource tailored to your specific needs and learns from your feedback over time across 7 style dimensions."
      }
    },
    {
      "@type": "Question",
      "name": "What curricula do you support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Ollie supports 6 curriculum frameworks: American (Common Core), British (National Curriculum), IB (PYP), CBSE, ICSE, and Arabic (MOE). Each gets the right question formats, feedback styles, and assessment approaches."
      }
    },
    {
      "@type": "Question",
      "name": "Is it really free?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Generating content with Ollie is completely free — unlimited lesson plans, quizzes, flashcards, and more. You only pay a small fee when you want to download or export as PDF or PowerPoint."
      }
    }
  ]
};

const TeacherLandingPage = () => {
  const { isAuthenticated, isReady } = useTeacherAuth();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  // Redirect authenticated teachers to the configured post-auth destination.
  useEffect(() => {
    if (isReady && isAuthenticated) {
      navigate(buildPath(TEACHER_DEFAULT_AUTH_PATH), { replace: true });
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
        <title>Free AI Teaching Assistant | Personalized Lesson Plans & More | Orbit Learn</title>
        <meta name="description" content="Meet Ollie — your free AI teaching assistant. Generate personalized, standards-aligned lesson plans, quizzes, flashcards, IEP goals, and more for K-8 classrooms. 6 curricula supported." />
        <meta name="keywords" content="free AI teaching assistant, personalized lesson plans, AI lesson plan generator, quiz generator, flashcard maker, IEP goals, substitute teacher plans, differentiated materials, classroom resources, educational AI, teaching materials" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/teacher" />
        <meta property="og:title" content="Free AI Teaching Assistant — Personalized for Your Classroom | Orbit Learn" />
        <meta property="og:description" content="Meet Ollie — generate personalized, standards-aligned lesson plans, quizzes, and more for free. Just chat and create." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/teacher" />
        <meta name="twitter:title" content="Free AI Teaching Assistant — Personalized for Your Classroom | Orbit Learn" />
        <meta name="twitter:description" content="Meet Ollie — generate personalized, standards-aligned lesson plans, quizzes, and more for free. Just chat and create." />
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

      {/* 1. Empathy Hero — pain-point headline, soft CTA */}
      <TeacherDTCHero />

      {/* 2. Value Props — 4 benefit cards */}
      <TeacherValueProps />

      {/* 3. What's Inside — resource type breakdown */}
      <TeacherWhatsInside />

      {/* 4. How It Works — 3-step teacher-centric flow */}
      <TeacherDTCHowItWorks />

      {/* 5. Personalization — how Ollie customizes for your classroom */}
      <TeacherPersonalization />

      {/* 6. Before/After — time savings comparison */}
      <TeacherBeforeAfter />

      {/* 7. Testimonials — social proof before pricing */}
      <TeacherTestimonialsSection />

      {/* 8. Capability Showcase — what Ollie can generate */}
      <TeacherPackageShowcase />

      {/* 9. Curriculum — tabbed showcase */}
      <TeacherCurriculumSection />

      {/* 10. Guarantee & Trust Signals */}
      <TeacherGuaranteeSection />

      {/* 11. FAQ */}
      <TeacherFAQSection />

      {/* 12. Final CTA — drive to signup */}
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
