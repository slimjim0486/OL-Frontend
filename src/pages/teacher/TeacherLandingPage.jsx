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
  TeacherPricingSection,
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
  "name": "Orbit Learn — AI Teaching Agent for Teachers",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Start free with 3 exports per month, then upgrade to Teacher Unlimited for $9.99/month."
  },
  "description": "Ollie is your AI teaching agent. It learns your classroom and creates differentiated, standards-aligned materials for K-12 teachers."
};

// Organization Schema for Teacher Portal
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "Orbit Learn for Teachers",
  "alternateName": "OrbitLearn",
  "url": "https://orbitlearn.app/teacher",
  "logo": "https://orbitlearn.app/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png",
  "description": "AI teaching agent that helps K-8 teachers create differentiated, standards-aligned materials and export classroom-ready resources.",
  "sameAs": [
    "https://www.facebook.com/orbitlearn",
    "https://www.instagram.com/orbitlearnai"
  ],
  "knowsAbout": [
    "AI lesson plan generation",
    "K-8 education",
    "differentiated instruction",
    "IEP goal writing",
    "substitute teacher plans",
    "educational assessment",
    "curriculum alignment",
    "teacher productivity tools",
    "AI grading and feedback",
    "weekly lesson planning",
    "standards-aligned materials",
    "special education technology",
    "report card comments",
    "educational games",
    "Common Core standards",
    "British National Curriculum",
    "IB Primary Years Programme"
  ],
  "areaServed": [
    { "@type": "Country", "name": "United States" },
    { "@type": "Country", "name": "Canada" },
    { "@type": "Country", "name": "United Kingdom" },
    { "@type": "Country", "name": "United Arab Emirates" },
    { "@type": "Country", "name": "Saudi Arabia" },
    { "@type": "Country", "name": "Qatar" },
    { "@type": "Country", "name": "Kuwait" },
    { "@type": "Country", "name": "Bahrain" },
    { "@type": "Country", "name": "Oman" }
  ],
  "serviceType": [
    "AI Teaching Agent",
    "Teacher Classroom Planning",
    "Differentiated Lesson Planning",
    "Quiz and Assessment Creation",
    "Flashcard Generation",
    "IEP Goal Writing",
    "Substitute Teacher Plan Generation",
    "AI Grading and Rubrics",
    "Weekly Lesson Prep",
    "Report Card Comments",
    "Educational Games",
    "Classroom Personalization"
  ],
  "availableLanguage": ["English", "Arabic"],
  "parentOrganization": {
    "@type": "Organization",
    "name": "Jasmine Entertainment FZE",
    "address": {
      "@type": "PostalAddress",
      "addressRegion": "Sharjah",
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
  "name": "Orbit Learn AI Teaching Agent",
  "description": "AI teaching agent that creates personalized, standards-aligned, differentiated materials for your classroom.",
  "brand": {
    "@type": "Brand",
    "name": "Orbit Learn"
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free to generate. Pay per download from $0.99, or upgrade to Teacher Pro for $9.99/month."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "124",
    "bestRating": "5",
    "worstRating": "1"
  }
};

// HowTo Schema for teacher onboarding flow
const teacherHowToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Create Classroom Materials with Orbit Learn",
  "description": "Sign up free, tell Ollie about your classroom, and generate personalized materials.",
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
      "name": "Generate, Review & Download",
      "text": "Ask Ollie for the lesson, quiz, worksheet, or classroom material you need, review the differentiated output, then use your 3 free downloads each month or upgrade for unlimited downloads.",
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
      "name": "What is included on the free plan?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The free plan includes unlimited generation and preview, plus 3 exports each month. Teachers can create lesson plans, quizzes, flashcards, worksheets, IEP goals, substitute plans, and more before upgrading to Teacher Unlimited for unlimited exports."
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
      "name": "How much does Teacher Unlimited cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Teacher Unlimited costs $9.99 per month or $95.99 per year. It includes unlimited exports across PDF, PowerPoint, and Google Drive after the free plan's 3 monthly exports."
      }
    }
  ]
};

