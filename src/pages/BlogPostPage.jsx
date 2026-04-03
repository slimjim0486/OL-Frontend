import React, { useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { getAuthorByName } from '../data/authors';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Tag,
  Twitter,
  Facebook,
  Linkedin,
  Copy,
  CheckCircle,
  Shield,
  BookOpen,
  Sparkles,
  Home,
  GraduationCap,
  Share2,
  Feather,
  Quote
} from 'lucide-react';
import { getBlogPostBySlug, getRelatedPosts, blogPosts } from '../data/blogPosts';
import { useLocalizedPath } from '../hooks/useLocalizedPath';

const BlogPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [copied, setCopied] = React.useState(false);
  const [showShareMenu, setShowShareMenu] = React.useState(false);

  const post = getBlogPostBySlug(slug);
  const relatedPosts = post ? getRelatedPosts(slug, 3) : [];

  useEffect(() => {
    if (!post) {
      navigate(buildPath('/blog'), { replace: true });
    }
  }, [post, navigate, buildPath]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) {
    return null;
  }

  const shareUrl = `https://orbitlearn.app/blog/${post.slug}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Safety & Privacy': Shield,
      'Learning Tips': BookOpen,
      'Product Updates': Sparkles,
      'Parenting': Feather,
    };
    return icons[category] || BookOpen;
  };

  const CategoryIcon = getCategoryIcon(post.category);

  // Enhanced content renderer with editorial styling
  const renderContent = (content) => {
    const lines = content.trim().split('\n');
    let html = '';
    let inList = false;
    let isFirstParagraph = true;

    lines.forEach((line) => {
      const trimmedLine = line.trim();

      if (!trimmedLine) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        return;
      }

      // H2 Headers - Major sections
      if (trimmedLine.startsWith('## ')) {
        if (inList) { html += '</ul>'; inList = false; }
        const text = trimmedLine.substring(3);
        html += `
          <div class="section-header">
            <div class="section-line"></div>
            <h2>${text}</h2>
          </div>`;
      }
      // H3 Headers - Subsections
      else if (trimmedLine.startsWith('### ')) {
        if (inList) { html += '</ul>'; inList = false; }
        const text = trimmedLine.substring(4);
        html += `<h3>${text}</h3>`;
      }
      // Bold standalone paragraphs (key points)
      else if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**') && trimmedLine.split('**').length === 3) {
        if (inList) { html += '</ul>'; inList = false; }
        const text = trimmedLine.slice(2, -2);
        html += `<p class="key-point">${text}</p>`;
      }
      // Numbered list items
      else if (/^\d+\.\s/.test(trimmedLine)) {
        if (inList) { html += '</ul>'; inList = false; }
        const num = trimmedLine.match(/^\d+/)[0];
        const text = trimmedLine.replace(/^\d+\.\s/, '');
        html += `
          <div class="numbered-item">
            <span class="number">${num}</span>
            <p>${formatInlineText(text)}</p>
          </div>`;
      }
      // Bullet list items
      else if (trimmedLine.startsWith('- ')) {
        if (!inList) {
          html += '<ul class="bullet-list">';
          inList = true;
        }
        const text = trimmedLine.substring(2);
        html += `<li>${formatInlineText(text)}</li>`;
      }
      // Regular paragraphs
      else {
        if (inList) { html += '</ul>'; inList = false; }
        if (isFirstParagraph) {
          // First paragraph gets a drop cap
          const firstLetter = trimmedLine.charAt(0);
          const restOfText = trimmedLine.slice(1);
          html += `<p class="first-paragraph"><span class="drop-cap">${firstLetter}</span>${formatInlineText(restOfText)}</p>`;
          isFirstParagraph = false;
        } else {
          html += `<p>${formatInlineText(trimmedLine)}</p>`;
        }
      }
    });

    if (inList) {
      html += '</ul>';
    }

    return html;
  };

  const formatInlineText = (text) => {
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return text;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap');

        .blog-post-page {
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

        .blog-post-page * {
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

        /* Article Content Styles */
        .article-content {
          font-size: 1.125rem;
          line-height: 1.8;
          color: var(--color-charcoal);
        }

        .article-content p {
          margin-bottom: 1.75rem;
          opacity: 0.85;
        }

        .article-content .first-paragraph {
          font-size: 1.25rem;
          line-height: 1.9;
          opacity: 0.9;
        }

        .article-content .drop-cap {
          float: left;
          font-family: var(--font-serif);
          font-size: 4.5rem;
          line-height: 0.8;
          padding-right: 0.75rem;
          padding-top: 0.25rem;
          color: var(--color-teal);
          font-weight: 600;
        }

        .article-content .section-header {
          margin-top: 3.5rem;
          margin-bottom: 1.75rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .article-content .section-line {
          width: 3rem;
          height: 2px;
          background: linear-gradient(90deg, var(--color-terracotta), transparent);
          flex-shrink: 0;
        }

        .article-content h2 {
          font-family: var(--font-serif);
          font-size: 2rem;
          font-weight: 600;
          color: var(--color-charcoal);
          margin: 0;
        }

        .article-content h3 {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-weight: 500;
          color: var(--color-teal);
          margin-top: 2.5rem;
          margin-bottom: 1rem;
        }

        .article-content .key-point {
          font-family: var(--font-serif);
          font-size: 1.375rem;
          font-weight: 500;
          color: var(--color-charcoal);
          border-left: 3px solid var(--color-terracotta);
          padding-left: 1.5rem;
          margin: 2rem 0;
          opacity: 1;
        }

        .article-content .numbered-item {
          display: flex;
          gap: 1rem;
          margin: 1.25rem 0;
          align-items: flex-start;
        }

        .article-content .numbered-item .number {
          flex-shrink: 0;
          width: 2rem;
          height: 2rem;
          border-radius: 50%;
          background: var(--color-teal);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
          margin-top: 0.25rem;
        }

        .article-content .numbered-item p {
          margin: 0;
          flex: 1;
        }

        .article-content .bullet-list {
          margin: 1.5rem 0;
          padding-left: 0;
          list-style: none;
        }

        .article-content .bullet-list li {
          position: relative;
          padding-left: 2rem;
          margin-bottom: 0.875rem;
          opacity: 0.85;
        }

        .article-content .bullet-list li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0.6rem;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--color-terracotta);
        }

        .article-content strong {
          font-weight: 600;
          color: var(--color-charcoal);
        }

        .article-content a {
          color: var(--color-teal);
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 0.2s ease;
        }

        .article-content a:hover {
          color: var(--color-terracotta);
        }

        /* Pull Quote */
        .pull-quote {
          position: relative;
          margin: 3rem -2rem;
          padding: 2.5rem;
          background: var(--color-cream-dark);
          border-radius: 1rem;
        }

        .pull-quote::before {
          content: '"';
          position: absolute;
          top: 0.5rem;
          left: 1.5rem;
          font-family: var(--font-serif);
          font-size: 6rem;
          color: var(--color-terracotta);
          opacity: 0.3;
          line-height: 1;
        }

        .pull-quote p {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          font-style: italic;
          color: var(--color-charcoal);
          margin: 0;
          position: relative;
          z-index: 1;
        }

        /* Decorative elements */
        .decorative-line {
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--color-terracotta), transparent);
        }

        .hover-arrow {
          transition: transform 0.3s ease;
        }

        .group:hover .hover-arrow {
          transform: translateX(4px);
        }

        .article-card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .article-card:hover {
          transform: translateY(-6px);
        }

        .article-card:hover .card-image {
          transform: scale(1.05);
        }

        .card-image {
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .share-menu {
          animation: fadeInUp 0.2s ease;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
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

        /* Progress bar */
        .reading-progress {
          position: fixed;
          top: 0;
          left: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--color-teal), var(--color-terracotta));
          z-index: 100;
          transition: width 0.1s ease-out;
        }
      `}</style>

      <div className="blog-post-page min-h-screen" style={{ backgroundColor: 'var(--color-cream)' }}>
        <Helmet>
          <title>{post.metaTitle}</title>
          <meta name="description" content={post.metaDescription} />
          <meta name="keywords" content={post.tags.join(', ')} />
          <meta property="og:type" content="article" />
          <meta property="og:url" content={shareUrl} />
          <meta property="og:title" content={post.metaTitle} />
          <meta property="og:description" content={post.metaDescription} />
          <meta property="og:image" content={post.featuredImage ? `https://orbitlearn.app${post.featuredImage}` : 'https://orbitlearn.app/assets/images/og-image-home.png'} />
          <meta property="article:published_time" content={post.publishedAt} />
          <meta property="article:author" content={post.author} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={post.metaTitle} />
          <meta name="twitter:description" content={post.metaDescription} />
          <meta name="twitter:image" content={post.featuredImage ? `https://orbitlearn.app${post.featuredImage}` : 'https://orbitlearn.app/assets/images/og-image-home.png'} />
          <link rel="canonical" href={shareUrl} />
          <script type="application/ld+json">
            {JSON.stringify(post.schema)}
          </script>
        </Helmet>

        {/* Floating Navigation */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="fixed top-0 left-0 right-0 z-50 px-4 md:px-6 py-4"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between backdrop-blur-md rounded-2xl px-4 md:px-6 py-3 shadow-lg"
                 style={{ backgroundColor: 'rgba(253, 248, 243, 0.95)', border: '1px solid rgba(45, 90, 90, 0.1)' }}>
              {/* Left side */}
              <div className="flex items-center gap-4">
                <Link
                  to={buildPath("/blog")}
                  className="flex items-center gap-2 text-sm font-medium transition-colors group"
                  style={{ color: 'var(--color-teal)' }}
                >
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                  <span className="hidden sm:inline">Back to Journal</span>
                </Link>

                <div className="hidden md:block w-px h-6" style={{ backgroundColor: 'var(--color-gold)' }} />

                <Link to="/" className="hidden md:flex items-center gap-2">
                  <img
                    src="/assets/orbit-learn-logo-icon.png"
                    alt="Orbit Learn"
                    className="w-8 h-8 rounded-lg object-contain"
                  />
                  <span className="font-editorial text-lg" style={{ color: 'var(--color-charcoal)' }}>
                    Orbit Learn
                  </span>
                </Link>
              </div>

              {/* Right side */}
              <div className="flex items-center gap-2">
                <Link
                  to={buildPath("/dashboard")}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: 'var(--color-teal)', color: 'white' }}
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Parent</span>
                </Link>
                <Link
                  to={buildPath("/teacher/dashboard")}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: 'var(--color-terracotta)', color: 'white' }}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Teacher</span>
                </Link>

                <div className="w-px h-6 mx-1" style={{ backgroundColor: 'var(--color-gold)' }} />

                {/* Share button */}
                <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                    style={{ color: 'var(--color-teal)' }}
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden md:inline">Share</span>
                  </button>

                  {showShareMenu && (
                    <div className="share-menu absolute right-0 top-full mt-2 p-2 rounded-xl shadow-xl min-w-[160px]"
                         style={{ backgroundColor: 'white', border: '1px solid var(--color-gold)' }}>
                      <a
                        href={shareLinks.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-gray-50"
                        style={{ color: 'var(--color-charcoal)' }}
                      >
                        <Twitter className="w-4 h-4" style={{ color: '#1DA1F2' }} />
                        Twitter
                      </a>
                      <a
                        href={shareLinks.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-gray-50"
                        style={{ color: 'var(--color-charcoal)' }}
                      >
                        <Facebook className="w-4 h-4" style={{ color: '#4267B2' }} />
                        Facebook
                      </a>
                      <a
                        href={shareLinks.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-gray-50"
                        style={{ color: 'var(--color-charcoal)' }}
                      >
                        <Linkedin className="w-4 h-4" style={{ color: '#0077B5' }} />
                        LinkedIn
                      </a>
                      <button
                        onClick={handleCopyLink}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-gray-50 w-full"
                        style={{ color: 'var(--color-charcoal)' }}
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" style={{ color: 'var(--color-teal)' }} />
                            Copy link
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Hero Section */}
        <section className="pt-28 pb-12 grain-overlay">
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Category & Meta */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium"
                      style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-charcoal)' }}>
                  <CategoryIcon className="w-4 h-4" />
                  {post.category}
                </span>
                <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--color-teal)', opacity: 0.8 }}>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {new Date(post.publishedAt).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                  <span style={{ color: 'var(--color-terracotta)' }}>·</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {post.readingTime}
                  </span>
                </div>
              </div>

              {/* Title */}
              <h1 className="font-editorial text-4xl md:text-5xl lg:text-6xl leading-tight mb-8"
                  style={{ color: 'var(--color-charcoal)' }}>
                {post.title}
              </h1>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-8">
                {post.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm"
                    style={{ backgroundColor: 'rgba(45, 90, 90, 0.1)', color: 'var(--color-teal)' }}
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>

              {/* Author */}
              {(() => {
                const authorData = getAuthorByName(post.author);
                return (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center font-editorial text-lg"
                         style={{ background: authorData.avatarGradient, color: 'white' }}>
                      {authorData.initials}
                    </div>
                    <div>
                      <p className="font-medium" style={{ color: 'var(--color-charcoal)' }}>{authorData.name}</p>
                      <p className="text-sm" style={{ color: 'var(--color-teal)', opacity: 0.7 }}>{authorData.title}</p>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        </section>

        {/* Featured Image */}
        <section className="pb-12">
          <div className="max-w-5xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="aspect-[2/1] relative">
                {post.featuredImage ? (
                  <img
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"
                       style={{ background: 'linear-gradient(135deg, var(--color-teal), var(--color-sage))' }}>
                    <div className="text-center text-white">
                      <CategoryIcon className="w-20 h-20 mx-auto mb-4 opacity-60" />
                      <span className="font-editorial text-2xl opacity-80">{post.category}</span>
                    </div>
                  </div>
                )}
                {/* Decorative overlay */}
                <div className="absolute inset-0 pointer-events-none"
                     style={{ background: 'linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.1) 100%)' }} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Article Content */}
        <article className="py-12">
          <div className="max-w-3xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="article-content"
              dangerouslySetInnerHTML={{ __html: renderContent(post.content) }}
            />
          </div>
        </article>

        {/* Decorative Divider */}
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center gap-4 py-8">
            <div className="decorative-line flex-1" />
            <Sparkles className="w-6 h-6" style={{ color: 'var(--color-terracotta)' }} />
            <div className="decorative-line flex-1" />
          </div>
        </div>

        {/* CTA Box */}
        <section className="py-8">
          <div className="max-w-3xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden p-8 md:p-12"
              style={{ backgroundColor: 'var(--color-teal)' }}
            >
              {/* Background texture */}
              <div className="absolute inset-0 opacity-10">
                <img
                  src="/images/blog/blog-hero-texture.jpg"
                  alt=""
                  className="w-full h-full object-cover"
                  style={{ filter: 'invert(1)', mixBlendMode: 'overlay' }}
                />
              </div>

              <div className="relative z-10 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center"
                     style={{ backgroundColor: 'var(--color-terracotta)' }}>
                  <Sparkles className="w-7 h-7 text-white" />
                </div>

                <h3 className="font-editorial text-3xl md:text-4xl text-white mb-4">
                  Ready to transform your child's learning?
                </h3>

                <p className="text-white/80 mb-8 max-w-lg mx-auto">
                  Try Orbit Learn free for 7 days. No credit card required.
                  Personalized, AI-powered education that adapts to your child.
                </p>

                <Link
                  to={buildPath("/onboarding")}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold transition-all hover:scale-105 hover:shadow-xl group"
                  style={{ backgroundColor: 'white', color: 'var(--color-teal)' }}
                >
                  Start Your Free Trial
                  <ArrowRight className="w-5 h-5 hover-arrow" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Author Box */}
        {(() => {
          const authorData = getAuthorByName(post.author);
          return (
            <section className="py-12">
              <div className="max-w-3xl mx-auto px-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="flex flex-col md:flex-row items-start gap-6 p-8 rounded-2xl"
                  style={{ backgroundColor: 'var(--color-cream-dark)' }}
                >
                  <div className="w-20 h-20 rounded-2xl flex-shrink-0 flex items-center justify-center font-editorial text-2xl"
                       style={{ background: authorData.avatarGradient, color: 'white' }}>
                    {authorData.initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium tracking-wider uppercase mb-2" style={{ color: 'var(--color-terracotta)' }}>
                      About the Author
                    </p>
                    <h4 className="font-editorial text-2xl mb-3" style={{ color: 'var(--color-charcoal)' }}>
                      {authorData.name}
                    </h4>
                    <p className="leading-relaxed" style={{ color: 'var(--color-charcoal)', opacity: 0.7 }}>
                      {authorData.bio}
                    </p>
                  </div>
                </motion.div>
              </div>
            </section>
          );
        })()}

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="py-16" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
            <div className="max-w-5xl mx-auto px-6">
              <div className="flex items-center gap-4 mb-10">
                <h2 className="font-editorial text-3xl" style={{ color: 'var(--color-charcoal)' }}>
                  Continue Reading
                </h2>
                <div className="decorative-line flex-1 max-w-32" />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost, index) => {
                  const RelatedIcon = getCategoryIcon(relatedPost.category);
                  return (
                    <motion.article
                      key={relatedPost.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="article-card group"
                    >
                      <Link to={buildPath(`/blog/${relatedPost.slug}`)} className="block">
                        <div className="rounded-2xl overflow-hidden mb-4 shadow-md"
                             style={{ backgroundColor: 'var(--color-cream)' }}>
                          <div className="aspect-[16/10] overflow-hidden">
                            {relatedPost.featuredImage ? (
                              <img
                                src={relatedPost.featuredImage}
                                alt={relatedPost.featuredImageAlt || relatedPost.title}
                                className="card-image w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center"
                                   style={{ background: 'linear-gradient(135deg, var(--color-gold), var(--color-terracotta))' }}>
                                <RelatedIcon className="w-10 h-10 text-white opacity-60" />
                              </div>
                            )}
                          </div>
                        </div>

                        <span className="text-xs font-medium px-2 py-1 rounded"
                              style={{ backgroundColor: 'var(--color-gold)', color: 'var(--color-charcoal)' }}>
                          {relatedPost.category}
                        </span>

                        <h3 className="font-editorial text-xl leading-snug mt-3 mb-2 group-hover:opacity-70 transition-opacity line-clamp-2"
                            style={{ color: 'var(--color-charcoal)' }}>
                          {relatedPost.title}
                        </h3>

                        <span className="inline-flex items-center gap-2 text-sm font-medium"
                              style={{ color: 'var(--color-terracotta)' }}>
                          Read more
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

        {/* More Articles Fallback */}
        {relatedPosts.length === 0 && blogPosts.length > 1 && (
          <section className="py-16" style={{ backgroundColor: 'var(--color-cream-dark)' }}>
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="font-editorial text-3xl mb-4" style={{ color: 'var(--color-charcoal)' }}>
                Explore More Stories
              </h2>
              <p className="mb-8" style={{ color: 'var(--color-charcoal)', opacity: 0.7 }}>
                Stay updated with the latest insights on AI-powered learning and child education.
              </p>
              <Link
                to={buildPath("/blog")}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-semibold transition-all hover:scale-105 group"
                style={{ backgroundColor: 'var(--color-teal)', color: 'white' }}
              >
                View All Articles
                <ArrowRight className="w-5 h-5 hover-arrow" />
              </Link>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="py-12 border-t" style={{ borderColor: 'var(--color-gold)', backgroundColor: 'var(--color-cream)' }}>
          <div className="max-w-5xl mx-auto px-6">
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

      {/* Click outside to close share menu */}
      {showShareMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowShareMenu(false)}
        />
      )}
    </>
  );
};

export default BlogPostPage;
