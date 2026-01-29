import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Shield,
  Brain,
  Sparkles,
  GraduationCap,
  Users,
  Globe,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import { LandingFooter } from '../components/Landing';
import LanguageSwitcher from '../components/LanguageSwitcher';

// Glossary terms organized by category
const glossaryTerms = [
  // AI & Technology Terms
  {
    term: 'Adaptive Learning',
    definition: 'An educational approach that uses technology to automatically adjust the difficulty, pace, and content of lessons based on a student\'s performance and learning patterns. In Orbit Learn, adaptive learning means Ollie continuously monitors your child\'s responses and modifies content in real-time to ensure optimal challenge and engagement.',
    category: 'AI & Technology',
    related: ['Personalized Learning', 'AI Tutor', 'Machine Learning'],
  },
  {
    term: 'AI Tutor',
    definition: 'An artificial intelligence system designed to provide personalized educational instruction and support. Orbit Learn\'s AI tutor, Ollie, can answer questions, explain concepts, generate practice problems, and adapt teaching strategies based on each student\'s needs—available 24/7 without scheduling constraints.',
    category: 'AI & Technology',
    related: ['Ollie', 'Adaptive Learning', 'Personalized Learning'],
  },
  {
    term: 'Artificial Intelligence (AI)',
    definition: 'Computer systems designed to perform tasks that typically require human intelligence, such as understanding language, recognizing patterns, and making decisions. In education, AI enables personalized learning experiences by analyzing student data and adapting content accordingly.',
    category: 'AI & Technology',
    related: ['Machine Learning', 'AI Tutor', 'Natural Language Processing'],
  },
  {
    term: 'Content Generation',
    definition: 'The AI-powered process of automatically creating educational materials such as flashcards, quizzes, study guides, and lesson summaries from source content. Orbit Learn generates content in under 60 seconds from any uploaded material.',
    category: 'AI & Technology',
    related: ['Flashcards', 'Quiz', 'Study Guide'],
  },
  {
    term: 'Machine Learning',
    definition: 'A subset of artificial intelligence where computer systems improve their performance through experience without being explicitly programmed. In Orbit Learn, machine learning enables Ollie to better understand student needs and provide more effective tutoring over time.',
    category: 'AI & Technology',
    related: ['Artificial Intelligence', 'Adaptive Learning'],
  },
  {
    term: 'Natural Language Processing (NLP)',
    definition: 'AI technology that enables computers to understand, interpret, and respond to human language. NLP powers Ollie\'s ability to have natural conversations with students, understand their questions, and provide clear explanations.',
    category: 'AI & Technology',
    related: ['Artificial Intelligence', 'AI Tutor'],
  },

  // Education Terms
  {
    term: 'Active Recall',
    definition: 'A learning technique where students actively stimulate their memory to retrieve information rather than passively reviewing material. Orbit Learn\'s quizzes and flashcards are designed to promote active recall, which research shows significantly improves long-term retention.',
    category: 'Learning Science',
    related: ['Spaced Repetition', 'Flashcards', 'Quiz'],
  },
  {
    term: 'Curriculum',
    definition: 'The subjects, topics, and content taught at a school or in an educational program. Orbit Learn is curriculum-agnostic, meaning it works with any curriculum including Common Core, UK National Curriculum, UAE MOE standards, IB, and homeschool curricula.',
    category: 'Education',
    related: ['K-8', 'Standards-Aligned', 'Learning Objectives'],
  },
  {
    term: 'Differentiated Instruction',
    definition: 'A teaching approach that tailors instruction to meet individual students\' needs, learning styles, and abilities. AI-powered platforms like Orbit Learn automate differentiation by adjusting content difficulty, format, and pacing for each learner.',
    category: 'Education',
    related: ['Adaptive Learning', 'Personalized Learning'],
  },
  {
    term: 'Flashcards',
    definition: 'A study tool consisting of cards with a question or term on one side and the answer or definition on the other. Orbit Learn automatically generates 10-30 flashcards from any uploaded content, optimized for the student\'s grade level.',
    category: 'Education',
    related: ['Active Recall', 'Spaced Repetition', 'Study Guide'],
  },
  {
    term: 'Formative Assessment',
    definition: 'Ongoing evaluation during the learning process that provides feedback to improve student understanding. Orbit Learn\'s quizzes serve as formative assessments, identifying knowledge gaps and adapting content accordingly.',
    category: 'Education',
    related: ['Quiz', 'Progress Tracking', 'Mastery Learning'],
  },
  {
    term: 'K-8',
    definition: 'An educational designation covering Kindergarten through 8th grade, typically students ages 5-14. Orbit Learn serves K-8 students (including pre-K) with age-appropriate content that adapts to each grade level\'s standards and cognitive development.',
    category: 'Education',
    related: ['Curriculum', 'Grade Level', 'Age-Appropriate Content'],
  },
  {
    term: 'Learning Objectives',
    definition: 'Specific, measurable statements describing what students should know or be able to do after a lesson. Orbit Learn\'s AI identifies learning objectives from uploaded content and ensures generated materials align with these goals.',
    category: 'Education',
    related: ['Curriculum', 'Standards-Aligned', 'Mastery Learning'],
  },
  {
    term: 'Lesson Plan',
    definition: 'A teacher\'s detailed guide for instruction including objectives, activities, assessments, and timing. Orbit Learn\'s Teacher Portal generates complete lesson plans in under 60 seconds from any source material.',
    category: 'Education',
    related: ['Learning Objectives', 'Teacher Portal'],
  },
  {
    term: 'Mastery Learning',
    definition: 'An instructional approach where students must demonstrate proficiency in prerequisite concepts before advancing to new material. Orbit Learn tracks mastery levels by topic and ensures students build solid foundations.',
    category: 'Learning Science',
    related: ['Progress Tracking', 'Adaptive Learning', 'Formative Assessment'],
  },
  {
    term: 'Personalized Learning',
    definition: 'An educational approach where content, pace, and learning path are customized for each student\'s needs, interests, and abilities. Orbit Learn delivers personalized learning by analyzing each child\'s responses and adapting in real-time.',
    category: 'Education',
    related: ['Adaptive Learning', 'Differentiated Instruction', 'AI Tutor'],
  },
  {
    term: 'Quiz',
    definition: 'A short assessment used to measure student understanding of specific content. Orbit Learn generates 5-20 question quizzes with auto-generated answer keys, adapted to the student\'s grade level.',
    category: 'Education',
    related: ['Formative Assessment', 'Active Recall', 'Flashcards'],
  },
  {
    term: 'Spaced Repetition',
    definition: 'A learning technique that involves reviewing material at increasing intervals to optimize long-term retention. Orbit Learn\'s flashcard system uses spaced repetition principles to help students remember what they learn.',
    category: 'Learning Science',
    related: ['Active Recall', 'Flashcards', 'Mastery Learning'],
  },
  {
    term: 'Standards-Aligned',
    definition: 'Educational content that matches official learning standards such as Common Core, Next Generation Science Standards, or regional curriculum requirements. Orbit Learn can process standards-aligned content from any curriculum.',
    category: 'Education',
    related: ['Curriculum', 'Learning Objectives', 'K-8'],
  },
  {
    term: 'Study Guide',
    definition: 'A comprehensive document summarizing key concepts, vocabulary, and important information for a topic. Orbit Learn generates study guides that organize content with definitions, examples, and visual aids.',
    category: 'Education',
    related: ['Flashcards', 'Quiz', 'Content Generation'],
  },

  // Safety & Privacy Terms
  {
    term: 'Age-Appropriate Content',
    definition: 'Educational material specifically designed or filtered to be suitable for children of particular ages. Orbit Learn uses multi-layer AI safety filters to ensure all content is appropriate for K-8 students.',
    category: 'Safety & Privacy',
    related: ['Content Filtering', 'COPPA', 'Parental Controls'],
  },
  {
    term: 'Content Filtering',
    definition: 'Technology that screens and blocks inappropriate material from reaching users. Orbit Learn employs multiple layers of content filtering to ensure all AI-generated content is safe and educational.',
    category: 'Safety & Privacy',
    related: ['Age-Appropriate Content', 'COPPA'],
  },
  {
    term: 'COPPA (Children\'s Online Privacy Protection Act)',
    definition: 'A U.S. federal law that protects children under 13 online by requiring parental consent before collecting personal information and limiting data collection to what\'s necessary. Orbit Learn is fully COPPA compliant, with verified parental consent and comprehensive privacy protections.',
    category: 'Safety & Privacy',
    related: ['GDPR', 'PDPL', 'Parental Consent', 'Data Protection'],
  },
  {
    term: 'Data Encryption',
    definition: 'The process of converting information into a secure format that can only be read with the correct decryption key. Orbit Learn uses AES-256 encryption for data at rest and TLS/SSL encryption for data in transit.',
    category: 'Safety & Privacy',
    related: ['Data Protection', 'GDPR'],
  },
  {
    term: 'Data Protection',
    definition: 'Practices and policies that safeguard personal information from unauthorized access, use, or disclosure. Orbit Learn implements comprehensive data protection including encryption, access controls, and regular security audits.',
    category: 'Safety & Privacy',
    related: ['GDPR', 'COPPA', 'PDPL', 'Data Encryption'],
  },
  {
    term: 'FERPA (Family Educational Rights and Privacy Act)',
    definition: 'A U.S. federal law that protects the privacy of student education records. Schools using Orbit Learn\'s Teacher Portal benefit from FERPA-compliant handling of student data.',
    category: 'Safety & Privacy',
    related: ['COPPA', 'Data Protection', 'Teacher Portal'],
  },
  {
    term: 'GDPR (General Data Protection Regulation)',
    definition: 'European Union regulation protecting personal data and privacy. Orbit Learn complies with GDPR requirements including data minimization, right to deletion, and transparent privacy practices for EU users.',
    category: 'Safety & Privacy',
    related: ['COPPA', 'PDPL', 'Data Protection'],
  },
  {
    term: 'Parental Consent',
    definition: 'Permission obtained from a parent or guardian before collecting personal information from children under 13, as required by COPPA. Orbit Learn offers multiple verification methods including credit card verification and knowledge-based authentication.',
    category: 'Safety & Privacy',
    related: ['COPPA', 'Parental Controls', 'Parent Dashboard'],
  },
  {
    term: 'Parental Controls',
    definition: 'Features that allow parents to monitor and restrict their child\'s online activity. Orbit Learn\'s Parent Dashboard provides comprehensive controls including activity monitoring, screen time limits, and content review.',
    category: 'Safety & Privacy',
    related: ['Parent Dashboard', 'Parental Consent', 'COPPA'],
  },
  {
    term: 'PDPL (Personal Data Protection Law)',
    definition: 'The UAE\'s federal data protection law (Federal Decree-Law No. 45 of 2021) governing how personal data is collected, processed, and stored. Orbit Learn complies with PDPL requirements for UAE users, including data residency in the Middle East region.',
    category: 'Safety & Privacy',
    related: ['GDPR', 'COPPA', 'Data Protection'],
  },

  // Orbit Learn Specific Terms
  {
    term: 'Ollie',
    definition: 'Orbit Learn\'s friendly AI tutor character designed specifically for K-8 students. Ollie creates personalized lessons, answers questions, provides encouragement, and adapts to each child\'s learning style. Ollie is available 24/7 and trained exclusively on educational content.',
    category: 'Orbit Learn',
    related: ['AI Tutor', 'Adaptive Learning', 'Personalized Learning'],
  },
  {
    term: 'Parent Dashboard',
    definition: 'Orbit Learn\'s comprehensive interface for parents to monitor their children\'s learning progress, review AI interactions, set learning goals, manage screen time, and access privacy controls. The dashboard provides real-time visibility without hovering.',
    category: 'Orbit Learn',
    related: ['Progress Tracking', 'Parental Controls', 'Weekly Reports'],
  },
  {
    term: 'Progress Tracking',
    definition: 'The systematic monitoring of a student\'s learning achievements, completion rates, and skill development over time. Orbit Learn tracks progress by subject, topic, and skill, providing detailed insights through the Parent Dashboard.',
    category: 'Orbit Learn',
    related: ['Parent Dashboard', 'Mastery Learning', 'Weekly Reports'],
  },
  {
    term: 'Teacher Portal',
    definition: 'Orbit Learn\'s dedicated platform for educators to create AI-powered lessons, quizzes, flashcards, IEP goals, substitute plans, and audio class updates. The Teacher Portal uses a credit-based system with plans starting at 100 free credits/month.',
    category: 'Orbit Learn',
    related: ['Lesson Plan', 'Content Generation', 'AI Credits'],
  },
  {
    term: 'AI Credits',
    definition: 'The unit of measurement for AI operations in Orbit Learn\'s Teacher Portal. Different operations consume different amounts of credits—for example, generating a lesson plan uses approximately 20-50 credits. The free tier includes 30 credits per month.',
    category: 'Orbit Learn',
    related: ['Teacher Portal', 'Content Generation'],
  },
  {
    term: 'Weekly Reports',
    definition: 'Email summaries sent to parents highlighting their child\'s learning achievements, time spent studying, areas of strength, and topics needing more practice. Weekly reports help parents stay informed without daily check-ins.',
    category: 'Orbit Learn',
    related: ['Progress Tracking', 'Parent Dashboard'],
  },
  {
    term: 'Audio Updates',
    definition: 'Orbit Learn\'s Teacher Portal feature that generates 2-5 minute podcast-style audio summaries for parents about classroom learning. Teachers can share what was covered in class without lengthy written communications.',
    category: 'Orbit Learn',
    related: ['Teacher Portal', 'Parent Communication'],
  },
  {
    term: 'IEP Goals',
    definition: 'Individualized Education Program goals that Orbit Learn\'s Teacher Portal can generate using AI. The system creates SMART goals with accommodations for 13+ disability categories, helping special education teachers save hours on documentation.',
    category: 'Orbit Learn',
    related: ['Teacher Portal', 'Differentiated Instruction'],
  },
  {
    term: 'Substitute Plans',
    definition: 'Comprehensive lesson plans generated by Orbit Learn\'s Teacher Portal for substitute teachers. Created in under 60 seconds, sub plans include activities, timing, classroom management notes, and emergency alternatives.',
    category: 'Orbit Learn',
    related: ['Teacher Portal', 'Lesson Plan'],
  },
];

