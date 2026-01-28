import { Link } from 'react-router-dom';
import {
  Heart,
  Download,
  Eye,
  Sparkles,
  GitBranch,
  BookOpen,
} from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import TeacherAttribution from './TeacherAttribution';

function formatCategory(category) {
  if (!category) return null;
  return category.replaceAll('_', ' ');
}

function formatContentType(type) {
  if (!type) return null;
  return type.replaceAll('_', ' ');
}

export default function ContentCard({
  content,
  onToggleLike,
  onRemix,
  likeLoading = false,
  remixLoading = false,
  showActions = true,
  detailPath,
}) {
  const { buildPath } = useLocalizedPath();
  if (!content) return null;

  const resolvedDetailPath = detailPath || buildPath(`/teacher/discover/${content.id}`);
  const categoryLabel = formatCategory(content.shareCategory);
  const typeLabel = formatContentType(content.contentType);

  const likeButtonClass = content.isLikedByMe
    ? 'bg-rose-50 text-rose-600 border-rose-200'
    : 'bg-white text-teacher-ink border-teacher-ink/10 hover:border-rose-200 hover:text-rose-600';

  const remixButtonClass = content.isRemixedByMe
    ? 'bg-teacher-chalk/10 text-teacher-chalk border-teacher-chalk/20'
    : 'bg-white text-teacher-ink border-teacher-ink/10 hover:border-teacher-chalk/30 hover:text-teacher-chalk';

  return (
    <div className="teacher-card p-4 sm:p-5 h-full flex flex-col border border-teacher-ink/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {categoryLabel && (
              <span className="teacher-badge basic text-[11px]">
                {categoryLabel}
              </span>
            )}
            {typeLabel && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-teacher-inkLight">
                {typeLabel}
              </span>
            )}
            {content.isFeatured && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
            )}
          </div>
          <Link to={resolvedDetailPath} className="block group">
            <h3 className="font-display font-semibold text-base sm:text-lg text-teacher-ink group-hover:text-teacher-chalk transition-colors line-clamp-2">
              {content.title}
            </h3>
          </Link>
        </div>
      </div>

      {content.description && (
        <p className="text-sm text-teacher-inkLight mt-2 line-clamp-3">
          {content.description}
        </p>
      )}

      <div className="mt-4">
        <TeacherAttribution teacher={content.teacher} />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-teacher-inkLight mt-4">
        <span className="inline-flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5" />
          {content.downloadCount || 0}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5" />
          {content.viewCount || 0}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Heart className="w-3.5 h-3.5" />
          {content.likeCount || 0}
        </span>
        {content.remixedFromId && (
          <span className="inline-flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5" />
            Remix
          </span>
        )}
        {(content.subject || content.gradeLevel) && (
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            {[content.subject, content.gradeLevel].filter(Boolean).join(' • ')}
          </span>
        )}
      </div>

      {showActions && (
        <div className="mt-4 pt-4 border-t border-teacher-ink/5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLike?.(content)}
            disabled={likeLoading}
            className={`teacher-btn-secondary flex-1 justify-center gap-2 ${likeButtonClass}`}
          >
            <Heart className={`w-4 h-4 ${content.isLikedByMe ? 'fill-current' : ''}`} />
            {content.isLikedByMe ? 'Liked' : 'Like'}
          </button>
          <button
            type="button"
            onClick={() => onRemix?.(content)}
            disabled={remixLoading || content.isRemixedByMe}
            className={`teacher-btn-secondary flex-1 justify-center gap-2 ${remixButtonClass}`}
          >
            <GitBranch className="w-4 h-4" />
            {content.isRemixedByMe ? 'Remixed' : remixLoading ? 'Remixing…' : 'Remix'}
          </button>
        </div>
      )}
    </div>
  );
}
