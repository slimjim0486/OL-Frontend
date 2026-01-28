import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Download,
  Eye,
  Sparkles,
  GitBranch,
  BookOpen,
  User,
  MapPin,
  GraduationCap,
  Layers,
  FileText,
} from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const CONTENT_TYPE_CONFIG = {
  LESSON: { icon: BookOpen, color: 'chalk', label: 'Lesson' },
  QUIZ: { icon: GraduationCap, color: 'plum', label: 'Quiz' },
  FLASHCARD_DECK: { icon: Layers, color: 'gold', label: 'Flashcards' },
  INFOGRAPHIC: { icon: Sparkles, color: 'terracotta', label: 'Infographic' },
  WORKSHEET: { icon: FileText, color: 'sage', label: 'Worksheet' },
  STUDY_GUIDE: { icon: BookOpen, color: 'chalk', label: 'Study Guide' },
};

const CATEGORY_COLORS = {
  CURRICULUM_ALIGNED: 'bg-teacher-sage/10 text-teacher-sage border-teacher-sage/20',
  PROJECT_BASED: 'bg-teacher-plum/10 text-teacher-plum border-teacher-plum/20',
  DIFFERENTIATED: 'bg-teacher-gold/10 text-teacher-gold border-teacher-gold/20',
  ASSESSMENT: 'bg-teacher-terracotta/10 text-teacher-terracotta border-teacher-terracotta/20',
  ENRICHMENT: 'bg-teacher-chalk/10 text-teacher-chalk border-teacher-chalk/20',
  STEM: 'bg-teacher-plum/10 text-teacher-plum border-teacher-plum/20',
  LITERACY: 'bg-teacher-gold/10 text-teacher-gold border-teacher-gold/20',
  default: 'bg-teacher-ink/5 text-teacher-inkLight border-teacher-ink/10',
};

function formatCategory(category) {
  if (!category) return 'Uncategorized';
  return category.replaceAll('_', ' ');
}

export default function DiscoverContentCard({
  content,
  onToggleLike,
  onRemix,
  likeLoading = false,
  remixLoading = false,
  delay = 0,
}) {
  const { buildPath } = useLocalizedPath();
  if (!content) return null;

  const detailPath = buildPath(`/teacher/discover/${content.id}`);
  const typeConfig = CONTENT_TYPE_CONFIG[content.contentType] || CONTENT_TYPE_CONFIG.LESSON;
  const TypeIcon = typeConfig.icon;
  const categoryClass = CATEGORY_COLORS[content.shareCategory] || CATEGORY_COLORS.default;

  const colorClasses = {
    chalk: 'bg-teacher-chalk/10 text-teacher-chalk',
    plum: 'bg-teacher-plum/10 text-teacher-plum',
    gold: 'bg-teacher-gold/10 text-teacher-gold',
    terracotta: 'bg-teacher-terracotta/10 text-teacher-terracotta',
    sage: 'bg-teacher-sage/10 text-teacher-sage',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
      className="group"
    >
      <div className="relative h-full bg-white rounded-2xl border border-teacher-ink/5 overflow-hidden hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300">
        {/* Top accent bar */}
        <div className={`h-1 w-full bg-teacher-${typeConfig.color}`} />

        <div className="p-5">
          {/* Header with badges */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${categoryClass}`}>
                {formatCategory(content.shareCategory)}
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${colorClasses[typeConfig.color]}`}>
                <TypeIcon className="w-3.5 h-3.5" />
                {typeConfig.label}
              </span>
            </div>
            {content.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
            )}
          </div>

          {/* Title */}
          <Link to={detailPath} className="block mb-2">
            <h3 className="font-display font-semibold text-lg text-teacher-ink group-hover:text-teacher-chalk transition-colors line-clamp-2">
              {content.title || 'Untitled content'}
            </h3>
          </Link>

          {/* Description */}
          {content.description && (
            <p className="text-sm text-teacher-inkLight line-clamp-2 mb-4">
              {content.description}
            </p>
          )}

          {/* Author Info */}
          <div className="flex items-center gap-3 py-3 border-y border-teacher-ink/5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight flex items-center justify-center text-white text-sm font-semibold">
              {content.teacher?.displayName?.charAt(0)?.toUpperCase() || 'T'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-teacher-ink truncate">
                {content.teacher?.displayName || 'Anonymous Teacher'}
              </p>
              {content.teacher?.country && (
                <p className="text-xs text-teacher-inkLight flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {content.teacher.country}
                </p>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 mt-3 text-xs text-teacher-inkLight">
            <span className="inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" />
              {content.downloadCount || 0}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              {content.viewCount || 0}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className={`w-3.5 h-3.5 ${content.isLikedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
              {content.likeCount || 0}
            </span>
            {content.subject && (
              <span className="inline-flex items-center gap-1.5 ml-auto">
                <BookOpen className="w-3.5 h-3.5" />
                {content.subject.replaceAll('_', ' ')}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 mt-4">
            <button
              type="button"
              onClick={() => onToggleLike?.(content)}
              disabled={likeLoading}
              className={`
                flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${content.isLikedByMe
                  ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                  : 'bg-teacher-paper text-teacher-ink border border-teacher-ink/10 hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50'
                }
              `}
            >
              <Heart className={`w-4 h-4 ${content.isLikedByMe ? 'fill-current' : ''}`} />
              {content.isLikedByMe ? 'Liked' : 'Like'}
            </button>
            <button
              type="button"
              onClick={() => onRemix?.(content)}
              disabled={remixLoading || content.isRemixedByMe}
              className={`
                flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                ${content.isRemixedByMe
                  ? 'bg-teacher-chalk/10 text-teacher-chalk border border-teacher-chalk/20'
                  : 'bg-teacher-chalk text-white hover:bg-teacher-chalkLight shadow-teacher-sm'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              <GitBranch className="w-4 h-4" />
              {content.isRemixedByMe ? 'Remixed' : remixLoading ? 'Remixing...' : 'Remix'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