// Category configuration
const categories = [
  { id: 'all', name: 'All Terms', icon: BookOpen, color: 'indigo' },
  { id: 'AI & Technology', name: 'AI & Technology', icon: Brain, color: 'purple' },
  { id: 'Education', name: 'Education', icon: GraduationCap, color: 'blue' },
  { id: 'Learning Science', name: 'Learning Science', icon: Sparkles, color: 'amber' },
  { id: 'Safety & Privacy', name: 'Safety & Privacy', icon: Shield, color: 'green' },
  { id: 'Orbit Learn', name: 'Orbit Learn', icon: Users, color: 'rose' },
];

const GlossaryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedTerm, setExpandedTerm] = useState(null);

  // Filter and sort terms
  const filteredTerms = useMemo(() => {
    let terms = glossaryTerms;

    // Filter by category
    if (activeCategory !== 'all') {
      terms = terms.filter(t => t.category === activeCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      terms = terms.filter(t =>
        t.term.toLowerCase().includes(query) ||
        t.definition.toLowerCase().includes(query)
      );
    }

    // Sort alphabetically
    return terms.sort((a, b) => a.term.localeCompare(b.term));
  }, [activeCategory, searchQuery]);

  // Group terms by first letter
  const groupedTerms = useMemo(() => {
    const groups = {};
    filteredTerms.forEach(term => {
      const letter = term.term[0].toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(term);
    });
    return groups;
  }, [filteredTerms]);

  // JSON-LD Schema for all glossary terms
  const glossarySchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "name": "Orbit Learn Educational Glossary",
    "description": "Comprehensive glossary of educational technology, AI learning, and child safety terms used in Orbit Learn's K-8 educational platform.",
    "url": "https://orbitlearn.app/glossary",
    "inDefinedTermSet": "https://orbitlearn.app/glossary",
    "hasDefinedTerm": glossaryTerms.map(item => ({
      "@type": "DefinedTerm",
      "name": item.term,
      "description": item.definition,
      "inDefinedTermSet": "https://orbitlearn.app/glossary",
      "url": `https://orbitlearn.app/glossary#${item.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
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
        "name": "Glossary",
        "item": "https://orbitlearn.app/glossary"
      }
    ]
  };

  const getCategoryColor = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId || c.name === categoryId);
    return cat?.color || 'gray';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50">
      <Helmet>
        <title>Educational Glossary | AI Learning & EdTech Terms | Orbit Learn</title>
        <meta
          name="description"
          content="Comprehensive glossary of educational technology terms including AI tutoring, adaptive learning, COPPA compliance, and K-8 education concepts. Learn what terms like personalized learning, spaced repetition, and content filtering mean."
        />
        <meta
          name="keywords"
          content="educational glossary, AI learning terms, edtech definitions, COPPA explained, adaptive learning definition, K-8 education, personalized learning, AI tutor, educational technology"
        />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://orbitlearn.app/glossary" />
        <meta property="og:title" content="Educational Glossary | AI Learning & EdTech Terms | Orbit Learn" />
        <meta property="og:description" content="Comprehensive glossary of educational technology terms including AI tutoring, adaptive learning, COPPA compliance, and K-8 education concepts." />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Educational Glossary | Orbit Learn" />
        <meta name="twitter:description" content="Learn what AI tutoring, adaptive learning, COPPA, and other educational technology terms mean." />

        <link rel="canonical" href="https://orbitlearn.app/glossary" />

        {/* JSON-LD Schema */}
        <script type="application/ld+json">
          {JSON.stringify(glossarySchema)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      </Helmet>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back to Home</span>
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/50 via-transparent to-purple-100/50" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <BookOpen className="w-4 h-4" />
              {glossaryTerms.length} Terms Defined
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Educational{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Glossary
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10">
              Your guide to understanding AI-powered education, learning science,
              and child safety terminology.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-gray-200 shadow-lg shadow-gray-100/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-400"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Filters */}
      <section className="py-6 bg-white border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? `bg-${category.color}-100 text-${category.color}-700 ring-2 ring-${category.color}-500`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  style={isActive ? {
                    backgroundColor: `var(--color-${category.color}-100, #e0e7ff)`,
                    color: `var(--color-${category.color}-700, #4338ca)`,
                  } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Glossary Content */}
      <section className="py-12 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {filteredTerms.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No terms found</h3>
              <p className="text-gray-600">Try adjusting your search or category filter.</p>
            </motion.div>
          ) : (
            Object.keys(groupedTerms).sort().map((letter) => (
              <div key={letter} className="mb-8">
                {/* Letter Header */}
                <div className="sticky top-[73px] z-10 bg-gradient-to-r from-indigo-50 to-purple-50 -mx-4 px-4 py-2 mb-4">
                  <span className="text-2xl font-bold text-indigo-600">{letter}</span>
                </div>

                {/* Terms */}
                <div className="space-y-3">
                  {groupedTerms[letter].map((item, index) => {
                    const isExpanded = expandedTerm === item.term;
                    const color = getCategoryColor(item.category);

                    return (
                      <motion.div
                        key={item.term}
                        id={item.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                      >
                        <button
                          onClick={() => setExpandedTerm(isExpanded ? null : item.term)}
                          className="w-full p-4 sm:p-5 text-left flex items-start gap-4"
                        >
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0`}
                            style={{ backgroundColor: `var(--color-${color}-100, #e0e7ff)` }}
                          >
                            <span className="text-lg font-bold" style={{ color: `var(--color-${color}-600, #4f46e5)` }}>
                              {item.term[0]}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {item.term}
                              </h3>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full`}
                                style={{
                                  backgroundColor: `var(--color-${color}-100, #e0e7ff)`,
                                  color: `var(--color-${color}-700, #4338ca)`
                                }}
                              >
                                {item.category}
                              </span>
                            </div>
                            <p className={`text-gray-600 text-sm ${isExpanded ? '' : 'line-clamp-2'}`}>
                              {item.definition}
                            </p>
                          </div>

                          <ChevronRight
                            className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                          />
                        </button>

                        {isExpanded && item.related && item.related.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0"
                          >
                            <div className="pt-4 border-t border-gray-100">
                              <p className="text-sm text-gray-500 mb-2">Related terms:</p>
                              <div className="flex flex-wrap gap-2">
                                {item.related.map((relatedTerm) => (
                                  <button
                                    key={relatedTerm}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const termElement = document.getElementById(
                                        relatedTerm.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                                      );
                                      if (termElement) {
                                        setExpandedTerm(relatedTerm);
                                        termElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                      }
                                    }}
                                    className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                                  >
                                    {relatedTerm}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-indigo-600 to-purple-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              See These Concepts in Action
            </h2>
            <p className="text-lg text-indigo-100 mb-8 max-w-2xl mx-auto">
              Experience adaptive learning, AI tutoring, and personalized education firsthand
              with Orbit Learn's free tier.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-white text-indigo-700 px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            >
              Start Free — No Credit Card
              <ChevronRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
};

export default GlossaryPage;
