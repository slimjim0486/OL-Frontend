import React, { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Wand2,
  GraduationCap,
  FileText,
  Camera,
  Youtube,
  BookOpen,
  FileSpreadsheet,
  Image,
  Brain,
  MessageCircle,
  BarChart3,
  Shield,
  Clock,
  Sparkles,
  CheckCircle,
  ChevronDown,
  Play,
  Layers,
  Target,
  Zap
} from 'lucide-react';

// JSON-LD Schema for SEO
const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://orbitlearn.app" },
    { "@type": "ListItem", "position": 2, "name": "How It Works", "item": "https://orbitlearn.app/how-it-works" }
  ]
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Use Orbit Learn for Personalized Education",
  "description": "Learn how Orbit Learn transforms any educational content into personalized lessons, quizzes, and flashcards for students.",
  "step": [
    {
      "@type": "HowToStep",
      "name": "Upload Your Content",
      "text": "Upload any educational material - PDFs, photos of worksheets, textbooks, or even YouTube videos. Our system accepts content from any curriculum or source.",
      "position": 1
    },
    {
      "@type": "HowToStep",
      "name": "AI Creates Learning Materials",
      "text": "Our AI analyzes the content and generates personalized study guides, interactive quizzes, and flashcards tailored to your child's age and learning style.",
      "position": 2
    },
    {
      "@type": "HowToStep",
      "name": "Children Learn Interactively",
      "text": "Kids engage with beautifully designed lessons and get help from Ollie, our AI tutor who adapts explanations in real-time to how they learn best.",
      "position": 3
    }
  ]
};

