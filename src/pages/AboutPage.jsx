import React, { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Shield,
  Rocket,
  BookOpen,
  Users,
  Upload,
  Wand2,
  GraduationCap,
  ArrowRight,
  CheckCircle,
  Quote
} from 'lucide-react';

// JSON-LD BreadcrumbList Schema for SEO/GEO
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
      "name": "About",
      "item": "https://orbitlearn.app/about"
    }
  ]
};

// JSON-LD FAQ Schema for SEO/GEO - Trust & Company FAQs
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Who founded Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn was founded by parents and educators who experienced firsthand the challenges of helping children learn effectively in today's world. Our founding team combines expertise in education technology, child development, and AI to create a platform that truly serves families. We're based in the UAE and serve families across the Gulf region and beyond, with a mission to make personalized education accessible to every child."
      }
    },
    {
      "@type": "Question",
      "name": "What is Orbit Learn's mission?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our mission is to make education personalized and engaging for every K-8 student. We believe traditional one-size-fits-all education leaves too many kids behind or bored. Orbit Learn uses AI to transform any educational material—textbooks, worksheets, notes—into interactive lessons, quizzes, and flashcards tailored to each child's age, interests, and learning style. We're here to make learning an adventure every child wants to go on."
      }
    },
    {
      "@type": "Question",
      "name": "Is Orbit Learn COPPA compliant?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn is fully COPPA (Children's Online Privacy Protection Act) compliant. We never collect personal information from children without verifiable parental consent. Parents have complete control over their children's accounts, including the ability to review, modify, or delete any data. We don't display third-party advertising, don't sell user data, and implement strict content filtering to ensure all AI-generated material is age-appropriate and safe."
      }
    },
    {
      "@type": "Question",
      "name": "Is Orbit Learn GDPR compliant?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn complies with GDPR (General Data Protection Regulation) for our European users. We provide full transparency about data collection and processing, support data portability requests, honor the right to be forgotten, and implement privacy by design principles. Users can request a complete export of their data or permanent deletion at any time through their account settings or by contacting our support team."
      }
    },
    {
      "@type": "Question",
      "name": "Does Orbit Learn comply with UAE data protection laws?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes, Orbit Learn complies with the UAE Personal Data Protection Law (PDPL) and all applicable data protection regulations in the Gulf region. As a UAE-based company, we take regional compliance seriously. We implement appropriate technical and organizational measures to protect personal data, provide clear privacy notices in both English and Arabic, and ensure data is processed lawfully, fairly, and transparently."
      }
    },
    {
      "@type": "Question",
      "name": "How does Orbit Learn protect children's privacy?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Protecting children's privacy is our top priority. We use bank-level encryption (AES-256) for all data storage and secure HTTPS connections for transfers. Children can only access the platform through parent-managed accounts. We don't collect unnecessary personal information, don't allow children to communicate with strangers, and all AI interactions are filtered for safety. Parents can monitor all activity, set usage limits, and delete data at any time through their dashboard."
      }
    },
    {
      "@type": "Question",
      "name": "Does Orbit Learn sell user data?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No, absolutely not. Orbit Learn never sells, rents, or shares user data with third parties for marketing or advertising purposes. Your family's information stays private. We only use data to provide and improve our educational services. We don't display third-party advertisements in our app, and we don't use children's data to train AI models. Your trust is more valuable to us than any data monetization scheme."
      }
    },
    {
      "@type": "Question",
      "name": "Is AI safe for children's education?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "When implemented responsibly like at Orbit Learn, AI is both safe and beneficial for children's education. Our AI is specifically designed for educational content only—it cannot access inappropriate topics or generate harmful content. All AI outputs pass through multiple safety filters before reaching children. Parents can review all AI-generated content and interactions. We use AI to personalize learning, not to replace human guidance. Our approach follows 'AI for Good' principles with child safety as the foundation."
      }
    },
    {
      "@type": "Question",
      "name": "What makes Orbit Learn different from other learning apps?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Orbit Learn stands out in three key ways: First, we work with YOUR content—upload any worksheet, textbook, or curriculum and our AI transforms it into engaging lessons, unlike apps with fixed content libraries. Second, our AI tutor Ollie adapts in real-time to each child's responses, adjusting difficulty and explanations instantly. Third, we're built by parents for parents, with a genuine focus on privacy, safety, and educational outcomes rather than engagement metrics or ad revenue."
      }
    },
    {
      "@type": "Question",
      "name": "How can I contact Orbit Learn?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We'd love to hear from you! For general inquiries, email us at hello@orbitlearn.com. For technical support, reach us at support@orbitlearn.com—we typically respond within 24 hours. For partnership opportunities or press inquiries, contact partnerships@orbitlearn.com. You can also reach us through the Contact page on our website or through our social media channels on Instagram, Facebook, and Twitter @orbitlearn."
      }
    }
  ]
};

