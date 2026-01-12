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
    "description": "Free tier with 100 credits. Pro plans from $9.99/month."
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

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does the AI lesson plan generator work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Simply upload your curriculum content or describe your topic, and our AI will generate standards-aligned lesson plans complete with objectives, activities, assessments, and differentiation strategies in under 60 seconds."
      }
    },
    {
      "@type": "Question",
      "name": "Can I use Orbit Learn for IEP goal writing?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Our IEP Goal Writer generates SMART goals based on present levels of performance, complete with accommodation suggestions and progress monitoring strategies for various disability categories."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a free plan for teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Absolutely! Our free Teacher Starter plan includes 100 credits per month for basic content generation, quiz creation, and flashcard generation. Upgrade anytime for more features."
      }
    },
    {
      "@type": "Question",
      "name": "What subjects does the AI lesson generator support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our AI supports all K-12 subjects including Math, Science, English Language Arts, Social Studies, and more. Content is automatically aligned to common standards like Common Core and NGSS."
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
        <title>AI Lesson Plan Generator for Teachers | Orbit Learn Teacher Portal</title>
        <meta name="description" content="Create lesson plans, quizzes, flashcards, and IEP goals in seconds with AI. Save 10+ hours per week on lesson prep. Free plan available. Join 10,000+ teachers using Orbit Learn." />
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
          {JSON.stringify(softwareAppSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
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
    </div>
  );
};

export default TeacherLandingPage;
