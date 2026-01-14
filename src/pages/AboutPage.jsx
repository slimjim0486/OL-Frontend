import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Sparkles, Heart, Shield, Rocket, BookOpen, Users } from 'lucide-react';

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

const AboutPage = () => {
  const values = [
    {
      icon: Heart,
      title: 'Child-First Design',
      description: 'Every feature is crafted with children\'s safety, engagement, and learning outcomes as the top priority.',
      color: 'text-pink-500',
      bg: 'bg-pink-50',
    },
    {
      icon: Sparkles,
      title: 'AI for Good',
      description: 'We use AI responsibly to create personalized, engaging educational experiences while protecting privacy.',
      color: 'text-purple-500',
      bg: 'bg-purple-50',
    },
    {
      icon: Shield,
      title: 'Privacy & Safety',
      description: 'COPPA compliant with strict data protection. Parents have full control over their children\'s information.',
      color: 'text-green-500',
      bg: 'bg-green-50',
    },
    {
      icon: Rocket,
      title: 'Learning Should Be Fun',
      description: 'Education doesn\'t have to be boring. We make learning an adventure that kids actually want to go on.',
      color: 'text-blue-500',
      bg: 'bg-blue-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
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

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Making Learning an Adventure
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Orbit Learn transforms any educational content into personalized, engaging learning experiences
              that help K-8 students thrive. Powered by AI, designed for kids, trusted by parents.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-gray-600 text-lg mb-4">
                We believe every child deserves access to personalized, engaging education that meets them
                where they are. Traditional one-size-fits-all approaches leave too many kids behind or bored.
              </p>
              <p className="text-gray-600 text-lg mb-4">
                Orbit Learn uses the power of AI to transform any educational material - textbooks, worksheets,
                notes - into interactive lessons, quizzes, and flashcards tailored to each child's age,
                interests, and learning style.
              </p>
              <p className="text-gray-600 text-lg">
                Whether it's making fractions fun for a visual learner or helping an eager reader dive deeper
                into science, we're here to make learning an adventure every child wants to go on.
              </p>
            </div>
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-64 h-64 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center">
                  <BookOpen className="w-24 h-24 text-blue-600" />
                </div>
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-8 h-8 text-yellow-900" />
                </div>
                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-pink-400 rounded-2xl flex items-center justify-center shadow-lg">
                  <Heart className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">What We Stand For</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 ${value.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <value.icon className={`w-6 h-6 ${value.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Brief */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">How It Works</h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto mb-12">
            Parents upload educational content, our AI transforms it into engaging lessons,
            and children learn through interactive study guides, quizzes, and flashcards -
            all while parents track progress from their dashboard.
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Upload Content</h3>
              <p className="text-gray-600 text-sm">Parents add educational materials from school or anywhere else</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-600">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Magic</h3>
              <p className="text-gray-600 text-sm">Our AI creates personalized, age-appropriate learning materials</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-pink-600">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Kids Learn</h3>
              <p className="text-gray-600 text-sm">Children enjoy interactive lessons while parents track progress</p>
            </div>
          </div>
          <div className="mt-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
            >
              Get Started Free
              <Rocket className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Built by Parents, for Parents</h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto mb-8">
            Orbit Learn was created by parents and educators who understand the challenges of helping
            kids learn in today's world. We're committed to building tools that actually work for
            real families.
          </p>
          <div className="inline-flex items-center gap-3 bg-white rounded-full px-6 py-3 shadow-sm">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="text-gray-600">Questions? We'd love to hear from you.</span>
            <Link to="/contact" className="text-blue-600 font-medium hover:underline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Orbit Learn. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy-policy" className="hover:text-gray-700">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-700">Terms of Service</Link>
            <Link to="/coppa" className="hover:text-gray-700">COPPA Compliance</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;
