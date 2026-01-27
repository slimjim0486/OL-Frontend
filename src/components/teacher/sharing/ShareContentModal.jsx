import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Share2,
  Globe,
  BookOpen,
  Beaker,
  Rocket,
  ClipboardCheck,
  Sparkles,
  LifeBuoy,
  Calendar,
  Zap,
  BookMarked,
  Folder,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

// Share category options with icons
const SHARE_CATEGORIES = [
  {
    value: 'CURRICULUM_ALIGNED',
    label: 'Curriculum Aligned',
    description: 'Follows specific curriculum standards',
    icon: BookOpen,
  },
  {
    value: 'PROJECT_BASED',
    label: 'Project Based',
    description: 'Hands-on projects and activities',
    icon: Rocket,
  },
  {
    value: 'DIFFERENTIATED',
    label: 'Differentiated',
    description: 'Supports diverse learners',
    icon: Sparkles,
  },
  {
    value: 'ASSESSMENT',
    label: 'Assessment',
    description: 'Tests, quizzes, or evaluations',
    icon: ClipboardCheck,
  },
  {
    value: 'ENRICHMENT',
    label: 'Enrichment',
    description: 'Advanced or extension activities',
    icon: Zap,
  },
  {
    value: 'INTERVENTION',
    label: 'Intervention',
    description: 'Support for struggling learners',
    icon: LifeBuoy,
  },
  {
    value: 'SEASONAL',
    label: 'Seasonal',
    description: 'Holiday or seasonal themes',
    icon: Calendar,
  },
  {
    value: 'STEM',
    label: 'STEM',
    description: 'Science, tech, engineering, math',
    icon: Beaker,
  },
  {
    value: 'LITERACY',
    label: 'Literacy',
    description: 'Reading and writing focused',
    icon: BookMarked,
  },
  {
    value: 'OTHER',
    label: 'Other',
    description: 'General resources',
    icon: Folder,
  },
];

/**
 * ShareContentModal - Modal for sharing content publicly with category selection
 */
export default function ShareContentModal({
  isOpen,
  onClose,
  onShare,
  content,
  isSharing = false,
}) {
  const [selectedCategory, setSelectedCategory] = useState('CURRICULUM_ALIGNED');
  const [acknowledged, setAcknowledged] = useState(false);

  const handleShare = () => {
    if (!acknowledged) return;
    onShare(selectedCategory);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-teacher-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
                <Share2 className="w-5 h-5 text-teacher-sage" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-teacher-text">
                  Share Content
                </h2>
                <p className="text-sm text-teacher-text/60">
                  Make it available to other teachers
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-teacher-warmGray/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-teacher-text/60" />
            </button>
          </div>

          {/* Content Preview */}
          <div className="p-4 bg-teacher-warmGray/20 border-b border-teacher-border">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-lg bg-teacher-primary/10 flex items-center justify-center flex-shrink-0">
                <Globe className="w-6 h-6 text-teacher-primary" />
              </div>
              <div>
                <h3 className="font-medium text-teacher-text line-clamp-1">
                  {content?.title || 'Untitled Content'}
                </h3>
                <p className="text-sm text-teacher-text/60 mt-0.5">
                  {content?.subject?.replace('_', ' ')} | Grade {content?.gradeLevel || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Category Selection */}
          <div className="p-4 overflow-y-auto max-h-[300px]">
            <p className="text-sm font-medium text-teacher-text mb-3">
              Choose a category
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SHARE_CATEGORIES.map((category) => {
                const Icon = category.icon;
                const isSelected = selectedCategory === category.value;
                return (
                  <button
                    key={category.value}
                    onClick={() => setSelectedCategory(category.value)}
                    className={`flex items-start gap-2 p-3 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-teacher-sage bg-teacher-sage/10'
                        : 'border-teacher-border hover:border-teacher-sage/50 hover:bg-teacher-warmGray/30'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        isSelected ? 'text-teacher-sage' : 'text-teacher-text/50'
                      }`}
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          isSelected ? 'text-teacher-sage' : 'text-teacher-text'
                        }`}
                      >
                        {category.label}
                      </p>
                      <p className="text-xs text-teacher-text/50 line-clamp-1">
                        {category.description}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-teacher-sage ml-auto flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Acknowledgment */}
          <div className="p-4 border-t border-teacher-border bg-teacher-warmGray/10">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-teacher-border text-teacher-sage focus:ring-teacher-sage"
              />
              <span className="text-sm text-teacher-text/70">
                I understand this content will be visible to all teachers on Orbit Learn.
                Other teachers can view, like, and remix this content.
              </span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 p-4 border-t border-teacher-border">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-teacher-border text-teacher-text font-medium hover:bg-teacher-warmGray/30 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleShare}
              disabled={!acknowledged || isSharing}
              className="flex-1 px-4 py-2.5 rounded-lg bg-teacher-sage text-white font-medium hover:bg-teacher-sage/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSharing ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Share Publicly
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