// Reusable animated section wrapper
const AnimatedSection = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Process step component - larger, more detailed version
const ProcessStep = ({ number, icon: Icon, title, description, details, color, isLast }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const colors = {
    blue: { bg: 'bg-nanobanana-blue', light: 'bg-blue-50', text: 'text-nanobanana-blue', border: 'border-blue-200' },
    purple: { bg: 'bg-purple-600', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    green: { bg: 'bg-nanobanana-green', light: 'bg-green-50', text: 'text-nanobanana-green', border: 'border-green-200' },
  };
  const c = colors[color] || colors.blue;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: number * 0.15 }}
      className="relative"
    >
      {/* Connector line */}
      {!isLast && (
        <div className="hidden lg:block absolute top-24 left-1/2 w-0.5 h-[calc(100%-6rem)] bg-gradient-to-b from-gray-200 to-transparent" />
      )}

      <div className="flex flex-col lg:flex-row items-start gap-8">
        {/* Number and icon */}
        <div className="flex-shrink-0 flex flex-col items-center">
          <div className={`w-20 h-20 ${c.bg} rounded-2xl flex items-center justify-center shadow-lg mb-4`}>
            <Icon className="w-10 h-10 text-white" />
          </div>
          <div className={`w-10 h-10 ${c.light} rounded-full flex items-center justify-center border-2 ${c.border}`}>
            <span className={`text-lg font-bold ${c.text}`}>{number}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 pb-16 lg:pb-24">
          <h3 className="text-2xl md:text-3xl font-display font-bold text-gray-900 mb-4">{title}</h3>
          <p className="text-lg text-gray-600 mb-6 leading-relaxed">{description}</p>

          {/* Detail cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {details.map((detail, idx) => (
              <div key={idx} className={`flex items-start gap-3 p-4 ${c.light} rounded-xl`}>
                <CheckCircle className={`w-5 h-5 ${c.text} flex-shrink-0 mt-0.5`} />
                <span className="text-gray-700">{detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Content type card
const ContentTypeCard = ({ icon: Icon, title, description, examples }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.4 }}
      className="group bg-white rounded-2xl p-6 border border-gray-200 hover:border-nanobanana-blue/50 hover:shadow-lg transition-all duration-300"
    >
      <div className="w-12 h-12 bg-nanobanana-blue/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-nanobanana-blue/20 transition-colors">
        <Icon className="w-6 h-6 text-nanobanana-blue" />
      </div>
      <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
      <p className="text-gray-600 text-sm mb-3">{description}</p>
      <div className="flex flex-wrap gap-2">
        {examples.map((ex, idx) => (
          <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
            {ex}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

// Output type card
const OutputCard = ({ icon: Icon, title, description, color }) => {
  const colors = {
    yellow: { bg: 'bg-nanobanana-yellow/20', icon: 'text-yellow-600' },
    blue: { bg: 'bg-nanobanana-blue/10', icon: 'text-nanobanana-blue' },
    green: { bg: 'bg-nanobanana-green/10', icon: 'text-nanobanana-green' },
    purple: { bg: 'bg-purple-100', icon: 'text-purple-600' },
  };
  const c = colors[color] || colors.blue;

  return (
    <div className="text-center">
      <div className={`w-16 h-16 ${c.bg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className={`w-8 h-8 ${c.icon}`} />
      </div>
      <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
};

// FAQ Item
const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        onClick={onClick}
        className="w-full py-6 flex items-center justify-between text-left hover:text-nanobanana-blue transition-colors"
      >
        <span className="text-lg font-semibold text-gray-900 pr-8">{question}</span>
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="pb-6 text-gray-600 leading-relaxed">{answer}</p>
      </motion.div>
    </div>
  );
};

const HowItWorksPage = () => {
  const { lang } = useParams();
  const [openFAQ, setOpenFAQ] = React.useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  const processSteps = [
    {
      number: 1,
      icon: Upload,
      title: "Upload Any Educational Content",
      description: "Share whatever learning materials you have—homework, textbooks, worksheets, or even educational videos. Our system handles it all.",
      details: [
        "PDFs, images, and document scans",
        "Photos of worksheets or textbook pages",
        "YouTube educational videos",
        "Any curriculum: IB, British, American, CBSE & more"
      ],
      color: 'blue'
    },
    {
      number: 2,
      icon: Wand2,
      title: "AI Creates Personalized Materials",
      description: "Within minutes, our AI analyzes the content and generates learning materials perfectly suited to your child's age, grade level, and learning style.",
      details: [
        "Beautiful, illustrated study guides",
        "Interactive quizzes with instant feedback",
        "Flashcards for effective memorization",
        "Age-appropriate language and examples"
      ],
      color: 'purple'
    },
    {
      number: 3,
      icon: GraduationCap,
      title: "Children Learn & Parents Track",
      description: "Kids engage with colorful, interactive lessons while you monitor their progress. Our AI tutor Ollie is always there to help explain concepts.",
      details: [
        "Ollie adapts explanations in real-time",
        "Progress dashboard for parents",
        "Safe, ad-free learning environment",
        "Works on any device—tablet, phone, or computer"
      ],
      color: 'green'
    }
  ];

  const contentTypes = [
    { icon: FileText, title: "PDFs & Documents", description: "Upload any PDF—worksheets, study guides, or curriculum documents", examples: ["Homework sheets", "Study guides", "Curriculum PDFs"] },
    { icon: Camera, title: "Photos & Scans", description: "Snap a photo of any page from a textbook or worksheet", examples: ["Textbook pages", "Handwritten notes", "Workbook exercises"] },
    { icon: Youtube, title: "YouTube Videos", description: "Paste a link to any educational YouTube video", examples: ["Khan Academy", "Crash Course", "Educational channels"] },
    { icon: BookOpen, title: "Textbook Content", description: "Upload chapters or sections from any textbook", examples: ["Math chapters", "Science units", "History sections"] },
    { icon: FileSpreadsheet, title: "Worksheets", description: "Any worksheet format—practice problems, exercises, activities", examples: ["Practice sheets", "Exercise sets", "Activity pages"] },
    { icon: Image, title: "Diagrams & Charts", description: "Visual content like diagrams, charts, and infographics", examples: ["Science diagrams", "Math charts", "Visual aids"] },
  ];

  const outputs = [
    { icon: BookOpen, title: "Study Guides", description: "Beautifully formatted lessons with key concepts highlighted", color: 'blue' },
    { icon: Target, title: "Interactive Quizzes", description: "Engaging questions with instant feedback and explanations", color: 'green' },
    { icon: Layers, title: "Flashcards", description: "Perfect for memorization with spaced repetition", color: 'yellow' },
    { icon: MessageCircle, title: "AI Tutor Ollie", description: "24/7 help that adapts to how your child learns", color: 'purple' },
  ];

  const faqs = [
    {
      question: "How long does it take to create learning materials?",
      answer: "Most content is processed within 1-3 minutes. Longer documents or videos may take a bit more time, but you'll see a progress indicator and be notified when it's ready."
    },
    {
      question: "What age groups does Orbit Learn support?",
      answer: "Orbit Learn is designed for students of all ages, from Pre-K through 12th grade. Our AI automatically adjusts the language complexity, examples, and teaching style based on your child's age and grade level."
    },
    {
      question: "Can I use content from any curriculum?",
      answer: "Yes! We support content from any curriculum including IB (International Baccalaureate), British National Curriculum, American Common Core, Indian CBSE/ICSE, and more. The AI adapts its approach based on your curriculum choice."
    },
    {
      question: "Is my child's data safe?",
      answer: "Absolutely. We're COPPA and GDPR compliant. We never sell data, don't show ads, and parents have full control over all information. Children can only access the platform through parent-managed accounts."
    },
    {
      question: "Can multiple children use one account?",
      answer: "Yes! Depending on your plan, you can add multiple child profiles. Each child gets their own personalized experience, and you can track each child's progress separately from your parent dashboard."
    },
    {
      question: "What if my child gets stuck on a concept?",
      answer: "That's where Ollie shines! Our AI tutor can explain concepts in multiple ways, provide additional examples, break down problems step-by-step, and adapt to your child's learning style until they understand."
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* SEO */}
      <Helmet>
        <title>How Orbit Learn Works | AI-Powered Personalized Learning</title>
        <meta name="description" content="Discover how Orbit Learn transforms any educational content into personalized lessons, quizzes, and flashcards. Upload worksheets, textbooks, or videos and watch AI create engaging learning materials for your child." />
        <meta name="keywords" content="how Orbit Learn works, AI learning platform, personalized education, upload worksheets, create flashcards, AI tutor for kids" />

        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/how-it-works" />
        <meta property="og:title" content="How Orbit Learn Works | Transform Any Content into Learning" />
        <meta property="og:description" content="Upload any educational content and watch AI create personalized lessons, quizzes, and flashcards for your child." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="How Orbit Learn Works" />
        <meta name="twitter:description" content="Transform any educational content into personalized learning materials with AI." />

        <link rel="canonical" href="https://orbitlearn.app/how-it-works" />
        <meta name="robots" content="index, follow" />

        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>
      </Helmet>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              to={`/${lang || 'en'}`}
              className="flex items-center gap-3 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back to Home</span>
            </Link>
            <Link to={`/${lang || 'en'}`} className="flex items-center">
              <img src="/assets/images/optimized/logo-160.png" alt="Orbit Learn" className="h-10 w-auto" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section ref={heroRef} className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 to-white" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="relative max-w-5xl mx-auto px-6 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-nanobanana-blue/10 text-nanobanana-blue px-4 py-2 rounded-full text-sm font-semibold mb-6"
          >
            <Play className="w-4 h-4" />
            See It In Action
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-gray-900 mb-8 leading-[1.1] tracking-tight"
          >
            Upload Anything,{' '}
            <span className="relative inline-block">
              <span className="relative z-10">Learn Everything</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="absolute bottom-2 left-0 w-full h-4 bg-nanobanana-green/50 -z-0 origin-left"
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-light mb-10"
          >
            Transform worksheets, textbooks, and videos into personalized lessons your child will love.
            Three simple steps. Infinite learning possibilities.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to={`/${lang || 'en'}/onboarding`}
              className="inline-flex items-center gap-3 px-8 py-4 bg-nanobanana-blue text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors group shadow-lg shadow-nanobanana-blue/25"
            >
              Try It Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#process"
              className="inline-flex items-center gap-2 px-6 py-4 text-gray-600 font-medium hover:text-gray-900 transition-colors"
            >
              See how it works
              <ChevronDown className="w-4 h-4" />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* 3-Step Process */}
      <section id="process" className="py-24 scroll-mt-20">
        <div className="max-w-4xl mx-auto px-6">
          <AnimatedSection className="text-center mb-20">
            <span className="text-nanobanana-blue font-semibold text-sm tracking-wide uppercase mb-4 block">
              Simple Process
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Three Steps to Better Learning
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              No complicated setup. No learning curve. Just upload, and let AI do the rest.
            </p>
          </AnimatedSection>

          <div className="space-y-8">
            {processSteps.map((step, index) => (
              <ProcessStep
                key={step.number}
                {...step}
                isLast={index === processSteps.length - 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* What You Can Upload */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <span className="text-purple-600 font-semibold text-sm tracking-wide uppercase mb-4 block">
              Flexible Input
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Upload Almost Anything
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Whatever educational content you have, we can transform it.
              No special formatting required.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contentTypes.map((type, index) => (
              <ContentTypeCard key={index} {...type} />
            ))}
          </div>
        </div>
      </section>

      {/* What Gets Created */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <span className="text-nanobanana-green font-semibold text-sm tracking-wide uppercase mb-4 block">
              AI-Generated Materials
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              What Your Child Gets
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every upload becomes a complete learning experience with multiple ways to engage.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {outputs.map((output, index) => (
              <AnimatedSection key={index} delay={index * 0.1}>
                <OutputCard {...output} />
              </AnimatedSection>
            ))}
          </div>

          {/* Feature highlight */}
          <AnimatedSection className="mt-20">
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    <Sparkles className="w-4 h-4" />
                    Meet Ollie
                  </div>
                  <h3 className="text-3xl font-display font-bold text-gray-900 mb-4">
                    An AI Tutor That Actually Understands
                  </h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Ollie isn't just a chatbot. It's an AI tutor that reads the lesson material,
                    understands your child's questions in context, and explains concepts in ways
                    that click—adapting in real-time to how they learn best.
                  </p>
                  <ul className="space-y-3">
                    {[
                      "Explains concepts multiple ways until it clicks",
                      "Answers questions about the specific lesson",
                      "Provides hints instead of just giving answers",
                      "Safe, filtered conversations—always educational"
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative">
                  <div className="bg-white rounded-2xl p-6 shadow-xl">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="bg-gray-100 rounded-2xl rounded-tl-none p-4">
                        <p className="text-gray-700 text-sm">"I don't understand why we need to find a common denominator..."</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 flex-row-reverse">
                      <div className="w-10 h-10 bg-nanobanana-yellow rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🦉</span>
                      </div>
                      <div className="bg-purple-100 rounded-2xl rounded-tr-none p-4">
                        <p className="text-gray-700 text-sm">"Great question! Think of it like pizza slices. If one pizza is cut into 4 pieces and another into 8, we need to make them the same size to add them fairly..."</p>
                      </div>
                    </div>
                  </div>
                  {/* Decorative */}
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-nanobanana-yellow/30 rounded-full blur-2xl" />
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Parent Dashboard */}
      <section className="py-24 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <span className="text-nanobanana-yellow font-semibold text-sm tracking-wide uppercase mb-4 block">
              For Parents
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
              Stay in the Loop
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Track progress, see what they're learning, and know they're safe—all from your dashboard.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: BarChart3, title: "Progress Tracking", description: "See lessons completed, quiz scores, and time spent learning. Weekly progress reports delivered to your inbox." },
              { icon: Shield, title: "Complete Safety", description: "COPPA compliant. No ads. No data selling. All AI interactions are filtered and educational." },
              { icon: Clock, title: "Time Saved", description: "Parents report saving 5+ hours weekly on homework help. Let AI handle the explanations." },
            ].map((item, index) => (
              <AnimatedSection key={index} delay={index * 0.1}>
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <item.icon className="w-8 h-8 text-nanobanana-yellow" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-gray-400">{item.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum Support */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <span className="text-nanobanana-blue font-semibold text-sm tracking-wide uppercase mb-4 block">
              Global Compatibility
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Works With Your Curriculum
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Whether you're following IB, British, American, or other curricula—our AI adapts.
            </p>
          </AnimatedSection>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              "IB Primary Years Programme",
              "British National Curriculum",
              "American Common Core",
              "Indian CBSE",
              "Indian ICSE",
              "UAE MOE Curriculum"
            ].map((curriculum, index) => (
              <AnimatedSection key={index} delay={index * 0.05}>
                <div className="flex items-center gap-3 bg-gray-50 px-6 py-4 rounded-xl border border-gray-200">
                  <CheckCircle className="w-5 h-5 text-nanobanana-green" />
                  <span className="font-medium text-gray-700">{curriculum}</span>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-3xl mx-auto px-6">
          <AnimatedSection className="text-center mb-16">
            <span className="text-purple-600 font-semibold text-sm tracking-wide uppercase mb-4 block">
              Questions?
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Frequently Asked
            </h2>
          </AnimatedSection>

          <AnimatedSection>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-200">
              {faqs.map((faq, index) => (
                <FAQItem
                  key={index}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={openFAQ === index}
                  onClick={() => setOpenFAQ(openFAQ === index ? -1 : index)}
                />
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <AnimatedSection>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Ready to Transform Learning?
            </h2>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Join thousands of families who've discovered a better way to help their kids learn.
              Start free—no credit card required.
            </p>
            <Link
              to={`/${lang || 'en'}/onboarding`}
              className="inline-flex items-center gap-3 px-10 py-5 bg-nanobanana-blue text-white text-lg font-semibold rounded-xl hover:bg-blue-700 transition-colors group shadow-lg shadow-nanobanana-blue/25"
            >
              <Zap className="w-6 h-6" />
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="mt-6 text-gray-500 text-sm">
              Free plan includes 10 lessons per month. Upgrade anytime.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <span>&copy; {new Date().getFullYear()} Orbit Learn.</span>
              <span>All rights reserved.</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link to={`/${lang || 'en'}/privacy-policy`} className="text-gray-500 hover:text-gray-900 transition-colors">
                Privacy Policy
              </Link>
              <Link to={`/${lang || 'en'}/terms`} className="text-gray-500 hover:text-gray-900 transition-colors">
                Terms of Service
              </Link>
              <Link to={`/${lang || 'en'}/coppa`} className="text-gray-500 hover:text-gray-900 transition-colors">
                COPPA Compliance
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HowItWorksPage;
