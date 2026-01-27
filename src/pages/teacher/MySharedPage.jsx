import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import teacherAPI from '../../services/api/teacherAPI';
import {
  Share2,
  Download,
  Eye,
  Heart,
  ExternalLink,
  EyeOff,
  BookOpen,
  FileQuestion,
  Layers,
  Image,
  FileText,
  BookMarked,
  Loader2,
  TrendingUp,
  Shuffle,
  ArrowRight,
  BarChart3,
  Plus,
} from 'lucide-react';

// Content type config
const contentTypeConfig = {
  LESSON: { icon: BookOpen, color: 'text-teacher-sage', bg: 'bg-teacher-sage/10', label: 'Lesson' },
  QUIZ: { icon: FileQuestion, color: 'text-teacher-gold', bg: 'bg-teacher-gold/10', label: 'Quiz' },
  FLASHCARD_DECK: { icon: Layers, color: 'text-teacher-plum', bg: 'bg-teacher-plum/10', label: 'Flashcards' },
  INFOGRAPHIC: { icon: Image, color: 'text-teacher-terracotta', bg: 'bg-teacher-terracotta/10', label: 'Infographic' },
  WORKSHEET: { icon: FileText, color: 'text-teacher-chalk', bg: 'bg-teacher-chalk/10', label: 'Worksheet' },
  STUDY_GUIDE: { icon: BookMarked, color: 'text-teacher-gold', bg: 'bg-teacher-gold/10', label: 'Study Guide' },
};

/**
 * MySharedPage - Dashboard for teacher's shared content and remixes
 */
