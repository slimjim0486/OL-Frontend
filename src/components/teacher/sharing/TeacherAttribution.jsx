import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import { MapPin, ExternalLink, BookOpen } from 'lucide-react';

/**
 * TeacherAttribution - Shows the original teacher info for shared/remixed content
 */
export default function TeacherAttribution({
  teacher,
  sharedContentCount,
  onClick,
  compact = false,
}) {
  const navigate = useNavigate();
  const localizedPath = useLocalizedPath();

  if (!teacher) return null;

  const teacherName = [teacher.firstName, teacher.lastName]
    .filter(Boolean)
    .join(' ') || 'Anonymous Teacher';

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (teacher.isProfilePublic !== false) {
      navigate(localizedPath(`/teacher/discover/teacher/${teacher.id}`));
    }
  };

  if (compact) {
    return (
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-2 text-sm text-teacher-text/70 hover:text-teacher-text transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-teacher-sage/20 flex items-center justify-center">
          <span className="text-xs font-medium text-teacher-sage">
            {teacherName.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="font-medium">{teacherName}</span>
        {teacher.isProfilePublic !== false && (
          <ExternalLink className="w-3 h-3 text-teacher-text/40" />
        )}
      </button>
    );
  }

  return (
    <div className="bg-teacher-warmGray/20 rounded-xl p-4">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-teacher-sage/20 flex items-center justify-center flex-shrink-0">
          <span className="text-lg font-medium text-teacher-sage">
            {teacherName.charAt(0).toUpperCase()}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-teacher-text">
              {teacherName}
            </h4>
            {teacher.isProfilePublic !== false && (
              <button
                onClick={handleClick}
                className="text-teacher-sage hover:text-teacher-sage/80 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
            )}
          </div>

          {teacher.schoolName && (
            <p className="text-sm text-teacher-text/60 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              {teacher.schoolName}
              {teacher.country && `, ${teacher.country}`}
            </p>
          )}

          {teacher.primarySubject && (
            <p className="text-sm text-teacher-text/60 mt-0.5">
              {teacher.primarySubject.replace('_', ' ')}
            </p>
          )}

          {teacher.bio && (
            <p className="text-sm text-teacher-text/70 mt-2 line-clamp-2">
              {teacher.bio}
            </p>
          )}

          {typeof sharedContentCount === 'number' && sharedContentCount > 0 && (
            <button
              onClick={handleClick}
              className="inline-flex items-center gap-1.5 mt-2 text-sm text-teacher-sage hover:text-teacher-sage/80 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              View {sharedContentCount} shared {sharedContentCount === 1 ? 'resource' : 'resources'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * RemixAttribution - Shows that content was remixed from another teacher
 *
 * Can accept either:
 * - originalContent: The full original content object
 * - originalId: Just the ID (will fetch content on mount)
 */
export function RemixAttribution({ originalContent, originalId, onClick, style }) {
  const navigate = useNavigate();
  const localizedPath = useLocalizedPath();
  const [content, setContent] = React.useState(originalContent);
  const [loading, setLoading] = React.useState(!originalContent && !!originalId);

  // Fetch original content if only ID is provided
  React.useEffect(() => {
    if (originalId && !originalContent) {
      import('../../../services/api/teacherAPI').then(({ teacherAPI }) => {
        teacherAPI.getSharedContent(originalId)
          .then((response) => {
            setContent(response.data);
            setLoading(false);
          })
          .catch(() => {
            setLoading(false);
          });
      });
    }
  }, [originalId, originalContent]);

  if (loading) {
    return (
      <div style={style} className="bg-teacher-plum/10 rounded-lg p-3 border border-teacher-plum/20 animate-pulse">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teacher-plum/20" />
          <div className="flex-1">
            <div className="h-4 bg-teacher-plum/10 rounded w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!content) return null;

  const teacherName = content.teacher
    ? [content.teacher.firstName, content.teacher.lastName]
        .filter(Boolean)
        .join(' ') || 'Anonymous Teacher'
    : 'Unknown Teacher';

  const handleViewOriginal = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(localizedPath(`/teacher/discover/${content.id}`));
    }
  };

  return (
    <div style={style} className="bg-teacher-plum/10 rounded-lg p-3 border border-teacher-plum/20">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-teacher-plum/20 flex items-center justify-center">
          <span className="text-xs font-medium text-teacher-plum">R</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-teacher-text">
            Remixed from{' '}
            <button
              onClick={handleViewOriginal}
              className="font-medium text-teacher-plum hover:underline"
            >
              {content.title}
            </button>
          </p>
          <p className="text-xs text-teacher-text/60">
            by {teacherName}
          </p>
        </div>
      </div>
    </div>
  );
}
