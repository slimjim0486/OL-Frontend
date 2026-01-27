import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import teacherAPI from '../../services/api/teacherAPI';
import { TeacherAttribution, ContentCard } from '../../components/teacher/sharing';
import {
  ArrowLeft,
  Heart,
  Shuffle,
  Share2,
  Eye,
  Download,
  BookOpen,
  FileQuestion,
  Layers,
  Image,
  FileText,
  BookMarked,
  Calculator,
  Beaker,
  Globe,
  Languages,
  GraduationCap,
  Loader2,
  Copy,
  Check,
  Flag,
  Clock,
  MapPin,
} from 'lucide-react';

// Content type config
const contentTypeConfig = {
  LESSON: { icon: BookOpen, color: 'text-teacher-sage', label: 'Lesson' },
  QUIZ: { icon: FileQuestion, color: 'text-teacher-gold', label: 'Quiz' },
  FLASHCARD_DECK: { icon: Layers, color: 'text-teacher-plum', label: 'Flashcards' },
  INFOGRAPHIC: { icon: Image, color: 'text-teacher-terracotta', label: 'Infographic' },
  WORKSHEET: { icon: FileText, color: 'text-teacher-chalk', label: 'Worksheet' },
  STUDY_GUIDE: { icon: BookMarked, color: 'text-teacher-gold', label: 'Study Guide' },
};

// Subject icons
const subjectIcons = {
  MATH: Calculator,
  SCIENCE: Beaker,
  ENGLISH: BookOpen,
  ARABIC: Languages,
  SOCIAL_STUDIES: Globe,
};

/**
 * SharedContentViewPage - View a single shared content item
 */
