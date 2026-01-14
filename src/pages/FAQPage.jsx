import React, { useState, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  Shield,
  DollarSign,
  Globe,
  BookOpen,
  Rocket,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { LandingFooter } from '../components/Landing';
import LanguageSwitcher from '../components/LanguageSwitcher';

// FAQ Data with categories
const faqData = [
  {
    id: 'what-is-orbit-learn',
    question: 'What is Orbit Learn?',
    answer: `Orbit Learn is an AI-powered educational platform designed for K-8 students (pre-K through 8th grade). It features Ollie, a friendly AI tutor that creates personalized lessons, interactive flashcards, and adaptive quizzes based on your child's unique learning style and pace. Parents can upload any learning material (worksheets, textbook pages, or curriculum documents), and Ollie transforms them into engaging, age-appropriate content. The platform includes a parent dashboard for tracking progress, setting learning goals, and ensuring a safe learning environment. Orbit Learn is COPPA compliant and serves families across the UAE, Saudi Arabia, Qatar, Kuwait, and beyond.`,
    category: 'general',
    icon: Sparkles,
  },
  {
    id: 'what-ages',
    question: 'What ages is Orbit Learn designed for?',
    answer: `Orbit Learn is designed for K-8 students, covering pre-K through 8th grade. The platform automatically adapts content difficulty, vocabulary, and visual presentation based on each child's age and grade level. Younger learners (pre-K through 2nd grade) receive more visual content with larger text and simpler explanations, while older students (3rd through 8th grade) get more detailed content with advanced concepts. Parents can add multiple children to one account, and each child gets their own personalized learning profile with age-appropriate content.`,
    category: 'general',
    icon: BookOpen,
  },
  {
    id: 'how-ai-works',
    question: 'How does AI-powered learning work for kids?',
    answer: `AI-powered learning uses artificial intelligence to personalize education for each child. Orbit Learn's AI tutor, Ollie, analyzes your child's responses, learning patterns, and progress to adapt lessons in real-time. When a child struggles with a concept, Ollie provides additional explanations and practice. When they excel, Ollie introduces more challenging material. The AI generates custom flashcards, quizzes, and study guides from any content you upload. Unlike traditional one-size-fits-all curriculum, AI learning ensures your child always works at the optimal difficulty level for maximum engagement and retention.`,
    category: 'general',
    icon: Rocket,
  },
  {
    id: 'is-ai-safe',
    question: 'Is AI safe for children\'s education?',
    answer: `Yes, when designed with proper safeguards like Orbit Learn. Our platform is fully COPPA (Children's Online Privacy Protection Act) compliant and follows GDPR and UAE PDPL data protection standards. All AI-generated content passes through multiple safety filters to ensure age-appropriateness. We never show third-party ads, never sell user data, and give parents complete control through the parent dashboard. Parents can review all AI interactions, set usage limits, and monitor their child's activity. Orbit Learn's AI is specifically trained for educational content only, with no access to inappropriate topics.`,
    category: 'safety',
    icon: Shield,
  },
  {
    id: 'what-subjects',
    question: 'What subjects does Orbit Learn cover?',
    answer: `Orbit Learn supports all K-8 subjects including Math, Science, English Language Arts, Social Studies, and Reading Comprehension. The platform is curriculum-agnostic, meaning it works with any educational content you upload—whether it's Common Core aligned materials, UK National Curriculum, UAE MOE standards, or homeschool curriculum. Simply upload a worksheet, textbook page, or lesson plan, and Ollie transforms it into personalized lessons, flashcards, and quizzes. The AI adapts the content to your child's grade level and learning style automatically.`,
    category: 'general',
    icon: BookOpen,
  },
  {
    id: 'how-much-cost',
    question: 'How much does Orbit Learn cost?',
    answer: `Orbit Learn offers a free tier and two paid plans. The FREE plan includes 10 lessons per month for 1 child—perfect for trying the platform. The FAMILY plan costs $7.99/month (or $57.99/year, saving 40%) and includes unlimited lessons for up to 2 children. The FAMILY PLUS plan costs $14.99/month (or $107.99/year) and supports up to 4 children with unlimited lessons. All paid plans include a 7-day free trial. There are no long-term contracts, and you can cancel anytime. We accept all major credit cards and regional payment methods.`,
    category: 'pricing',
    icon: DollarSign,
  },
  {
    id: 'free-version',
    question: 'Is there a free version of Orbit Learn?',
    answer: `Yes, Orbit Learn offers a completely free tier that never expires. The FREE plan includes 10 AI-generated lessons per month for 1 child, access to all subjects, flashcard and quiz generation, and the full parent dashboard for progress tracking. It's perfect for families who want to try AI-powered tutoring before committing to a paid plan. No credit card is required to sign up for the free tier. When you're ready for unlimited lessons or need to add more children, you can upgrade to a paid plan with a 7-day free trial.`,
    category: 'pricing',
    icon: DollarSign,
  },
  {
    id: 'different-from-competitors',
    question: 'How is Orbit Learn different from Khan Academy or ABCmouse?',
    answer: `Orbit Learn differs in three key ways: personalization, content flexibility, and AI interaction. Unlike Khan Academy's pre-made video library or ABCmouse's fixed curriculum, Orbit Learn creates custom lessons from YOUR content—upload any worksheet, textbook, or curriculum document and get personalized AI-generated lessons. Second, Ollie is an interactive AI tutor your child can ask questions to, not just a video player. Third, our AI adapts in real-time to your child's responses, adjusting difficulty and explanations instantly. Orbit Learn complements these platforms by transforming your existing curriculum into engaging, adaptive content.`,
    category: 'general',
    icon: Sparkles,
  },
  {
    id: 'arabic-support',
    question: 'Does Orbit Learn support Arabic language?',
    answer: `Yes, Orbit Learn fully supports Arabic language content. The platform interface is available in both English and Arabic, and Ollie can process and generate lessons from Arabic-language educational materials. This makes Orbit Learn ideal for families in the UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, and Oman who use Arabic curriculum. You can upload Arabic worksheets, textbooks, or MOE-aligned content, and Ollie will create Arabic flashcards, quizzes, and explanations. Bilingual families can also use both languages within the same account for different children or subjects.`,
    category: 'general',
    icon: Globe,
  },
  {
    id: 'track-progress',
    question: 'Can I track my child\'s learning progress?',
    answer: `Yes, Orbit Learn includes a comprehensive parent dashboard for tracking your child's progress. You can see completed lessons, quiz scores, time spent learning, and mastery levels by subject. The dashboard highlights areas where your child excels and identifies concepts that need more practice. You'll receive weekly progress summaries via email, and you can set learning goals and track completion. For families with multiple children, each child has their own progress profile. The dashboard also shows AI-generated insights about your child's learning patterns and personalized recommendations for improvement.`,
    category: 'general',
    icon: BookOpen,
  },
  {
    id: 'offline-work',
    question: 'Does Orbit Learn work offline?',
    answer: `Orbit Learn requires an internet connection for AI-powered features like lesson generation, quiz creation, and interacting with Ollie. However, previously generated flashcards and study materials can be downloaded as PDFs for offline review. We recommend having a stable internet connection for the best experience, as the AI personalization happens in real-time. The platform works on any modern web browser (Chrome, Safari, Firefox, Edge) on desktop, tablet, or mobile devices. A dedicated mobile app for iOS and Android is coming soon with improved offline capabilities.`,
    category: 'general',
    icon: Rocket,
  },
  {
    id: 'getting-started',
    question: 'How do I get started with Orbit Learn?',
    answer: `Getting started with Orbit Learn takes less than 5 minutes. First, create a free parent account with your email. Next, add your child's profile with their name, age, and grade level—this helps Ollie personalize content appropriately. Then upload any learning material (photo of a worksheet, PDF, or typed text), and Ollie will generate your first personalized lesson, flashcards, and quiz within seconds. No credit card is required for the free tier. You can explore all features with your 10 free monthly lessons before deciding to upgrade. Start your child's personalized AI learning journey at orbitlearn.app.`,
    category: 'general',
    icon: Rocket,
  },
];

// JSON-LD Schema for SEO/GEO
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqData.map(faq => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }))
};