// Course Schema for educational offerings (GEO optimization)
const courseListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "AI-Generated K-8 Educational Resources by Orbit Learn",
  "description": "AI-generated, standards-aligned lesson plans, quizzes, worksheets, and teaching materials for Kindergarten through 8th grade across multiple curriculum frameworks.",
  "numberOfItems": 6,
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Course",
        "name": "AI-Generated K-8 Math Lessons & Materials",
        "description": "Standards-aligned math lesson plans, quizzes, worksheets, and flashcards for Kindergarten through 8th grade. Covers arithmetic, fractions, geometry, algebra readiness, and data analysis. Differentiated for above-grade, on-level, below-grade, and ELL learners.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "Mathematics",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Course",
        "name": "AI-Generated K-8 Science Lessons & Materials",
        "description": "Standards-aligned science lesson plans covering life science, physical science, earth science, and engineering design for grades K-8. Aligned to NGSS and international science standards.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "Science",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
      }
    },
    {
      "@type": "ListItem",
      "position": 3,
      "item": {
        "@type": "Course",
        "name": "AI-Generated K-8 English Language Arts Materials",
        "description": "Standards-aligned ELA lesson plans, reading comprehension quizzes, vocabulary flashcards, and writing worksheets for grades K-8. Covers reading, writing, speaking, listening, and language standards.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "English Language Arts",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
      }
    },
    {
      "@type": "ListItem",
      "position": 4,
      "item": {
        "@type": "Course",
        "name": "AI-Generated K-8 Social Studies Materials",
        "description": "Standards-aligned social studies lesson plans covering history, geography, civics, and economics for grades K-8. Aligned to C3 Framework and state standards.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "Social Studies",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
      }
    },
    {
      "@type": "ListItem",
      "position": 5,
      "item": {
        "@type": "Course",
        "name": "IEP Goal Writing for Special Education",
        "description": "AI-powered SMART IEP goal generation with accommodations for all 13 IDEA disability categories. Generates measurable goals, baseline levels, progress monitoring methods, and suggested accommodations.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "Special Education",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
      }
    },
    {
      "@type": "ListItem",
      "position": 6,
      "item": {
        "@type": "Course",
        "name": "Weekly Lesson Prep for K-8 Teachers",
        "description": "AI-generated full week of differentiated lesson materials across all subjects. Includes warm-ups, lessons, worksheets, exit tickets, and activities for every day of the week, differentiated for multiple learner levels.",
        "provider": { "@type": "Organization", "name": "Orbit Learn", "url": "https://orbitlearn.app" },
        "educationalLevel": "K-8",
        "about": "Multi-Subject Weekly Planning",
        "inLanguage": "en",
        "isAccessibleForFree": true,
        "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online", "courseWorkload": "Self-paced" }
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
    <div className="min-h-screen bg-teacher-cream overflow-x-hidden overflow-clip-x" style={{ overflowX: 'clip' }}>
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Ollie Is Your AI Teaching Agent | Create Classroom Materials with Orbit Learn</title>
        <meta name="description" content="Meet Ollie, the AI teaching agent that learns your classroom and creates differentiated materials. Start free with 3 exports per month." />
        <meta name="keywords" content="AI teaching agent, differentiated lesson plans, AI teaching assistant, classroom planning AI, standards aligned materials, teacher worksheets, teacher quizzes" />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/teacher" />
        <meta property="og:title" content="Ollie Is Your AI Teaching Agent | Orbit Learn" />
        <meta property="og:description" content="Ask Ollie for differentiated, classroom-ready materials and start free with 3 exports per month." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-teacher.png" />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://orbitlearn.app/teacher" />
        <meta name="twitter:title" content="Ollie Is Your AI Teaching Agent | Orbit Learn" />
        <meta name="twitter:description" content="Ask Ollie for differentiated, classroom-ready materials and start free with 3 exports per month." />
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
          {JSON.stringify(courseListSchema)}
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

      {/* 10. Pricing */}
      <TeacherPricingSection />

      {/* 11. Guarantee & Trust Signals */}
      <TeacherGuaranteeSection />

      {/* 12. FAQ */}
      <TeacherFAQSection />

      {/* 13. Final CTA — drive to signup */}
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