export default function SharedContentViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const localizedPath = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  // State
  const [content, setContent] = useState(null);
  const [relatedContent, setRelatedContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiking, setIsLiking] = useState(false);
  const [isRemixing, setIsRemixing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch content
  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [contentResponse, relatedResponse] = await Promise.all([
        teacherAPI.getSharedContent(id),
        teacherAPI.getRelatedContent(id),
      ]);

      if (contentResponse) {
        setContent(contentResponse);
      } else {
        setError('Content not found');
      }

      if (relatedResponse?.content) {
        setRelatedContent(relatedResponse.content);
      }
    } catch (err) {
      console.error('Failed to fetch content:', err);
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  // Handle like
  const handleLike = async () => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    setIsLiking(true);
    try {
      if (content.isLikedByMe) {
        await teacherAPI.unlikeContent(id);
      } else {
        await teacherAPI.likeContent(id);
      }

      setContent((prev) => ({
        ...prev,
        isLikedByMe: !prev.isLikedByMe,
        likeCount: prev.isLikedByMe ? prev.likeCount - 1 : prev.likeCount + 1,
      }));
    } catch (err) {
      console.error('Failed to like:', err);
    } finally {
      setIsLiking(false);
    }
  };

  // Handle remix
  const handleRemix = async () => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    setIsRemixing(true);
    try {
      const response = await teacherAPI.remixContent(id);
      if (response.id) {
        navigate(localizedPath(`/teacher/content/${response.id}`));
      }
    } catch (err) {
      console.error('Failed to remix:', err);
      alert(err.message || 'Failed to remix content');
    } finally {
      setIsRemixing(false);
    }
  };

  // Copy share link
  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle related content actions
  const handleRelatedLike = async (contentId) => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    try {
      const item = relatedContent.find((c) => c.id === contentId);
      if (item?.isLikedByMe) {
        await teacherAPI.unlikeContent(contentId);
      } else {
        await teacherAPI.likeContent(contentId);
      }

      setRelatedContent((prev) =>
        prev.map((c) =>
          c.id === contentId
            ? {
                ...c,
                isLikedByMe: !c.isLikedByMe,
                likeCount: c.isLikedByMe ? c.likeCount - 1 : c.likeCount + 1,
              }
            : c
        )
      );
    } catch (err) {
      console.error('Failed to like:', err);
    }
  };

  const handleRelatedRemix = async (contentId) => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    try {
      const response = await teacherAPI.remixContent(contentId);
      if (response.id) {
        navigate(localizedPath(`/teacher/content/${response.id}`));
      }
    } catch (err) {
      console.error('Failed to remix:', err);
      alert(err.message || 'Failed to remix content');
    }
  };

  const handleRelatedView = (contentId) => {
    navigate(localizedPath(`/teacher/discover/${contentId}`));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-teacher-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-teacher-sage" />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen bg-teacher-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-teacher-text/60 mb-4">{error || 'Content not found'}</p>
          <button
            onClick={() => navigate(localizedPath('/teacher/discover'))}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Discover
          </button>
        </div>
      </div>
    );
  }

  const typeConfig = contentTypeConfig[content.contentType] || contentTypeConfig.LESSON;
  const TypeIcon = typeConfig.icon;
  const SubjectIcon = subjectIcons[content.subject] || GraduationCap;

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-teacher-background">
      {/* Header */}
      <div className="bg-white border-b border-teacher-border sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(localizedPath('/teacher/discover'))}
              className="inline-flex items-center gap-2 text-teacher-text/70 hover:text-teacher-text transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Discover</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-teacher-border text-teacher-text/70 hover:bg-teacher-warmGray/30 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="text-sm">Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Content Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Content Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-teacher-border p-6"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-teacher-sage/10 flex items-center justify-center flex-shrink-0">
                  <TypeIcon className={`w-7 h-7 ${typeConfig.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-sm font-medium ${typeConfig.color}`}>
                      {typeConfig.label}
                    </span>
                    {content.shareCategory && (
                      <span className="text-xs text-teacher-text/50 bg-teacher-warmGray/30 px-2 py-0.5 rounded">
                        {content.shareCategory.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl font-semibold text-teacher-text">
                    {content.title}
                  </h1>
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-teacher-text/60 mb-4">
                {content.subject && (
                  <span className="inline-flex items-center gap-1">
                    <SubjectIcon className="w-4 h-4" />
                    {content.subject.replace('_', ' ')}
                  </span>
                )}
                {content.gradeLevel && (
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="w-4 h-4" />
                    Grade {content.gradeLevel}
                  </span>
                )}
                {content.sharedAt && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Shared {formatDate(content.sharedAt)}
                  </span>
                )}
              </div>

              {/* Description */}
              {content.description && (
                <p className="text-teacher-text/70 mb-4">
                  {content.description}
                </p>
              )}

              {/* Stats */}
              <div className="flex items-center gap-6 py-4 border-t border-teacher-border">
                <span className="inline-flex items-center gap-2 text-teacher-text/60">
                  <Download className="w-5 h-5" />
                  <span>{content.downloadCount || 0} remixes</span>
                </span>
                <span className="inline-flex items-center gap-2 text-teacher-text/60">
                  <Eye className="w-5 h-5" />
                  <span>{content.viewCount || 0} views</span>
                </span>
                <span className="inline-flex items-center gap-2 text-teacher-text/60">
                  <Heart
                    className={`w-5 h-5 ${
                      content.isLikedByMe ? 'fill-red-500 text-red-500' : ''
                    }`}
                  />
                  <span>{content.likeCount || 0} likes</span>
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-teacher-border">
                <button
                  onClick={handleLike}
                  disabled={isLiking}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                    content.isLikedByMe
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-teacher-warmGray/30 text-teacher-text/70 hover:bg-teacher-warmGray/50'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${content.isLikedByMe ? 'fill-current' : ''}`} />
                  {content.isLikedByMe ? 'Liked' : 'Like'}
                </button>

                <button
                  onClick={handleRemix}
                  disabled={isRemixing || content.isRemixedByMe}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                    content.isRemixedByMe
                      ? 'bg-teacher-sage/20 text-teacher-sage cursor-default'
                      : 'bg-teacher-sage text-white hover:bg-teacher-sage/90'
                  }`}
                >
                  {isRemixing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Shuffle className="w-5 h-5" />
                  )}
                  {content.isRemixedByMe ? 'Already Remixed' : 'Remix This Content'}
                </button>
              </div>
            </motion.div>

            {/* Content Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-teacher-border p-6"
            >
              <h2 className="text-lg font-semibold text-teacher-text mb-4">Content Preview</h2>

              {/* Lesson Content */}
              {content.lessonContent && (
                <div className="prose prose-teacher max-w-none">
                  {content.lessonContent.sections?.map((section, index) => (
                    <div key={index} className="mb-6">
                      {section.title && (
                        <h3 className="text-lg font-medium text-teacher-text mb-2">
                          {section.title}
                        </h3>
                      )}
                      <div
                        dangerouslySetInnerHTML={{ __html: section.content }}
                        className="text-teacher-text/80"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Quiz Content */}
              {content.quizContent && (
                <div className="space-y-4">
                  <p className="text-sm text-teacher-text/60">
                    {content.quizContent.questions?.length || 0} questions
                  </p>
                  {content.quizContent.questions?.slice(0, 3).map((q, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg bg-teacher-warmGray/20 border border-teacher-border/50"
                    >
                      <p className="font-medium text-teacher-text mb-2">
                        {index + 1}. {q.question}
                      </p>
                      <p className="text-sm text-teacher-text/60">
                        Type: {q.type?.replace('_', ' ')}
                      </p>
                    </div>
                  ))}
                  {content.quizContent.questions?.length > 3 && (
                    <p className="text-sm text-teacher-text/50 text-center">
                      +{content.quizContent.questions.length - 3} more questions
                    </p>
                  )}
                </div>
              )}

              {/* Flashcard Content */}
              {content.flashcardContent && (
                <div className="space-y-4">
                  <p className="text-sm text-teacher-text/60">
                    {content.flashcardContent.cards?.length || 0} flashcards
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {content.flashcardContent.cards?.slice(0, 4).map((card, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg bg-teacher-warmGray/20 border border-teacher-border/50"
                      >
                        <p className="text-sm font-medium text-teacher-text line-clamp-2">
                          {card.front}
                        </p>
                      </div>
                    ))}
                  </div>
                  {content.flashcardContent.cards?.length > 4 && (
                    <p className="text-sm text-teacher-text/50 text-center">
                      +{content.flashcardContent.cards.length - 4} more cards
                    </p>
                  )}
                </div>
              )}

              {/* Infographic */}
              {content.infographicUrl && (
                <div className="rounded-lg overflow-hidden border border-teacher-border">
                  <img
                    src={content.infographicUrl}
                    alt={content.title}
                    className="w-full"
                  />
                </div>
              )}

              {/* No content preview available */}
              {!content.lessonContent &&
                !content.quizContent &&
                !content.flashcardContent &&
                !content.infographicUrl && (
                  <p className="text-teacher-text/50 text-center py-8">
                    Remix this content to view the full details
                  </p>
                )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Teacher Attribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <h3 className="text-sm font-medium text-teacher-text/60 mb-3">Created by</h3>
              <TeacherAttribution teacher={content.teacher} />
            </motion.div>

            {/* Report */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-teacher-border p-4"
            >
              <button
                onClick={() => {
                  window.location.href = `mailto:support@orbitlearn.app?subject=Report Content: ${content.id}&body=I would like to report the following content for review:%0A%0AContent ID: ${content.id}%0ATitle: ${content.title}%0A%0AReason for report:`;
                }}
                className="inline-flex items-center gap-2 text-sm text-teacher-text/50 hover:text-teacher-text/70 transition-colors"
              >
                <Flag className="w-4 h-4" />
                Report inappropriate content
              </button>
            </motion.div>

            {/* Related Content */}
            {relatedContent.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <h3 className="text-sm font-medium text-teacher-text/60 mb-3">
                  Related Content
                </h3>
                <div className="space-y-3">
                  {relatedContent.slice(0, 3).map((item) => (
                    <ContentCard
                      key={item.id}
                      content={item}
                      onLike={handleRelatedLike}
                      onRemix={handleRelatedRemix}
                      onView={handleRelatedView}
                      compact
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
