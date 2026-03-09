import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Download,
  Eye,
  GitBranch,
  Sparkles,
} from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherAttribution from '../../components/teacher/sharing/TeacherAttribution';
import RemixAttribution from '../../components/teacher/sharing/RemixAttribution';
import ContentCard from '../../components/teacher/sharing/ContentCard';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';

function formatSubject(subject) {
  return subject ? subject.replaceAll('_', ' ') : 'All Subjects';
}

function formatContentType(type) {
  return type ? type.replaceAll('_', ' ') : 'Content';
}

export default function SharedContentViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [content, setContent] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [likeLoading, setLikeLoading] = useState(false);
  const [remixLoading, setRemixLoading] = useState(false);

  const headerActions = (
    <Link to={buildPath('/teacher/discover')} className="teacher-btn-secondary inline-flex items-center gap-2">
      <ArrowLeft className="w-4 h-4" />
      Back to Discover
    </Link>
  );

  const loadContent = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [contentResponse, relatedResponse] = await Promise.all([
        teacherAPI.getSharedContent(id),
        teacherAPI.getRelatedSharedContent(id),
      ]);
      setContent(contentResponse || null);
      setRelated(relatedResponse?.content || []);
    } catch (err) {
      setError(err.message || 'Failed to load shared content.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const stats = useMemo(() => {
    if (!content) return [];
    const items = [
      { icon: Download, label: 'Remixes', value: content.downloadCount ?? 0 },
      { icon: Eye, label: 'Views', value: content.viewCount ?? 0 },
      { icon: Heart, label: 'Likes', value: content.likeCount ?? 0 },
    ];
    if (content.contentType) {
      items.push({
        icon: GitBranch,
        label: 'Type',
        value: formatContentType(content.contentType),
      });
    }
    return items;
  }, [content]);

  const handleToggleLike = async () => {
    if (!content?.id || likeLoading) return;
    setLikeLoading(true);

    const wasLiked = !!content.isLikedByMe;
    setContent((prev) =>
      prev
        ? {
            ...prev,
            isLikedByMe: !wasLiked,
            likeCount: Math.max(0, (prev.likeCount || 0) + (wasLiked ? -1 : 1)),
          }
        : prev
    );

    try {
      if (wasLiked) {
        await teacherAPI.unlikeSharedContent(content.id);
      } else {
        await teacherAPI.likeSharedContent(content.id);
      }
    } catch (err) {
      setContent((prev) =>
        prev
          ? {
              ...prev,
              isLikedByMe: wasLiked,
              likeCount: Math.max(0, (prev.likeCount || 0) + (wasLiked ? 1 : -1)),
            }
          : prev
      );
      setError(err.message || 'Failed to update like.');
    } finally {
      setLikeLoading(false);
    }
  };

  const handleRemix = async () => {
    if (!content?.id || remixLoading || content.isRemixedByMe) return;
    setRemixLoading(true);
    try {
      const response = await teacherAPI.remixSharedContent(content.id);
      const remixId = response?.id || response?.data?.id;
      if (remixId) {
        setContent((prev) => (prev ? { ...prev, isRemixedByMe: true } : prev));
        navigate(getTeacherContentDetailPath(buildPath, {
          id: remixId,
          contentType: content.contentType,
        }));
        return;
      }
      throw new Error('Remix created but no ID was returned.');
    } catch (err) {
      setError(err.message || 'Failed to remix content.');
    } finally {
      setRemixLoading(false);
    }
  };

  return (
    <TeacherLayout
      title="Shared Content"
      subtitle="Explore and remix shared resources"
      headerActions={headerActions}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4 sm:space-y-6"
      >
        {error && (
          <div className="bg-teacher-coral/10 border border-teacher-coral/20 text-teacher-coral px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="teacher-card p-10 text-center text-teacher-inkLight">
            Loading shared content…
          </div>
        ) : !content ? (
          <div className="teacher-card p-10 text-center">
            <p className="font-semibold text-teacher-ink">Content not found</p>
            <p className="text-sm text-teacher-inkLight mt-1">
              This shared content may have been removed.
            </p>
          </div>
        ) : (
          <>
            <div className="teacher-card p-5 sm:p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teacher-inkLight">
                  {content.shareCategory && (
                    <span className="teacher-badge basic text-[11px]">
                      {content.shareCategory.replaceAll('_', ' ')}
                    </span>
                  )}
                  {content.contentType && (
                    <span>{formatContentType(content.contentType)}</span>
                  )}
                  {(content.subject || content.gradeLevel) && <span>•</span>}
                  {content.subject && <span>{formatSubject(content.subject)}</span>}
                  {content.gradeLevel && (
                    <>
                      <span>•</span>
                      <span>Grade {content.gradeLevel}</span>
                    </>
                  )}
                </div>

                <div>
                  <h1 className="font-display font-semibold text-2xl sm:text-3xl text-teacher-ink">
                    {content.title}
                  </h1>
                  {content.description && (
                    <p className="text-teacher-inkLight mt-2 max-w-3xl">
                      {content.description}
                    </p>
                  )}
                </div>

                <TeacherAttribution teacher={content.teacher} />

                {content.remixedFromId && (
                  <RemixAttribution remixedFrom={content.remixedFrom} remixedFromId={content.remixedFromId} />
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {stats.map((item) => (
                    <div key={item.label} className="teacher-stat-card">
                      <item.icon className="w-5 h-5 text-teacher-chalk mb-2" />
                      <p className="text-xl font-bold text-teacher-ink">{item.value}</p>
                      <p className="text-xs text-teacher-inkLight">{item.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    disabled={likeLoading}
                    className={`teacher-btn-secondary inline-flex items-center justify-center gap-2 ${
                      content.isLikedByMe ? 'text-rose-600 border-rose-200 bg-rose-50' : ''
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${content.isLikedByMe ? 'fill-current' : ''}`} />
                    {content.isLikedByMe ? 'Liked' : 'Like'}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemix}
                    disabled={remixLoading || content.isRemixedByMe}
                    className="teacher-btn-primary inline-flex items-center justify-center gap-2"
                  >
                    <GitBranch className="w-4 h-4" />
                    {content.isRemixedByMe ? 'Remixed' : remixLoading ? 'Remixing…' : 'Remix'}
                  </button>
                  <button type="button" onClick={loadContent} className="teacher-btn-secondary inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Refresh
                  </button>
                </div>
              </div>
            </div>

            <div className="teacher-card p-5 sm:p-6">
              <h2 className="font-display font-semibold text-lg text-teacher-ink mb-3">
                Content Preview
              </h2>
              {content.lessonContent?.sections?.length ? (
                <div className="space-y-3">
                  {content.lessonContent.sections.slice(0, 5).map((section, index) => (
                    <div key={section.id || index} className="border border-teacher-ink/5 rounded-xl p-3">
                      <p className="text-sm font-semibold text-teacher-ink">
                        {section.title || `Section ${index + 1}`}
                      </p>
                      {section.content && (
                        <p className="text-sm text-teacher-inkLight mt-1 line-clamp-3">
                          {section.content}
                        </p>
                      )}
                    </div>
                  ))}
                  {content.lessonContent.sections.length > 5 && (
                    <p className="text-xs text-teacher-inkLight">
                      Showing 5 of {content.lessonContent.sections.length} sections.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-teacher-inkLight">
                  A full preview is not available for this content type yet. Remix it to view and edit the complete content.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-lg text-teacher-ink">
                  Related Content
                </h2>
                <Link to={buildPath('/teacher/discover')} className="teacher-link text-sm">
                  Browse more
                </Link>
              </div>
              {related.length === 0 ? (
                <div className="teacher-card p-6 text-sm text-teacher-inkLight">
                  No related content yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {related.map((item) => (
                    <ContentCard key={item.id} content={item} showActions={false} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </TeacherLayout>
  );
}