// Animated counter component
const AnimatedNumber = ({ value, suffix = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.span
      ref={ref}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : {}}
      className="tabular-nums"
    >
      {isInView ? value : '0'}{suffix}
    </motion.span>
  );
};

// Value card component with hover effects
const ValueCard = ({ icon: Icon, title, description, index, accentColor }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const colors = {
    pink: { bg: 'bg-pink-50', border: 'border-pink-200', icon: 'text-pink-600', hover: 'hover:border-pink-400' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-200', icon: 'text-purple-600', hover: 'hover:border-purple-400' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', icon: 'text-emerald-600', hover: 'hover:border-emerald-400' },
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'text-blue-600', hover: 'hover:border-blue-400' },
  };

  const color = colors[accentColor] || colors.blue;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`group relative bg-white rounded-2xl p-8 border-2 ${color.border} ${color.hover} transition-all duration-300 hover:shadow-lg`}
    >
      {/* Subtle gradient overlay on hover */}
      <div className={`absolute inset-0 ${color.bg} opacity-0 group-hover:opacity-50 rounded-2xl transition-opacity duration-300`} />

      <div className="relative z-10">
        <div className={`w-14 h-14 ${color.bg} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-7 h-7 ${color.icon}`} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3 font-display">{title}</h3>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
};

// Process step component
const ProcessStep = ({ number, title, description, icon: Icon, isLast }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const colors = ['bg-nanobanana-blue', 'bg-purple-600', 'bg-nanobanana-green'];
  const bgColor = colors[number - 1] || colors[0];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: number * 0.15 }}
      className="relative"
    >
      <div className="flex flex-col items-center text-center">
        {/* Number badge */}
        <div className={`w-16 h-16 ${bgColor} rounded-2xl flex items-center justify-center mb-5 shadow-lg`}>
          <Icon className="w-8 h-8 text-white" />
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm max-w-[200px]">{description}</p>
      </div>

      {/* Connector line */}
      {!isLast && (
        <div className="hidden md:block absolute top-8 left-[calc(50%+40px)] w-[calc(100%-80px)] h-0.5 bg-gradient-to-r from-gray-300 to-gray-200" />
      )}
    </motion.div>
  );
};

