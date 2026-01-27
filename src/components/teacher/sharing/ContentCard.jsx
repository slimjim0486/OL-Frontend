import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  FileQuestion,
  Layers,
  Image,
  FileText,
  BookMarked,
  Heart,
  Download,
  Eye,
  ArrowRight,
  Shuffle,
  GraduationCap,
  Calculator,
  Beaker,
  Globe,
  Languages,
  MapPin,
} from 'lucide-react';

// Content type icons and colors
const contentTypeConfig = {
  LESSON: {
    icon: BookOpen,
    color: 'text-teacher-sage',
    bg: 'bg-teacher-sage/10',
    label: 'Lesson',
  },
  QUIZ: {
    icon: FileQuestion,
    color: 'text-teacher-gold',
    bg: 'bg-teacher-gold/10',
    label: 'Quiz',
  },
  FLASHCARD_DECK: {
    icon: Layers,
    color: 'text-teacher-plum',
    bg: 'bg-teacher-plum/10',
    label: 'Flashcards',
  },
  INFOGRAPHIC: {
    icon: Image,
    color: 'text-teacher-terracotta',
    bg: 'bg-teacher-terracotta/10',
    label: 'Infographic',
  },
  WORKSHEET: {
    icon: FileText,
    color: 'text-teacher-chalk',
    bg: 'bg-teacher-chalk/10',
    label: 'Worksheet',
  },
  STUDY_GUIDE: {
    icon: BookMarked,
    color: 'text-teacher-gold',
    bg: 'bg-teacher-gold/10',
    label: 'Study Guide',
  },
};

// Subject icons
const subjectIcons = {
  MATH: Calculator,
  SCIENCE: Beaker,
  ENGLISH: BookOpen,
  ARABIC: Languages,
  SOCIAL_STUDIES: Globe,
};

// Share category labels
const categoryLabels = {
  CURRICULUM_ALIGNED: 'Curriculum',
  PROJECT_BASED: 'Project',
  DIFFERENTIATED: 'Differentiated',
  ASSESSMENT: 'Assessment',
  ENRICHMENT: 'Enrichment',
  INTERVENTION: 'Intervention',
  SEASONAL: 'Seasonal',
  STEM: 'STEM',
  LITERACY: 'Literacy',
  OTHER: 'Other',
};

/**
 * ContentCard - Displays a shared content item in the discover grid
 */
export default function ContentCard({
  content,
  onLike,
  onRemix,
  onView,
  isLiking = false,
  compact = false,
}) {
  const {
    id,
    title,
    description,
    contentType,
    subject,
    gradeLevel,
    shareCategory,
    downloadCount = 0,
    viewCount = 0,
    likeCount = 0,
    isLikedByMe = false,
    isRemixedByMe = false,
    teacher,
  } = content;

  const typeConfig = contentTypeConfig[contentType] || contentTypeConfig.LESSON;
  const TypeIcon = typeConfig.icon;
  const SubjectIcon = subjectIcons[subject] || GraduationCap;

  // Format teacher name
  const teacherName = teacher
    ? [teacher.firstName, teacher.lastName].filter(Boolean).join(' ') || 'Anonymous Teacher'
    : 'Anonymous Teacher';

  // Format numbers for display
  const formatNumber = (num) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={`bg-white rounded-xl border border-teacher-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Header - Content Type Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full ${typeConfig.bg}`}>
          <TypeIcon className={`w-3.5 h-3.5 ${typeConfig.color}`} />
          <span className={`text-xs font-medium ${typeConfig.color}`}>
            {typeConfig.label}
          </span>
        </div>
        {shareCategory && (
          <span className="text-xs text-teacher-text/50 bg-teacher-warmGray/30 px-2 py-0.5 rounded">
            {categoryLabels[shareCategory] || 'Other'}
          </span>
        )}
      </div>

      {/* Title */}
      <h3
        className={`font-semibold text-teacher-text line-clamp-2 mb-2 ${
          compact ? 'text-sm' : 'text-base'
        }`}
      >
        {title}
      </h3>

      {/* Subject & Grade */}
      <div className="flex items-center gap-2 mb-3 text-xs text-teacher-text/60">
        {subject && (
          <span className="inline-flex items-center gap-1">
            <SubjectIcon className="w-3.5 h-3.5" />
            {subject.replace('_', ' ')}
          </span>
        )}
        {gradeLevel && (
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5" />
            Grade {gradeLevel}
          </span>
        )}
      </div>

      {/* Description (hidden on compact) */}
      {!compact && description && (
        <p className="text-sm text-teacher-text/70 line-clamp-2 mb-3">
          {description}
        </p>
      )}

      {/* Teacher Info */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-teacher-border/50">
        <div className="w-6 h-6 rounded-full bg-teacher-sage/20 flex items-center justify-center">
          <span className="text-xs font-medium text-teacher-sage">
            {teacherName.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-teacher-text truncate">
            {teacherName}
          </p>
          {teacher?.schoolName && (
            <p className="text-xs text-teacher-text/50 truncate flex items-center gap-1">
              <MapPin className="w-2.5 h-2.5" />
              {teacher.schoolName}
            </p>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex items-center gap-4 mb-3 text-xs text-teacher-text/50">
        <span className="inline-flex items-center gap-1">
          <Download className="w-3.5 h-3.5" />
          {formatNumber(downloadCount)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Eye className="w-3.5 h-3.5" />
          {formatNumber(viewCount)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Heart className={`w-3.5 h-3.5 ${isLikedByMe ? 'fill-red-500 text-red-500' : ''}`} />
          {formatNumber(likeCount)}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onLike?.(id)}
          disabled={isLiking}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isLikedByMe
              ? 'bg-red-50 text-red-600 hover:bg-red-100'
              : 'bg-teacher-warmGray/30 text-teacher-text/70 hover:bg-teacher-warmGray/50'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLikedByMe ? 'fill-current' : ''}`} />
          {isLikedByMe ? 'Liked' : 'Like'}
        </button>

        <button
          onClick={() => onRemix?.(id)}
          disabled={isRemixedByMe}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isRemixedByMe
              ? 'bg-teacher-sage/20 text-teacher-sage cursor-default'
              : 'bg-teacher-sage/10 text-teacher-sage hover:bg-teacher-sage/20'
          }`}
        >
          <Shuffle className="w-4 h-4" />
          {isRemixedByMe ? 'Remixed' : 'Remix'}
        </button>

        <button
          onClick={() => onView?.(id)}
          className="inline-flex items-center justify-center p-2 rounded-lg bg-teacher-primary text-white hover:bg-teacher-primary/90 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
