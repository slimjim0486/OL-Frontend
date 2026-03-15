import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Eye,
  Heart,
  Share2,
  Copy,
  CheckCircle,
  BookOpen,
  FileText,
  Layers,
  ChevronDown,
  ChevronUp,
  MapPin,
  ArrowRight,
  Twitter,
  Facebook,
} from 'lucide-react';
import { publicAPI } from '../services/api/publicAPI';

function formatSubject(subject) {
  return subject ? subject.replaceAll('_', ' ') : '';
}

function formatContentType(type) {
  if (!type) return 'Resource';
  const map = {
    LESSON: 'Lesson Plan',
    QUIZ: 'Quiz',
    FLASHCARDS: 'Flashcards',
  };
  return map[type] || type.replaceAll('_', ' ');
}

function formatTeacherName(teacher) {
  if (!teacher) return null;
  const parts = [teacher.firstName, teacher.lastName].filter(Boolean);
  return parts.length ? parts.join(' ') : null;
}

function ContentTypeBadge({ type }) {
  const icons = { LESSON: BookOpen, QUIZ: FileText, FLASHCARDS: Layers };
  const Icon = icons[type] || BookOpen;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full"
      style={{ background: '#2D5A4A', color: '#fff' }}>
      <Icon className="w-3.5 h-3.5" />
      {formatContentType(type)}
    </span>
  );
}

// ---- Content renderers ----

function LessonRenderer({ lessonContent }) {
  const sections = lessonContent?.sections || [];
  if (!sections.length) return <EmptyContent />;

  return (
    <div className="space-y-4">
      {sections.map((section, i) => (
        <div key={section.id || i} className="rounded-xl border p-4 sm:p-5" style={{ borderColor: 'rgba(30,42,58,0.08)' }}>
          <h3 className="font-semibold text-base mb-2" style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
            {section.title || `Section ${i + 1}`}
          </h3>
          {section.content && (
            <div className="text-sm leading-relaxed" style={{ color: '#3D4F66' }}
              dangerouslySetInnerHTML={{ __html: section.content }} />
          )}
        </div>
      ))}
    </div>
  );
}

function QuizRenderer({ quizContent }) {
  const questions = quizContent?.questions || [];
  const [showAnswers, setShowAnswers] = useState(false);

  if (!questions.length) return <EmptyContent />;

  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <div key={i} className="rounded-xl border p-4 sm:p-5" style={{ borderColor: 'rgba(30,42,58,0.08)' }}>
          <p className="font-semibold text-sm mb-2" style={{ color: '#1E2A3A' }}>
            {i + 1}. {q.question}
          </p>
          {q.options?.length > 0 && (
            <ul className="space-y-1.5 ml-1">
              {q.options.map((opt, j) => {
                const isCorrect = showAnswers && (
                  opt === q.correctAnswer ||
                  (typeof q.correctAnswer === 'number' && j === q.correctAnswer) ||
                  String.fromCharCode(65 + j) === q.correctAnswer
                );
                return (
                  <li key={j} className={`text-sm px-3 py-1.5 rounded-lg flex items-center gap-2 ${isCorrect ? 'font-semibold' : ''}`}
                    style={{
                      color: isCorrect ? '#2D5A4A' : '#3D4F66',
                      background: isCorrect ? 'rgba(45,90,74,0.08)' : 'transparent',
                    }}>
                    <span className="font-mono text-xs w-5 flex-shrink-0" style={{ color: '#3D4F66' }}>
                      {String.fromCharCode(65 + j)}.
                    </span>
                    {typeof opt === 'string' ? opt : opt.text || opt.label || JSON.stringify(opt)}
                    {isCorrect && <CheckCircle className="w-3.5 h-3.5 ml-auto flex-shrink-0" style={{ color: '#2D5A4A' }} />}
                  </li>
                );
              })}
            </ul>
          )}
          {q.points && <p className="text-xs mt-2" style={{ color: '#3D4F66' }}>({q.points} pts)</p>}
        </div>
      ))}

      <button type="button" onClick={() => setShowAnswers(v => !v)}
        className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl border-2 transition-all hover:shadow-sm"
        style={{ borderColor: '#1E4035', color: '#1E2A3A', background: '#fff' }}>
        {showAnswers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showAnswers ? 'Hide Answers' : 'Show Answers'}
      </button>
    </div>
  );
}

