import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { TEACHER_DEFAULT_AUTH_PATH } from '../../constants/featureFlags';
import {
  TeacherLandingNav,
  TeacherDTCHero,
  TeacherTrustBar,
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
  "name": "Orbit Learn — AI Teaching Resource Packages",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "AggregateOffer",
    "lowPrice": "29",
    "highPrice": "299",
    "priceCurrency": "USD",
    "offerCount": "12",
    "description": "AI-personalized teaching resource packages starting at $29. Standards-aligned, differentiated materials for K-8 classrooms."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.9",
    "ratingCount": "856",
    "bestRating": "5",
    "worstRating": "1"
  },
  "description": "AI-personalized teaching resource packages by Ollie. Standards-aligned, differentiated lesson plans, worksheets, quizzes, and more for K-8 classrooms. 6 curricula supported. Starting at $29."
};

// Organization Schema for Teacher Portal
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn for Teachers",
  "url": "https://orbitlearn.app/teacher",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "AI-personalized teaching resource packages. Ollie creates standards-aligned, differentiated materials for your specific classroom — lesson plans, worksheets, quizzes, and more.",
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
    "AI Teaching Resource Packages",
    "Personalized Lesson Plans",
    "AI Lesson Plan Generation",
    "Quiz and Assessment Creation",
    "Flashcard Generation",
    "IEP Goal Writing",
    "Substitute Teacher Plan Generation",
    "Auto-Differentiation",
    "Weekly Classroom Box"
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
  "name": "Orbit Learn AI Teaching Resource Packages",
  "description": "AI-personalized teaching resource packages. Standards-aligned, differentiated materials created specifically for your classroom.",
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

// HowTo Schema for teacher purchasing flow
const teacherHowToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Get Personalized Teaching Resources from Orbit Learn",
  "description": "Choose a resource package, tell Ollie about your classroom, and get personalized materials in minutes.",
  "totalTime": "PT10M",
  "estimatedCost": {
    "@type": "MonetaryAmount",
    "currency": "USD",
    "value": "29"
  },
  "tool": [
    { "@type": "HowToTool", "name": "Web browser (Chrome, Safari, Firefox, or Edge)" }
  ],
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Choose Your Package",
      "text": "Pick from Starter Kit ($29), Semester Saver ($89), Year-Round Classroom ($199), or specialty packs. One-time purchase, no subscription required.",
      "url": "https://orbitlearn.app/teacher/store"
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Tell Ollie About Your Classroom",
      "text": "Complete a 3-minute chat with Ollie. Share your grade level, subjects, curriculum framework, and student groups so every resource is personalized.",
      "url": "https://orbitlearn.app/teacher/store"
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Review & Download",
      "text": "Your materials generate in minutes. Review each one, approve or regenerate, then download as PDF or PowerPoint. Progressive packages deliver new content weekly.",
      "url": "https://orbitlearn.app/teacher/store"
    }
  ]
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What's included in a teaching resource package?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Each package includes differentiated teaching resources — lesson plans, warm-ups, worksheets, exit tickets, quizzes, flashcards, activities, and homework. Every resource is standards-aligned and auto-differentiated for your student groups. Packages range from ~50 resources (Starter Kit, $29) to ~2,000 resources (Year-Round Classroom, $199)."
      }
    },
    {
      "@type": "Question",
      "name": "How is this different from Teachers Pay Teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Teachers Pay Teachers sells generic templates. Orbit Learn creates resources personalized by AI specifically for YOUR classroom — your grade level, your curriculum, your student groups. Every material is freshly generated and differentiated, not a one-size-fits-all PDF."
      }
    },
    {
      "@type": "Question",
      "name": "How does Ollie personalize my materials?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "After purchasing, you complete a 3-minute chat with Ollie to share your classroom details. Ollie generates every resource tailored to your specific needs and learns from your feedback over time across 7 style dimensions."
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
      "name": "Do you offer refunds?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We offer a 30-day satisfaction guarantee on all packages. If you're not happy, we'll regenerate your materials or issue a full refund."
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
        <title>AI Teaching Resource Packages | Personalized by Ollie | Orbit Learn</title>
        <meta name="description" content="AI-personalized teaching resource packages starting at $29. Standards-aligned, differentiated lesson plans, worksheets, quizzes, and more for K-8 classrooms. 6 curricula supported." />
        <meta name="keywords" content="AI teaching resources, personalized lesson plans, teacher resource packages, differentiated materials, AI lesson plan generator, quiz generator, flashcard maker, IEP goals, substitute teacher plans, classroom resources, educational AI, teaching materials" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/teacher" />
        <meta property="og:title" content="AI Teaching Resource Packages — Personalized for Your Classroom | Orbit Learn" />
        <meta property="og:description" content="Standards-aligned, differentiated teaching resources created by AI specifically for your classroom. Packages starting at $29." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/teacher" />
        <meta name="twitter:title" content="AI Teaching Resource Packages — Personalized for Your Classroom | Orbit Learn" />
        <meta name="twitter:description" content="Standards-aligned, differentiated teaching resources created by AI specifically for your classroom. Packages starting at $29." />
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

      {/* Hero - Product-first with floating package cards */}
      <TeacherDTCHero />

      {/* Trust Bar - Metrics strip + school logos */}
      <TeacherTrustBar />

      {/* Value Props - 4-column benefit icons */}
      <TeacherValueProps />

      {/* Package Showcase - Full product catalog with category tabs */}
      <TeacherPackageShowcase />

      {/* What's Inside - Resource type breakdown */}
      <TeacherWhatsInside />

      {/* Personalization - How Ollie customizes for your classroom */}
      <TeacherPersonalization />

      {/* How It Works - 3-step buying flow */}
      <TeacherDTCHowItWorks />

      {/* Before/After - Time savings comparison */}
      <TeacherBeforeAfter />

      {/* Curriculum - Tabbed showcase (kept as-is) */}
      <TeacherCurriculumSection />

      {/* Testimonials (kept as-is) */}
      <TeacherTestimonialsSection />

      {/* Guarantee & Trust Signals */}
      <TeacherGuaranteeSection />

      {/* FAQ - DTC-focused questions */}
      <TeacherFAQSection />

      {/* Final CTA - Drive to store */}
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
