import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  BookOpen,
  Shield,
  Sparkles,
  Home,
  GraduationCap,
  Feather,
  Mail
} from 'lucide-react';
import { blogPosts, getAllCategories } from '../data/blogPosts';
import { useLocalizedPath } from '../hooks/useLocalizedPath';

// Editorial magazine-style blog page
const BlogPage = () => {
  const { buildPath } = useLocalizedPath();
  const categories = getAllCategories();
  const [activeCategory, setActiveCategory] = useState('All');
  const [email, setEmail] = useState('');

  // Sort posts by date (newest first)
  const sortedPosts = [...blogPosts].sort((a, b) =>
    new Date(b.publishedAt) - new Date(a.publishedAt)
  );

  const featuredPost = sortedPosts[0];
  const secondaryFeatured = sortedPosts.slice(1, 3);
  const otherPosts = sortedPosts.slice(3);

  const getCategoryIcon = (category) => {
    const icons = {
      'Safety & Privacy': Shield,
      'Learning Tips': BookOpen,
      'Product Updates': Sparkles,
      'Parenting': Feather,
    };
    return icons[category] || BookOpen;
  };

  const filteredPosts = activeCategory === 'All'
    ? otherPosts
    : otherPosts.filter(post => post.category === activeCategory);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap');

        .blog-page {
          --color-cream: #FDF8F3;
          --color-cream-dark: #F5EDE4;
          --color-teal: #2D5A5A;
          --color-teal-light: #3D7A7A;
          --color-terracotta: #D4A574;
          --color-terracotta-dark: #B8895A;
          --color-charcoal: #2A2A2A;
          --color-sage: #9CAF88;
          --color-gold: #E8D5B7;
          --font-serif: 'Cormorant Garamond', Georgia, serif;
          --font-sans: 'DM Sans', system-ui, sans-serif;
        }

        .blog-page * {
          font-family: var(--font-sans);
        }

        .font-editorial {
          font-family: var(--font-serif);
          font-weight: 500;
          letter-spacing: -0.02em;
        }

        .font-editorial-italic {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
        }

        .text-balance {
          text-wrap: balance;
        }

        .grain-overlay {
          position: relative;
        }

        .grain-overlay::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          opacity: 0.03;
          pointer-events: none;
          mix-blend-mode: multiply;
        }

        .decorative-line {
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--color-terracotta), transparent);
        }

        .category-pill {
          position: relative;
          transition: all 0.3s ease;
        }

        .category-pill::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 50%;
          width: 0;
          height: 2px;
          background: var(--color-terracotta);
          transition: all 0.3s ease;
          transform: translateX(-50%);
        }

        .category-pill:hover::after,
        .category-pill.active::after {
          width: 100%;
        }

        .article-card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .article-card:hover {
          transform: translateY(-8px);
        }

        .article-card:hover .card-image {
          transform: scale(1.05);
        }

        .card-image {
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .featured-image-wrapper {
          position: relative;
          overflow: hidden;
        }

        .featured-image-wrapper::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(45, 90, 90, 0.1), transparent);
          z-index: 1;
        }

        .newsletter-input {
          background: transparent;
          border: none;
          border-bottom: 2px solid var(--color-teal);
          transition: border-color 0.3s ease;
        }

        .newsletter-input:focus {
          outline: none;
          border-color: var(--color-terracotta);
        }

        .newsletter-input::placeholder {
          color: var(--color-teal);
          opacity: 0.6;
        }

        .hover-arrow {
          transition: transform 0.3s ease;
        }

        .group:hover .hover-arrow {
          transform: translateX(4px);
        }

        .stagger-1 { animation-delay: 0.1s; }
        .stagger-2 { animation-delay: 0.2s; }
        .stagger-3 { animation-delay: 0.3s; }
        .stagger-4 { animation-delay: 0.4s; }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }

        .float-animation {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>

      <div className="blog-page min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
        <Helmet>
          <title>Orbit Learn Blog | AI Learning Tips, Child Safety & Educational Insights</title>
          <meta name="description" content="Explore insights on AI-powered learning, child online safety, parenting tips, and educational technology. Expert advice for families using Orbit Learn." />
          <meta name="keywords" content="AI learning blog, child education tips, online safety for kids, parenting advice, educational technology, homeschool resources, learning tips" />
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://orbitlearn.app/blog" />
          <meta property="og:title" content="Orbit Learn Blog | AI Learning & Child Safety Insights" />
          <meta property="og:description" content="Expert insights on AI-powered learning, child safety, and educational technology for families." />
          <meta property="og:image" content="https://orbitlearn.app/assets/images/og-image-home.png" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="Orbit Learn Blog | AI Learning & Child Safety Insights" />
          <meta name="twitter:description" content="Expert insights on AI-powered learning, child safety, and educational technology for families." />
          <link rel="canonical" href="https://orbitlearn.app/blog" />
        </Helmet>

        {/* Floating Navigation */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between backdrop-blur-md rounded-2xl px-6 py-3 shadow-lg"
                 style={{ backgroundColor: 'rgba(253, 248, 243, 0.9)', border: '1px solid rgba(45, 90, 90, 0.1)' }}>
              <Link to={buildPath("/")} className="flex items-center gap-3 group">
                <img
                  src="/assets/orbit-learn-logo-icon.png"
                  alt="Orbit Learn"
                  className="w-10 h-10 rounded-xl object-contain"
                />
                <span className="font-editorial text-2xl" style={{ color: 'var(--color-charcoal)' }}>
                  Orbit Learn
                </span>
              </Link>

              <div className="flex items-center gap-3">
                <Link
                  to={buildPath("/dashboard")}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: 'var(--color-teal)', color: 'white' }}
                >
                  <Home className="w-4 h-4" />
                  Parent Portal
                </Link>
                <Link
                  to={buildPath("/teacher/dashboard")}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: 'var(--color-terracotta)', color: 'white' }}
                >
                  <GraduationCap className="w-4 h-4" />
                  Teacher Portal
                </Link>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden grain-overlay">
          {/* Background texture */}
          <div className="absolute inset-0 opacity-30">
            <img
              src="/images/blog/blog-hero-texture.jpg"
              alt=""
              className="w-full h-full object-cover"
              style={{ mixBlendMode: 'multiply' }}
            />
          </div>

          {/* Decorative corner */}
          <div className="absolute top-20 right-0 w-64 h-64 opacity-20 float-animation hidden lg:block">
            <img
              src="/images/blog/blog-decorative-corner.jpg"
              alt=""
              className="w-full h-full object-contain"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
              className="max-w-4xl"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="decorative-line flex-1 max-w-24" />
                <span className="text-sm font-medium tracking-widest uppercase" style={{ color: 'var(--color-terracotta)' }}>
                  The Journal
                </span>
              </div>

              <h1 className="font-editorial text-6xl md:text-7xl lg:text-8xl leading-none mb-8"
                  style={{ color: 'var(--color-charcoal)' }}>
                Where Learning
                <br />
                <span className="font-editorial-italic" style={{ color: 'var(--color-teal)' }}>
                  Comes Alive
                </span>
              </h1>

              <p className="text-xl md:text-2xl max-w-2xl leading-relaxed"
                 style={{ color: 'var(--color-charcoal)', opacity: 0.7 }}>
                Insights for educators and families on AI-powered education,
                innovative teaching strategies, and helping every child thrive.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Category Navigation */}
        <section className="sticky top-20 z-40 py-6" style={{ backgroundColor: 'var(--color-cream)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex items-center gap-8 overflow-x-auto pb-2 scrollbar-hide"
            >
              <button
                onClick={() => setActiveCategory('All')}
                className={`category-pill whitespace-nowrap text-sm font-medium tracking-wide transition-colors ${activeCategory === 'All' ? 'active' : ''}`}
                style={{ color: activeCategory === 'All' ? 'var(--color-teal)' : 'var(--color-charcoal)', opacity: activeCategory === 'All' ? 1 : 0.6 }}
              >
                All Articles
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`category-pill whitespace-nowrap text-sm font-medium tracking-wide transition-colors ${activeCategory === category ? 'active' : ''}`}
                  style={{ color: activeCategory === category ? 'var(--color-teal)' : 'var(--color-charcoal)', opacity: activeCategory === category ? 1 : 0.6 }}
                >
                  {category}
                </button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Featured Article - Editorial Spread */}
        {featuredPost && (
          <section className="py-16">
            <div className="max-w-7xl mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <Link to={`/blog/${featuredPost.slug}`} className="group block">
                  <div className="grid lg:grid-cols-12 gap-8 items-center">
                    {/* Image - takes 7 columns */}
                    <div className="lg:col-span-7 order-2 lg:order-1">
                      <div className="featured-image-wrapper rounded-3xl overflow-hidden shadow-2xl">
                        <div className="aspect-[4/3] relative">
                          {featuredPost.featuredImage ? (
                            <img
                              src={featuredPost.featuredImage}
                              alt={featuredPost.featuredImageAlt || featuredPost.title}
                              className="card-image w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"
                                 style={{ background: 'linear-gradient(135deg, var(--color-teal), var(--color-sage))' }}>
                              <Shield className="w-24 h-24 text-white opacity-50" />
                            </div>
                          )}
                          {/* Floating label */}
                          <div className="absolute top-6 left-6">
                            <span className="px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase"
                                  style={{ backgroundColor: 'var(--color-terracotta)', color: 'white' }}>
                              Featured
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Content - takes 5 columns */}
                    <div className="lg:col-span-5 order-1 lg:order-2 lg:pl-8">
                      <div className="flex items-center gap-4 mb-6 text-sm" style={{ color: 'var(--color-teal)' }}>
                        <span className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(featuredPost.publishedAt).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span style={{ color: 'var(--color-terracotta)' }}>|</span>
                        <span className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {featuredPost.readingTime}
                        </span>
                      </div>

                      <h2 className="font-editorial text-4xl md:text-5xl lg:text-6xl leading-tight mb-6 text-balance group-hover:opacity-80 transition-opacity"
                          style={{ color: 'var(--color-charcoal)' }}>
                        {featuredPost.title}
                      </h2>

                      <p className="text-lg leading-relaxed mb-8"
                         style={{ color: 'var(--color-charcoal)', opacity: 0.7 }}>
                        {featuredPost.excerpt}
                      </p>

                      <div className="flex items-center gap-3 text-sm font-semibold group"
                           style={{ color: 'var(--color-teal)' }}>
                        <span>Read the full story</span>
                        <ArrowRight className="w-4 h-4 hover-arrow" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>
          </section>
        )}

        {/* Secondary Featured - Two Column */}
        {secondaryFeatured.length > 0 && (
          <section className="py-12" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid md:grid-cols-2 gap-8">
                {secondaryFeatured.map((post, index) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                    className="group"
                  >
                    <Link to={`/blog/${post.slug}`} className="block">
                      <div className="relative rounded-2xl overflow-hidden mb-6 shadow-lg">
                        <div className="aspect-[16/10]">
                          {post.featuredImage ? (
                            <img
                              src={post.featuredImage}
                              alt={post.featuredImageAlt || post.title}
                              className="card-image w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"
                                 style={{ background: 'linear-gradient(135deg, var(--color-sage), var(--color-teal))' }}>
                              <BookOpen className="w-16 h-16 text-white opacity-50" />
                            </div>
                          )}
                        </div>
                        <div className="absolute bottom-4 left-4">
                          <span className="px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md"
                                style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: 'var(--color-teal)' }}>
                            {post.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mb-3 text-xs" style={{ color: 'var(--color-teal)', opacity: 0.8 }}>
                        <span>{new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        <span>·</span>
                        <span>{post.readingTime}</span>
                      </div>

                      <h3 className="font-editorial text-2xl md:text-3xl leading-tight mb-3 group-hover:opacity-70 transition-opacity"
                          style={{ color: 'var(--color-charcoal)' }}>
                        {post.title}
                      </h3>

                      <p className="text-sm leading-relaxed line-clamp-2"
                         style={{ color: 'var(--color-charcoal)', opacity: 0.6 }}>
                        {post.excerpt}
                      </p>
                    </Link>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Articles Grid */}
        {filteredPosts.length > 0 && (
          <section className="py-20">
            <div className="max-w-7xl mx-auto px-6">
              <div className="flex items-center justify-between mb-12">
                <h2 className="font-editorial text-3xl md:text-4xl" style={{ color: 'var(--color-charcoal)' }}>
                  More Stories
                </h2>
                <div className="decorative-line flex-1 max-w-48 ml-8 hidden md:block" />
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {filteredPosts.map((post, index) => {
                  const CategoryIcon = getCategoryIcon(post.category);
                  return (
                    <motion.article
                      key={post.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 * (index % 6) }}
                      className="article-card group"
                    >
                      <Link to={`/blog/${post.slug}`} className="block">
                        <div className="relative rounded-2xl overflow-hidden mb-5 shadow-md"
                             style={{ backgroundColor: 'var(--color-cream-dark)' }}>
                          <div className="aspect-[16/10]">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                alt={post.featuredImageAlt || post.title}
                                className="card-image w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"
                                   style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-terracotta))' }}>
                                <CategoryIcon className="w-12 h-12 text-white opacity-60" />
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-xs font-medium px-2 py-1 rounded"
                                style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-charcoal)' }}>
                            {post.category}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--color-teal)', opacity: 0.6 }}>
                            {post.readingTime}
                          </span>
                        </div>

                        <h3 className="font-editorial text-xl md:text-2xl leading-snug mb-3 group-hover:opacity-70 transition-opacity line-clamp-2"
                            style={{ color: 'var(--color-charcoal)' }}>
                          {post.title}
                        </h3>

                        <p className="text-sm leading-relaxed line-clamp-2 mb-4"
                           style={{ color: 'var(--color-charcoal)', opacity: 0.6 }}>
                          {post.excerpt}
                        </p>

                        <span className="inline-flex items-center gap-2 text-sm font-medium group"
                              style={{ color: 'var(--color-terracotta)' }}>
                          Continue reading
                          <ArrowUpRight className="w-4 h-4 hover-arrow" />
                        </span>
                      </Link>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter Section - Editorial Style */}
        <section className="py-24 relative overflow-hidden" style={{ backgroundColor: 'var(--color-teal)' }}>
          <div className="absolute inset-0 opacity-10">
            <img
              src="/images/blog/blog-hero-texture.jpg"
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'invert(1)', mixBlendMode: 'overlay' }}
            />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="w-16 h-16 rounded-full mx-auto mb-8 flex items-center justify-center"
                   style={{ backgroundColor: 'var(--color-terracotta)' }}>
                <Mail className="w-8 h-8 text-white" />
              </div>

              <h2 className="font-editorial text-4xl md:text-5xl text-white mb-6">
                Join Our Community
              </h2>

              <p className="text-lg text-white/80 mb-12 max-w-xl mx-auto">
                Receive thoughtful insights on learning, parenting, and education
                delivered to your inbox every week.
              </p>

              <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="newsletter-input flex-1 px-2 py-4 text-white text-lg bg-transparent"
                  style={{ borderColor: 'rgba(255,255,255,0.3)' }}
                />
                <button
                  type="submit"
                  className="px-8 py-4 rounded-xl font-semibold transition-all hover:scale-105 hover:shadow-lg"
                  style={{ backgroundColor: 'var(--color-terracotta)', color: 'white' }}
                >
                  Subscribe
                </button>
              </form>

              <p className="text-white/50 text-sm mt-6">
                No spam, ever. Unsubscribe anytime.{' '}
                <Link to={buildPath("/privacy-policy")} className="underline hover:text-white/70">
                  Privacy Policy
                </Link>
              </p>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="grid lg:grid-cols-2 gap-12 items-center"
            >
              <div>
                <span className="text-sm font-medium tracking-widest uppercase mb-4 block"
                      style={{ color: 'var(--color-terracotta)' }}>
                  Start Your Journey
                </span>
                <h2 className="font-editorial text-4xl md:text-5xl lg:text-6xl leading-tight mb-6"
                    style={{ color: 'var(--color-charcoal)' }}>
                  Transform How Your
                  <br />
                  <span className="font-editorial-italic" style={{ color: 'var(--color-teal)' }}>
                    Child Learns
                  </span>
                </h2>
                <p className="text-lg mb-8 leading-relaxed"
                   style={{ color: 'var(--color-charcoal)', opacity: 0.7 }}>
                  Join thousands of families discovering personalized,
                  AI-powered education that adapts to every child's unique way of learning.
                </p>
                <Link
                  to={buildPath("/onboarding")}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold transition-all hover:scale-105 hover:shadow-xl group"
                  style={{ backgroundColor: 'var(--color-teal)', color: 'white' }}
                >
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 hover-arrow" />
                </Link>
              </div>

              <div className="relative">
                <div className="aspect-square max-w-md mx-auto">
                  <div className="absolute inset-0 rounded-3xl transform rotate-3"
                       style={{ backgroundColor: 'var(--color-gold)', opacity: 0.5 }} />
                  <div className="absolute inset-0 rounded-3xl transform -rotate-3"
                       style={{ backgroundColor: 'var(--color-sage)', opacity: 0.5 }} />
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                    <img
                      src="/images/blog/blog-hero-texture.jpg"
                      alt="Orbit Learn - AI-powered learning for children"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, rgba(45, 90, 90, 0.8), rgba(156, 175, 136, 0.8))' }}>
                      <div className="text-center text-white">
                        <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-90" />
                        <span className="font-editorial text-3xl">Orbit Learn</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t" style={{ borderColor: 'var(--color-gold)', backgroundColor: 'var(--color-cream)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/orbit-learn-logo-icon.png"
                  alt="Orbit Learn"
                  className="w-8 h-8 rounded-lg object-contain"
                />
                <span className="font-editorial text-xl" style={{ color: 'var(--color-charcoal)' }}>
                  Orbit Learn
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 text-sm"
                   style={{ color: 'var(--color-charcoal)', opacity: 0.6 }}>
                <Link to={buildPath("/privacy-policy")} className="hover:opacity-100 transition-opacity">Privacy Policy</Link>
                <Link to={buildPath("/terms")} className="hover:opacity-100 transition-opacity">Terms of Service</Link>
                <Link to={buildPath("/coppa")} className="hover:opacity-100 transition-opacity">COPPA Compliance</Link>
                <Link to={buildPath("/contact")} className="hover:opacity-100 transition-opacity">Contact</Link>
              </div>

              <p className="text-sm" style={{ color: 'var(--color-charcoal)', opacity: 0.5 }}>
                &copy; {new Date().getFullYear()} Orbit Learn
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default BlogPage;