function FlashcardRenderer({ flashcardContent }) {
  const cards = flashcardContent?.cards || [];
  const [flipped, setFlipped] = useState({});

  if (!cards.length) return <EmptyContent />;

  const toggle = (i) => setFlipped(prev => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {cards.map((card, i) => {
        const front = card.front || card.term || '';
        const back = card.back || card.definition || '';
        const isFlipped = !!flipped[i];

        return (
          <button key={i} type="button" onClick={() => toggle(i)}
            className="text-left rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer min-h-[120px] flex flex-col justify-center"
            style={{
              borderColor: isFlipped ? '#2D5A4A' : 'rgba(30,42,58,0.08)',
              background: isFlipped ? 'rgba(45,90,74,0.04)' : '#fff',
            }}>
            <p className="text-xs uppercase tracking-wide font-semibold mb-1"
              style={{ color: isFlipped ? '#2D5A4A' : '#3D4F66' }}>
              {isFlipped ? 'Answer' : 'Term'}
            </p>
            <p className="text-sm leading-relaxed" style={{ color: '#1E2A3A' }}>
              {isFlipped ? back : front}
            </p>
            <p className="text-[11px] mt-2" style={{ color: '#3D4F66' }}>
              Click to {isFlipped ? 'see term' : 'flip'}
            </p>
          </button>
        );
      })}
    </div>
  );
}

function EmptyContent() {
  return (
    <p className="text-sm py-8 text-center" style={{ color: '#3D4F66' }}>
      Content preview not available.
    </p>
  );
}

// ---- Related card ----
function RelatedCard({ item }) {
  return (
    <Link to={`/resources/${item.slug}`}
      className="block rounded-xl border p-4 transition-all hover:shadow-md hover:-translate-y-0.5"
      style={{ borderColor: 'rgba(30,42,58,0.08)', background: '#fff' }}>
      <div className="flex items-center gap-2 mb-2">
        <ContentTypeBadge type={item.contentType} />
        {item.gradeLevel && (
          <span className="text-xs font-medium" style={{ color: '#3D4F66' }}>Grade {item.gradeLevel}</span>
        )}
      </div>
      <h4 className="font-semibold text-sm line-clamp-2" style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
        {item.title}
      </h4>
      {item.description && (
        <p className="text-xs mt-1 line-clamp-2" style={{ color: '#3D4F66' }}>{item.description}</p>
      )}
      <div className="flex items-center gap-3 mt-3 text-xs" style={{ color: '#3D4F66' }}>
        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{item.viewCount ?? 0}</span>
        <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{item.likeCount ?? 0}</span>
      </div>
    </Link>
  );
}