// Breadcrumb Schema for navigation structure
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://orbitlearn.app"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "FAQ",
      "item": "https://orbitlearn.app/faq"
    }
  ]
};

// Single FAQ Item Component
const FAQItem = ({ faq, isOpen, onToggle, index }) => {
  const IconComponent = faq.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="group"
    >
      <div
        className={`
          bg-white rounded-2xl border-3 border-black overflow-hidden
          transition-all duration-300
          ${isOpen
            ? 'shadow-[6px_6px_0px_0px_rgba(65,105,225,0.5)]'
            : 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px]'
          }
        `}
      >
        {/* Question Header */}
        <button
          onClick={onToggle}
          className="w-full px-5 py-4 md:px-6 md:py-5 flex items-center gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-nanobanana-blue focus-visible:ring-offset-2 rounded-t-2xl"
          aria-expanded={isOpen}
        >
          {/* Icon */}
          <div
            className={`
              w-10 h-10 md:w-12 md:h-12 rounded-xl border-2 border-black flex-shrink-0
              flex items-center justify-center
              transition-all duration-300
              ${isOpen
                ? 'bg-nanobanana-blue text-white rotate-0'
                : 'bg-nanobanana-yellow text-black group-hover:rotate-[-5deg]'
              }
            `}
          >
            <IconComponent className="w-5 h-5 md:w-6 md:h-6" />
          </div>

          {/* Question Text */}
          <span className="flex-1 font-bold text-base md:text-lg text-gray-900 pr-2">
            {faq.question}
          </span>

          {/* Chevron */}
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className={`
              w-8 h-8 rounded-full border-2 border-black flex-shrink-0
              flex items-center justify-center
              transition-colors duration-300
              ${isOpen ? 'bg-nanobanana-blue text-white' : 'bg-gray-100 text-gray-600'}
            `}
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </button>

        {/* Answer Content */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 md:px-6 md:pb-6">
                <div className="h-px bg-gray-200 mb-4" />
                <p className="text-gray-600 leading-relaxed text-sm md:text-base pl-14 md:pl-16">
                  {faq.answer}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const FAQPage = () => {
  const [openId, setOpenId] = useState(null);
  const { lang } = useParams();
  const { t } = useTranslation(['landing', 'common']);

  // Ensure page starts at top
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const handleToggle = (id) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-nanobanana-yellow/5 to-white font-sans text-gray-900">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>FAQ - Frequently Asked Questions | Orbit Learn</title>
        <meta name="description" content="Find answers to common questions about Orbit Learn, the AI-powered educational platform for K-8 students. Learn about pricing, safety, features, and how to get started." />
        <meta name="keywords" content="Orbit Learn FAQ, AI tutor questions, kids learning app help, educational app FAQ, Orbit Learn pricing, is AI safe for kids, homeschool app questions" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/faq" />
        <meta property="og:title" content="FAQ - Frequently Asked Questions | Orbit Learn" />
        <meta property="og:description" content="Find answers to common questions about Orbit Learn, the AI-powered educational platform for K-8 students." />
        <meta property="og:site_name" content="Orbit Learn" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="FAQ - Frequently Asked Questions | Orbit Learn" />
        <meta name="twitter:description" content="Find answers to common questions about Orbit Learn, the AI-powered educational platform for K-8 students." />

        {/* Additional SEO */}
        <link rel="canonical" href="https://orbitlearn.app/faq" />
        <meta name="robots" content="index, follow" />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      {/* Navigation */}
      <motion.nav
        initial={{ y: -20, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="fixed top-4 md:top-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl"
      >
        <div className="flex justify-between items-center px-4 md:px-6 py-3 md:py-4 rounded-2xl md:rounded-[1.25rem] bg-white/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.15)] border-2 border-black/10">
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
              />
            </picture>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-2 md:gap-3">
            <LanguageSwitcher variant="icon" className="hidden sm:flex" />
            <Link
              to={`/${lang || 'en'}/login`}
              className="inline-flex items-center justify-center px-3 md:px-4 py-2 md:py-2.5 font-bold text-gray-700 hover:text-nanobanana-blue transition-colors rounded-xl hover:bg-black/5 text-sm md:text-base"
            >
              {t('common:nav.login', 'Sign In')}
            </Link>
            <Link
              to={`/${lang || 'en'}/onboarding`}
              className="inline-flex items-center justify-center bg-nanobanana-blue text-white px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl font-bold text-sm md:text-base border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              {t('hero.cta', 'Get Started')}
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <header className="relative pt-32 md:pt-40 pb-12 md:pb-16 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ y: [-10, 10, -10], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-24 left-[8%] w-20 h-20 bg-nanobanana-yellow/40 rounded-full blur-2xl"
          />
          <motion.div
            animate={{ y: [10, -10, 10], rotate: [0, -5, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
            className="absolute top-40 right-[12%] w-28 h-28 bg-nanobanana-blue/30 rounded-full blur-2xl"
          />
          <motion.div
            animate={{ y: [-8, 12, -8] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-20 left-[20%] w-16 h-16 bg-nanobanana-green/30 rounded-full blur-2xl"
          />
        </div>

        <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-nanobanana-yellow px-4 py-2 rounded-full border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] mb-6"
          >
            <HelpCircle className="w-5 h-5" />
            <span className="font-bold text-sm">Help Center</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black font-comic mb-4 leading-tight"
          >
            <span className="text-gray-900">Frequently Asked </span>
            <span className="relative inline-block">
              <span className="text-nanobanana-blue">Questions</span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="absolute -bottom-1 left-0 w-full h-3 bg-nanobanana-yellow/50 -z-10 origin-left"
              />
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto"
          >
            Everything you need to know about Orbit Learn, your child's AI-powered learning companion.
          </motion.p>
        </div>
      </header>

      {/* FAQ Section */}
      <main className="pb-16 md:pb-24">
        <div className="max-w-3xl mx-auto px-6 md:px-8">
          {/* FAQ List */}
          <div className="space-y-4">
            {faqData.map((faq, index) => (
              <FAQItem
                key={faq.id}
                faq={faq}
                isOpen={openId === faq.id}
                onToggle={() => handleToggle(faq.id)}
                index={index}
              />
            ))}
          </div>

          {/* Still have questions CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 md:mt-16 text-center"
          >
            <div className="bg-gradient-to-r from-nanobanana-blue to-purple-600 rounded-2xl md:rounded-3xl p-8 md:p-10 border-3 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <motion.div
                animate={{ y: [-3, 3, -3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.3)] mb-4"
              >
                <MessageCircle className="w-8 h-8 text-nanobanana-blue" />
              </motion.div>

              <h2 className="text-2xl md:text-3xl font-black font-comic text-white mb-3">
                Still have questions?
              </h2>
              <p className="text-white/80 mb-6 max-w-md mx-auto">
                Can't find what you're looking for? Our friendly support team is here to help!
              </p>

              <Link
                to={`/${lang || 'en'}/contact`}
                className="inline-flex items-center gap-2 bg-white text-gray-900 px-6 py-3 rounded-xl font-bold border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.3)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:translate-y-[-2px] transition-all"
              >
                Contact Support
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
};

export default FAQPage;