export default function MySharedPage() {
  const navigate = useNavigate();
  const localizedPath = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  // State
  const [stats, setStats] = useState(null);
  const [sharedContent, setSharedContent] = useState([]);
  const [remixes, setRemixes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('shared'); // 'shared' | 'remixes'
  const [unsharing, setUnsharing] = useState(null);

  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsResponse, sharedResponse, remixesResponse] = await Promise.all([
        teacherAPI.getMySharingStats(),
        teacherAPI.getMySharedContent(),
        teacherAPI.getMyRemixes(),
      ]);

      setStats(statsResponse);
      setSharedContent(sharedResponse?.content || []);
      setRemixes(remixesResponse?.content || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load sharing data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle unshare
  const handleUnshare = async (contentId) => {
    if (!confirm('Are you sure you want to unshare this content? It will no longer be visible to other teachers.')) {
      return;
    }

    setUnsharing(contentId);
    try {
      await teacherAPI.unshareContent(contentId);
      setSharedContent((prev) => prev.filter((c) => c.id !== contentId));
      // Update stats
      if (stats) {
        setStats((prev) => ({
          ...prev,
          totalShared: Math.max(0, prev.totalShared - 1),
        }));
      }
    } catch (err) {
      console.error('Failed to unshare:', err);
      alert('Failed to unshare content');
    } finally {
      setUnsharing(null);
    }
  };

  // Navigate to public view
  const handleViewPublic = (contentId) => {
    navigate(localizedPath(`/teacher/discover/${contentId}`));
  };

  // Navigate to content editor
  const handleEdit = (contentId) => {
    navigate(localizedPath(`/teacher/content/${contentId}`));
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-teacher-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-teacher-sage" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-teacher-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-teacher-text/60 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-teacher-background">
      {/* Header */}
      <div className="bg-white border-b border-teacher-border">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
                <Share2 className="w-6 h-6 text-teacher-sage" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-teacher-text">My Shared Content</h1>
                <p className="text-teacher-text/60">
                  Manage your contributions to the teacher community
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(localizedPath('/teacher/discover'))}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
            >
              Discover Content
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-teacher-warmGray/20 rounded-xl p-4">
              <div className="flex items-center gap-2 text-teacher-text/60 mb-1">
                <Share2 className="w-4 h-4" />
                <span className="text-sm">Shared</span>
              </div>
              <p className="text-2xl font-semibold text-teacher-text">
                {stats?.totalShared || 0}
              </p>
            </div>

            <div className="bg-teacher-warmGray/20 rounded-xl p-4">
              <div className="flex items-center gap-2 text-teacher-text/60 mb-1">
                <Download className="w-4 h-4" />
                <span className="text-sm">Remixes</span>
              </div>
              <p className="text-2xl font-semibold text-teacher-text">
                {stats?.totalDownloads || 0}
              </p>
            </div>

            <div className="bg-teacher-warmGray/20 rounded-xl p-4">
              <div className="flex items-center gap-2 text-teacher-text/60 mb-1">
                <Eye className="w-4 h-4" />
                <span className="text-sm">Views</span>
              </div>
              <p className="text-2xl font-semibold text-teacher-text">
                {stats?.totalViews || 0}
              </p>
            </div>

            <div className="bg-teacher-warmGray/20 rounded-xl p-4">
              <div className="flex items-center gap-2 text-teacher-text/60 mb-1">
                <Heart className="w-4 h-4" />
                <span className="text-sm">Likes</span>
              </div>
              <p className="text-2xl font-semibold text-teacher-text">
                {stats?.totalLikes || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-teacher-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('shared')}
              className={`py-3 border-b-2 transition-colors ${
                activeTab === 'shared'
                  ? 'border-teacher-sage text-teacher-sage font-medium'
                  : 'border-transparent text-teacher-text/60 hover:text-teacher-text'
              }`}
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>My Shared Content</span>
                <span className="text-xs bg-teacher-warmGray/50 px-2 py-0.5 rounded-full">
                  {sharedContent.length}
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('remixes')}
              className={`py-3 border-b-2 transition-colors ${
                activeTab === 'remixes'
                  ? 'border-teacher-sage text-teacher-sage font-medium'
                  : 'border-transparent text-teacher-text/60 hover:text-teacher-text'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shuffle className="w-4 h-4" />
                <span>My Remixes</span>
                <span className="text-xs bg-teacher-warmGray/50 px-2 py-0.5 rounded-full">
                  {remixes.length}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'shared' ? (
          sharedContent.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-teacher-warmGray/50 flex items-center justify-center mx-auto mb-4">
                <Share2 className="w-8 h-8 text-teacher-text/30" />
              </div>
              <h3 className="text-lg font-medium text-teacher-text mb-2">
                No shared content yet
              </h3>
              <p className="text-teacher-text/60 mb-4 max-w-md mx-auto">
                Share your lessons, quizzes, and flashcards with other teachers to help build our community library.
              </p>
              <button
                onClick={() => navigate(localizedPath('/teacher/content'))}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Go to My Content
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {sharedContent.map((item) => {
                const typeConfig = contentTypeConfig[item.contentType] || contentTypeConfig.LESSON;
                const TypeIcon = typeConfig.icon;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl border border-teacher-border p-4"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-xl ${typeConfig.bg} flex items-center justify-center flex-shrink-0`}>
                        <TypeIcon className={`w-6 h-6 ${typeConfig.color}`} />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-medium text-teacher-text line-clamp-1">
                              {item.title}
                            </h3>
                            <p className="text-sm text-teacher-text/60 mt-0.5">
                              {typeConfig.label} | {item.subject?.replace('_', ' ')} | Grade {item.gradeLevel || 'N/A'}
                            </p>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center gap-4 text-sm text-teacher-text/50 flex-shrink-0">
                            <span className="inline-flex items-center gap-1">
                              <Download className="w-4 h-4" />
                              {item.downloadCount || 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              {item.viewCount || 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Heart className="w-4 h-4" />
                              {item.likeCount || 0}
                            </span>
                          </div>
                        </div>

                        {/* Meta */}
                        <div className="flex items-center gap-4 mt-3 text-sm">
                          <span className="text-teacher-text/50">
                            Shared {formatDate(item.sharedAt)}
                          </span>
                          {item.shareCategory && (
                            <span className="text-xs bg-teacher-warmGray/30 text-teacher-text/60 px-2 py-0.5 rounded">
                              {item.shareCategory.replace('_', ' ')}
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-4">
                          <button
                            onClick={() => handleViewPublic(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-teacher-sage hover:bg-teacher-sage/10 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Public Page
                          </button>
                          <button
                            onClick={() => handleEdit(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-teacher-text/70 hover:bg-teacher-warmGray/30 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleUnshare(item.id)}
                            disabled={unsharing === item.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {unsharing === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                            Unshare
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        ) : (
          /* Remixes Tab */
          remixes.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-teacher-warmGray/50 flex items-center justify-center mx-auto mb-4">
                <Shuffle className="w-8 h-8 text-teacher-text/30" />
              </div>
              <h3 className="text-lg font-medium text-teacher-text mb-2">
                No remixes yet
              </h3>
              <p className="text-teacher-text/60 mb-4 max-w-md mx-auto">
                Remix content from other teachers to build on their great ideas and customize for your classroom.
              </p>
              <button
                onClick={() => navigate(localizedPath('/teacher/discover'))}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
              >
                Discover Content
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {remixes.map((item) => {
                const typeConfig = contentTypeConfig[item.contentType] || contentTypeConfig.LESSON;
                const TypeIcon = typeConfig.icon;

                const originalTeacherName = item.remixedFrom?.teacher
                  ? [item.remixedFrom.teacher.firstName, item.remixedFrom.teacher.lastName]
                      .filter(Boolean)
                      .join(' ') || 'Anonymous Teacher'
                  : 'Unknown Teacher';

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-xl border border-teacher-border p-4"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-xl ${typeConfig.bg} flex items-center justify-center flex-shrink-0`}>
                        <TypeIcon className={`w-6 h-6 ${typeConfig.color}`} />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-teacher-text line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-teacher-text/60 mt-0.5">
                          {typeConfig.label} | {item.subject?.replace('_', ' ')} | Grade {item.gradeLevel || 'N/A'}
                        </p>

                        {/* Original Attribution */}
                        {item.remixedFrom && (
                          <div className="mt-2 p-2 rounded-lg bg-teacher-plum/10 border border-teacher-plum/20">
                            <p className="text-sm text-teacher-text/70">
                              Remixed from{' '}
                              <button
                                onClick={() => navigate(localizedPath(`/teacher/discover/${item.remixedFrom.id}`))}
                                className="font-medium text-teacher-plum hover:underline"
                              >
                                {item.remixedFrom.title}
                              </button>
                              {' '}by {originalTeacherName}
                            </p>
                          </div>
                        )}

                        {/* Meta */}
                        <div className="flex items-center gap-4 mt-3 text-sm">
                          <span className="text-teacher-text/50">
                            Created {formatDate(item.createdAt)}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            item.status === 'PUBLISHED'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-teacher-warmGray/50 text-teacher-text/60'
                          }`}>
                            {item.status}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-4">
                          <button
                            onClick={() => handleEdit(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-teacher-sage/10 text-teacher-sage hover:bg-teacher-sage/20 transition-colors"
                          >
                            Edit Content
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
}