const AboutPage = () => {
  const { lang } = useParams();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  const values = [
    {
      icon: Heart,
      title: 'Child-First Design',
      description: 'Every feature is crafted with children\'s safety, engagement, and learning outcomes as the top priority. We never compromise on what matters most.',
      accentColor: 'pink',
    },
    {
      icon: Sparkles,
      title: 'AI for Good',
      description: 'We use AI responsibly to create personalized, engaging educational experiences. Technology should enhance learning, not replace human connection.',
      accentColor: 'purple',
    },
    {
      icon: Shield,
      title: 'Privacy & Safety',
      description: 'COPPA and GDPR compliant with strict data protection. Parents have full visibility and control over their children\'s information at all times.',
      accentColor: 'emerald',
    },
    {
      icon: Rocket,
      title: 'Learning Should Be Fun',
      description: 'Education doesn\'t have to be boring. We transform any content into experiences that spark curiosity and make knowledge stick.',
      accentColor: 'blue',
    },
  ];

  const stats = [
    { value: '5+', label: 'Hours saved weekly', sublabel: 'per family on homework' },
    { value: '6', label: 'Curricula supported', sublabel: 'IB, British, American & more' },
    { value: 'K-8', label: 'Grade levels', sublabel: 'Ages 4-14 covered' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>About Orbit Learn | AI-Powered Personalized Learning for Kids</title>
        <meta name="description" content="Learn about Orbit Learn's mission to make education personalized and engaging for every child. AI-powered learning platform built by parents, for parents. COPPA compliant." />
        <meta name="keywords" content="about Orbit Learn, AI education company, kids learning platform, personalized education, child-first design, COPPA compliant" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/about" />
        <meta property="og:title" content="About Orbit Learn | AI-Powered Learning for Kids" />
        <meta property="og:description" content="Our mission is to make education personalized and engaging for every K-8 student." />
        <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="About Orbit Learn | AI-Powered Learning for Kids" />
        <meta name="twitter:description" content="Our mission is to make education personalized and engaging for every K-8 student." />

        <link rel="canonical" href="https://orbitlearn.app/about" />
        <meta name="robots" content="index, follow" />

        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      {/* Minimal Header */}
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
              <img
                src="/assets/images/optimized/logo-160.png"
                alt="Orbit Learn"
                className="h-10 w-auto"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Editorial Style */}
      <section ref={heroRef} className="relative pt-32 pb-20 overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white" />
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
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-nanobanana-blue/10 text-nanobanana-blue px-4 py-2 rounded-full text-sm font-semibold mb-6"
          >
            <BookOpen className="w-4 h-4" />
            Our Story
          </motion.div>

          {/* Main headline - large editorial typography */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-gray-900 mb-8 leading-[1.1] tracking-tight"
          >
            Making Learning{' '}
            <span className="relative inline-block">
              <span className="relative z-10">Personal</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="absolute bottom-2 left-0 w-full h-4 bg-nanobanana-yellow/60 -z-0 origin-left"
              />
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-light"
          >
            We transform any educational content into personalized learning experiences
            that help K-8 students thrive. Powered by AI, designed with care, trusted by families.
          </motion.p>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-2">
                  <AnimatedNumber value={stat.value} />
                </div>
                <div className="text-gray-900 font-semibold">{stat.label}</div>
                <div className="text-gray-500 text-sm">{stat.sublabel}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section - Split Layout */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left - Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-nanobanana-blue font-semibold text-sm tracking-wide uppercase mb-4 block">
                Our Mission
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-8 leading-tight">
                Every child deserves education that{' '}
                <span className="text-nanobanana-blue">meets them where they are</span>
              </h2>

              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  Traditional one-size-fits-all approaches leave too many kids behind—or bored.
                  We saw it in our own families and knew there had to be a better way.
                </p>
                <p>
                  Orbit Learn uses AI to transform any educational material—textbooks, worksheets,
                  notes—into interactive lessons, quizzes, and flashcards tailored to each child's
                  age, interests, and learning style.
                </p>
                <p>
                  Whether it's making fractions click for a visual learner or helping an eager
                  reader dive deeper into science, we're here to unlock every child's potential.
                </p>
              </div>
            </motion.div>

            {/* Right - Visual */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative bg-gradient-to-br from-nanobanana-blue/5 to-purple-50 rounded-3xl p-8 lg:p-12">
                {/* Quote */}
                <div className="relative">
                  <Quote className="w-12 h-12 text-nanobanana-blue/20 absolute -top-2 -left-2" />
                  <blockquote className="relative z-10 text-2xl md:text-3xl font-display text-gray-800 leading-relaxed pl-8">
                    "We built Orbit Learn because we believe learning should adapt to the child,
                    not the other way around."
                  </blockquote>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-nanobanana-blue rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">The Founding Team</div>
                      <div className="text-gray-500 text-sm">Parents & Educators</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-nanobanana-yellow/30 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-nanobanana-green/20 rounded-full blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-nanobanana-green font-semibold text-sm tracking-wide uppercase mb-4 block">
              Our Principles
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              What We Stand For
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              These aren't just values on a wall—they guide every feature we build
              and every decision we make.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <ValueCard key={value.title} {...value} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - Refined */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-purple-600 font-semibold text-sm tracking-wide uppercase mb-4 block">
              Simple Process
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Upload any educational content and watch it transform into
              personalized learning materials in minutes.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 md:gap-8">
            <ProcessStep
              number={1}
              icon={Upload}
              title="Upload Content"
              description="Parents add educational materials from school—worksheets, textbooks, or notes"
              isLast={false}
            />
            <ProcessStep
              number={2}
              icon={Wand2}
              title="AI Transforms"
              description="Our AI creates personalized lessons, quizzes, and flashcards instantly"
              isLast={false}
            />
            <ProcessStep
              number={3}
              icon={GraduationCap}
              title="Children Learn"
              description="Kids engage with interactive content while parents track their progress"
              isLast={true}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link
              to={`/${lang || 'en'}/onboarding`}
              className="inline-flex items-center gap-3 px-8 py-4 bg-nanobanana-blue text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors group shadow-lg shadow-nanobanana-blue/25"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-24 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-nanobanana-yellow font-semibold text-sm tracking-wide uppercase mb-4 block">
              Built Different
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">
              Built by Parents, for Parents
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              We understand the challenges of helping kids learn because we live them every day.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: 'COPPA & GDPR Compliant', description: 'Your family\'s data is protected by the highest standards.' },
              { icon: Heart, title: 'No Ads, No Data Sales', description: 'We make money from subscriptions, not from selling your information.' },
              { icon: CheckCircle, title: 'Real Support', description: 'Questions? Our team responds within 24 hours, usually faster.' },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <item.icon className="w-8 h-8 text-nanobanana-yellow" />
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.description}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-16 pt-16 border-t border-white/10 text-center"
          >
            <p className="text-gray-400 mb-6">Have questions? We'd love to hear from you.</p>
            <Link
              to={`/${lang || 'en'}/contact`}
              className="inline-flex items-center gap-2 text-nanobanana-yellow font-semibold hover:underline"
            >
              Contact Us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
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

export default AboutPage;
