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
    "description": "Free tier with a 7-day unlimited trial then 30 credits. Pro plans from $9.99/month."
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
      "text": "Create your free teacher account at orbitlearn.app/teacher with your email address. No credit card required. You'll start a 7-day unlimited trial, then receive 30 AI credits per month to keep creating content.",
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
      "text": "In under 60 seconds, the AI generates a complete lesson plan, quiz, or flashcard set. Review the content, make any edits in our built-in editor, and export to PDF or Google Docs. Your content is saved to your library for future use.",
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
      "name": "What is Orbit Learn for Teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn for Teachers is an AI-powered teaching assistant that helps educators create lesson plans, quizzes, flashcards, IEP goals, and substitute teacher plans in seconds instead of hours. The platform uses advanced AI to generate standards-aligned educational content from any source material you provide. Teachers using Orbit Learn save 10+ hours per week on lesson preparation. It works for all K-12 subjects and grade levels, with a free tier available to get started immediately."
      }
    },
    {
      "@type": "Question",
      "name": "How does the AI lesson plan generator work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Simply upload your curriculum content (PDF, image, or text) or describe your topic, and our AI will generate a complete, standards-aligned lesson plan in under 60 seconds. Each lesson plan includes learning objectives, warm-up activities, direct instruction content, guided practice, independent practice, assessments, and differentiation strategies for diverse learners. You can customize the output, regenerate sections, and export to PDF or Google Docs. The AI understands grade-level expectations and automatically adjusts complexity."
      }
    },
    {
      "@type": "Question",
      "name": "What subjects does the AI lesson generator support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our AI supports all K-12 subjects including Math, Science, English Language Arts, Social Studies, Reading, Writing, and specialized subjects like Art, Music, and Physical Education. Content is automatically aligned to common standards including Common Core State Standards (CCSS), Next Generation Science Standards (NGSS), and state-specific standards. The platform also supports UAE Ministry of Education standards and UK National Curriculum for international educators. You can generate content for any grade level from kindergarten through 12th grade."
      }
    },
    {
      "@type": "Question",
      "name": "Can I use Orbit Learn for IEP goal writing?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Our IEP Goal Writer is specifically designed for special education teachers. Input a student's present levels of performance, select the disability category and goal area, and the AI generates SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound) with benchmarks and progress monitoring strategies. The tool includes accommodation and modification suggestions tailored to each disability category, including autism, specific learning disabilities, speech/language impairments, and more. Goals can be exported for direct inclusion in IEP documents."
      }
    },
    {
      "@type": "Question",
      "name": "How do AI credits work for teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AI credits are the currency used for AI-powered features in Orbit Learn. Each operation uses a certain number of credits: lesson generation uses 15-25 credits, quiz generation uses 10-15 credits, flashcard sets use 8-12 credits, and IEP goals use 10-20 credits. Free accounts get a 7-day unlimited trial, then 30 credits monthly. Teacher Plus ($9.99/month) includes 500 credits with rollover, and Teacher Pro ($24.99/month) includes 2,000 credits plus premium features like AI grading. You can also purchase credit packs starting at $4.99 for 100 additional credits."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a free plan for teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Our free Teacher Starter plan includes a 7-day unlimited trial, then 30 credits per month—enough to create approximately 2-3 complete lesson plans or 6 quizzes monthly. The free tier includes basic lesson generation, quiz creation, flashcard generation, and full access to our content editor. No credit card is required to sign up. When you need more credits or want premium features like AI grading, audio class updates, and priority processing, you can upgrade to Teacher Plus or Teacher Pro with a 7-day free trial."
      }
    },
    {
      "@type": "Question",
      "name": "How much does Orbit Learn for Teachers cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn offers three tiers for teachers. Teacher Starter is completely free with a 7-day unlimited trial, then 30 credits/month. Teacher Plus costs $9.99/month (or $95.90/year, saving 20%) with 500 credits, credit rollover, email support, and all content types. Teacher Pro costs $24.99/month (or $239.90/year) with 2,000 credits, AI-powered grading, audio class updates for parents, infographic generation, and priority support. All paid plans include a 7-day free trial. You can also buy credit packs: 100 credits for $4.99, 300 for $12.99, or 500 for $19.99."
      }
    },
    {
      "@type": "Question",
      "name": "What is the AI substitute teacher plan generator?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The Substitute Teacher Plan Generator creates comprehensive sub plans from your existing lessons in seconds. Simply select the lessons you want covered, and the AI generates detailed substitute-friendly plans including classroom procedures, seating charts, student notes, activity instructions with time estimates, early finisher activities, and emergency backup activities. Plans are formatted clearly for substitute teachers who may be unfamiliar with your classroom. Available on Teacher Plus and Teacher Pro plans, this feature is perfect for sick days, professional development, or planned absences."
      }
    },
    {
      "@type": "Question",
      "name": "What are audio class updates for parents?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Audio Class Updates is a unique feature that generates podcast-style audio summaries of what students learned in class. Select your recent lessons, and the AI creates a friendly, parent-accessible script explaining key concepts, activities completed, and how parents can support learning at home. The script is then converted to natural-sounding audio using Google's text-to-speech technology. Parents receive a link to listen on any device. This feature helps bridge the home-school connection and is available exclusively on Teacher Pro plans."
      }
    },
    {
      "@type": "Question",
      "name": "Can I create quizzes and flashcards with AI?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes! Orbit Learn can generate quizzes and flashcard sets from any content you upload or create. For quizzes, specify the number of questions, question types (multiple choice, true/false, short answer, matching), and difficulty level. The AI generates questions aligned to your learning objectives with answer keys and explanations. For flashcards, the AI extracts key terms, concepts, and definitions, creating study sets students can use in-app or export. Both features work with any subject and grade level, and are available on all plans including the free tier."
      }
    },
    {
      "@type": "Question",
      "name": "Is my content private and secure?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Absolutely. All content you create in Orbit Learn is private to your account and is never shared with other users or used to train AI models. We use bank-level encryption (AES-256) for data storage and secure HTTPS connections for all transfers. Our platform complies with FERPA (Family Educational Rights and Privacy Act) requirements for student data protection. You control your content completely—export, delete, or modify it anytime. We never sell teacher data or display third-party advertisements in the teacher portal."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get started with Orbit Learn for Teachers?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Getting started takes less than 2 minutes. Click 'Start Free' to create your teacher account with your email address. Verify your email, and you'll immediately start a 7-day unlimited trial (then 30 free credits/month). From your dashboard, click 'Create Content' to generate your first lesson plan—upload a PDF, paste text, or describe your topic. The AI will generate a complete lesson in under 60 seconds. You can then customize, export, or save to your content library. No credit card required, no commitments. Start saving hours every week with Orbit Learn."
      }
    }
  ]
};