// ---- Main page ----
export default function PublicResourcePage() {
  const { slug } = useParams();
  const [content, setContent] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadContent = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const [data, relData] = await Promise.all([
        publicAPI.getResourceBySlug(slug),
        publicAPI.getRelatedResources(slug).catch(() => ({ content: [] })),
      ]);
      setContent(data);
      setRelated(relData?.content || []);
    } catch (err) {
      setError(err.message || 'Resource not found.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadContent();
    window.scrollTo(0, 0);
  }, [loadContent]);

  const shareUrl = `https://orbitlearn.app/resources/${slug}`;
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const typeLabel = formatContentType(content?.contentType);
  const teacherName = formatTeacherName(content?.teacher);
  const metaTitle = content ? `${content.title} - Free ${typeLabel} | Orbit Learn` : 'Free Teaching Resource | Orbit Learn';
  const metaDesc = content
    ? (content.description || `Free ${typeLabel.toLowerCase()} for ${content.gradeLevel ? `Grade ${content.gradeLevel} ` : ''}${content.subject ? formatSubject(content.subject) : ''}. Created by teachers, powered by AI.`)
    : '';

  const jsonLd = content ? {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: content.title,
    description: content.description || metaDesc,
    educationalLevel: content.gradeLevel ? `Grade ${content.gradeLevel}` : undefined,
    about: content.subject ? formatSubject(content.subject) : undefined,
    url: shareUrl,
    provider: {
      '@type': 'Organization',
      name: 'Orbit Learn',
      url: 'https://orbitlearn.app',
    },
    ...(teacherName ? { author: { '@type': 'Person', name: teacherName } } : {}),
  } : null;

  // --- Loading / error states ---
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FDF8F3' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#2D5A4A' }} />
          <span className="text-sm" style={{ color: '#3D4F66' }}>Loading resource...</span>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4" style={{ background: '#FDF8F3' }}>
        <Helmet>
          <title>Resource Not Found | Orbit Learn</title>
        </Helmet>
        <h1 className="text-2xl font-bold" style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
          Resource Not Found
        </h1>
        <p className="text-sm" style={{ color: '#3D4F66' }}>
          {error || 'This resource may have been removed or is no longer shared.'}
        </p>
        <Link to="/teacher" className="text-sm font-semibold px-5 py-2.5 rounded-xl"
          style={{ background: '#2D5A4A', color: '#fff' }}>
          Explore Orbit Learn
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#FDF8F3' }}>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDesc} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={shareUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDesc} />
        <link rel="canonical" href={shareUrl} />
        {jsonLd && (
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        )}
      </Helmet>

      {/* --- Nav --- */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{ background: 'rgba(253,248,243,0.95)', borderColor: 'rgba(30,42,58,0.06)' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
          <Link to="/teacher" className="flex items-center gap-2">
            <img src="/assets/images/orbit-learn-logo.png" alt="Orbit Learn" className="h-8"
              onError={(e) => { e.target.style.display = 'none'; }} />
            <span className="text-lg font-bold" style={{ fontFamily: 'Fraunces, serif', color: '#2D5A4A' }}>
              Orbit Learn
            </span>
          </Link>
          <Link to={`/teacher/signup?ref=shared&content=${slug}`}
            className="text-sm font-semibold px-4 py-2 rounded-2xl border-2 transition-all hover:shadow-md"
            style={{
              background: 'linear-gradient(135deg, #D4A853, #E8C97A)',
              borderColor: '#B8923F',
              color: '#1E2A3A',
            }}>
            Sign Up Free
          </Link>
        </div>
      </header>

      {/* --- Main content --- */}
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12"
      >
        {/* Header section */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <ContentTypeBadge type={content.contentType} />
            {content.subject && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(45,90,74,0.08)', color: '#2D5A4A' }}>
                {formatSubject(content.subject)}
              </span>
            )}
            {content.gradeLevel && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(45,90,74,0.08)', color: '#2D5A4A' }}>
                Grade {content.gradeLevel}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mb-3"
            style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
            {content.title}
          </h1>

          {content.description && (
            <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: '#3D4F66' }}>
              {content.description}
            </p>
          )}

          {/* Attribution + stats */}
          <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: '#3D4F66' }}>
            {teacherName && (
              <span className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: '#2D5A4A', color: '#fff' }}>
                  {teacherName.charAt(0)}
                </span>
                {teacherName}
              </span>
            )}
            {content.teacher?.country && (
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{content.teacher.country}</span>
            )}
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{content.viewCount ?? 0} views</span>
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{content.likeCount ?? 0} likes</span>
          </div>
        </section>

        {/* Content renderer */}
        <section className="rounded-2xl border p-5 sm:p-8 mb-8"
          style={{ background: '#fff', borderColor: 'rgba(30,42,58,0.08)', boxShadow: '0 4px 6px rgba(30,42,58,0.05)' }}>
          <h2 className="text-lg font-semibold mb-5" style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
            {typeLabel}
          </h2>
          {content.contentType === 'LESSON' && <LessonRenderer lessonContent={content.lessonContent} />}
          {content.contentType === 'QUIZ' && <QuizRenderer quizContent={content.quizContent} />}
          {content.contentType === 'FLASHCARDS' && <FlashcardRenderer flashcardContent={content.flashcardContent} />}
          {!['LESSON', 'QUIZ', 'FLASHCARDS'].includes(content.contentType) && <EmptyContent />}
        </section>

        {/* CTA Banner */}
        <section className="rounded-2xl p-6 sm:p-8 mb-8 text-center"
          style={{
            background: 'linear-gradient(135deg, #2D5A4A 0%, #3D7A6A 100%)',
            boxShadow: '0 8px 24px rgba(45,90,74,0.2)',
          }}>
          <h2 className="text-xl sm:text-2xl font-bold mb-2" style={{ fontFamily: 'Fraunces, serif', color: '#fff' }}>
            Create your own {typeLabel.toLowerCase()} in 60 seconds — free
          </h2>
          <p className="text-sm mb-5" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Join thousands of teachers using AI to save hours every week.
          </p>
          <Link to={`/teacher/signup?ref=shared&content=${slug}`}
            className="inline-flex items-center gap-2 text-sm font-bold px-6 py-3 rounded-2xl border-2 transition-all hover:shadow-lg hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #D4A853, #E8C97A)',
              borderColor: '#B8923F',
              color: '#1E2A3A',
              boxShadow: '0 4px 0 #B8923F',
            }}>
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Social sharing bar */}
        <section className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-sm font-semibold mr-1" style={{ color: '#1E2A3A' }}>
            <Share2 className="w-4 h-4 inline mr-1" />Share:
          </span>
          <button type="button" onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all hover:shadow-sm"
            style={{ borderColor: 'rgba(30,42,58,0.15)', color: '#1E2A3A', background: '#fff' }}>
            {copied ? <CheckCircle className="w-3.5 h-3.5" style={{ color: '#7BAE7F' }} /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(content.title)}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all hover:shadow-sm"
            style={{ borderColor: 'rgba(30,42,58,0.15)', color: '#1E2A3A', background: '#fff' }}>
            <Twitter className="w-3.5 h-3.5" /> Twitter
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all hover:shadow-sm"
            style={{ borderColor: 'rgba(30,42,58,0.15)', color: '#1E2A3A', background: '#fff' }}>
            <Facebook className="w-3.5 h-3.5" /> Facebook
          </a>
        </section>

        {/* Related resources */}
        {related.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Fraunces, serif', color: '#1E2A3A' }}>
              Related Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {related.filter(r => r.slug).map(item => (
                <RelatedCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}
      </motion.main>

      {/* --- Footer --- */}
      <footer className="border-t py-8 px-4 text-center text-xs" style={{ borderColor: 'rgba(30,42,58,0.06)', color: '#3D4F66' }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>&copy; {new Date().getFullYear()} Orbit Learn. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:underline">About</Link>
            <Link to="/privacy-policy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/teacher" className="hover:underline">For Teachers</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