// IEP Goal Writer specific FAQ Schema for special education searches
const iepFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does the AI IEP goal writer work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Enter your student's present levels of performance, select the disability category (autism, SLD, speech/language, etc.) and goal area (reading, math, behavior, social skills), and our AI generates SMART goals with benchmarks and accommodation suggestions in under 2 minutes. Each goal includes baseline data, measurable criteria, and progress monitoring methods required by IDEA."
      }
    },
    {
      "@type": "Question",
      "name": "What disability categories does the IEP goal writer support?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The IEP Goal Writer supports all 13 IDEA disability categories: Autism, Deaf-Blindness, Deafness, Emotional Disturbance, Hearing Impairment, Intellectual Disability, Multiple Disabilities, Orthopedic Impairment, Other Health Impairment, Specific Learning Disability, Speech or Language Impairment, Traumatic Brain Injury, and Visual Impairment. Each category includes tailored accommodation and modification suggestions."
      }
    },
    {
      "@type": "Question",
      "name": "Are the generated IEP goals compliant with federal requirements?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, all generated goals follow SMART criteria (Specific, Measurable, Achievable, Relevant, Time-bound) and include the components required by IDEA: present levels of performance, measurable annual goals, benchmarks or short-term objectives, and methods for measuring progress. Goals are designed to be legally defensible and audit-ready."
      }
    },
    {
      "@type": "Question",
      "name": "Can I generate IEP goals for multiple goal areas?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Absolutely. The IEP Goal Writer supports all common goal areas including Reading/Literacy, Written Expression, Mathematics, Speech/Language, Social/Emotional, Behavior, Fine Motor, Gross Motor, Daily Living Skills, and Transition. You can generate multiple goals in a single session and save them to your content library for the IEP meeting."
      }
    },
    {
      "@type": "Question",
      "name": "Does the IEP tool suggest accommodations and modifications?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, for each goal generated, the AI provides research-based accommodation and modification suggestions tailored to the student's disability category. These include classroom accommodations (extended time, preferential seating), instructional modifications (simplified instructions, visual supports), and assessment accommodations (read-aloud, scribe). Suggestions can be customized before export."
      }
    }
  ]
};

// VideoObject Schema for teacher explainer video
const videoSchema = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "How Orbit Learn for Teachers Works - AI Lesson Plan Generator",
  "description": "See how Orbit Learn's AI teaching assistant creates lesson plans, quizzes, flashcards, and IEP goals in under 60 seconds. Save 10+ hours per week on lesson prep. Free for teachers.",
  "thumbnailUrl": "https://orbitlearn.app/assets/images/teacher-video-poster.jpg",
  "uploadDate": "2025-01-15",
  "duration": "PT38S",
  "contentUrl": "https://cdn.orbitlearn.app/static/marketing/teacher-explainer.mp4",
  "embedUrl": "https://orbitlearn.app/teacher",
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
        <meta name="description" content="Create lesson plans, quizzes, flashcards, and IEP goals in seconds with AI. Save 10+ hours per week on lesson prep. Free plan available. No credit card required." />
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
          {JSON.stringify(iepFaqSchema)}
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
