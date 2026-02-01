import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Check,
  X,
  MessageCircle,
  Target,
  Users,
  BookOpen,
  Sparkles,
  ClipboardCheck,
  AlertCircle,
  Lock,
  Loader2,
} from 'lucide-react';

const categoryIcons = {
  STANDARDS_ALIGNMENT: Target,
  DIFFERENTIATION: Users,
  PEDAGOGICAL_TECHNIQUE: BookOpen,
  ENGAGEMENT_ENHANCEMENT: Sparkles,
  ASSESSMENT_IMPROVEMENT: ClipboardCheck,
  CONTENT_GAP: AlertCircle,
};

const categoryLabels = {
  STANDARDS_ALIGNMENT: 'Standards',
  DIFFERENTIATION: 'Differentiation',
  PEDAGOGICAL_TECHNIQUE: 'Pedagogy',
  ENGAGEMENT_ENHANCEMENT: 'Engagement',
  ASSESSMENT_IMPROVEMENT: 'Assessment',
  CONTENT_GAP: 'Content Gap',
};

const categoryThemes = {
  STANDARDS_ALIGNMENT: {
    accent: '#2D5A4A',
    soft: '#ECF3F0',
    border: '#B9D0C6',
  },
  DIFFERENTIATION: {
    accent: '#7B5EA7',
    soft: '#F3EEF9',
    border: '#D7C9EB',
  },
  PEDAGOGICAL_TECHNIQUE: {
    accent: '#5A8E5E',
    soft: '#EDF6EE',
    border: '#C4DEC7',
  },
  ENGAGEMENT_ENHANCEMENT: {
    accent: '#C75B39',
    soft: '#FCEFEA',
    border: '#F0C2B3',
  },
  ASSESSMENT_IMPROVEMENT: {
    accent: '#1F6F8B',
    soft: '#E9F2F5',
    border: '#B8D3DC',
  },
  CONTENT_GAP: {
    accent: '#C0392B',
    soft: '#FCEAE8',
    border: '#F1B5AF',
  },
};

const priorityBadges = {
  1: { label: 'High impact', className: 'ollie-priority-high' },
  2: { label: 'Recommended', className: 'ollie-priority-medium' },
  3: { label: 'Nice to have', className: 'ollie-priority-low' },
};

export default function SuggestionCard({
  suggestion,
  isLocked,
  isApplying,
  onApply,
  onDismiss,
  onDiscuss,
  onExpand,
  onUpgrade,
}) {
  const [expanded, setExpanded] = useState(false);
  const Icon = categoryIcons[suggestion.category] || Sparkles;
  const theme = categoryThemes[suggestion.category] || categoryThemes.ENGAGEMENT_ENHANCEMENT;
  const priorityBadge = priorityBadges[suggestion.priority] || priorityBadges[2];

  const toggleExpanded = () => {
    if (isLocked) return;
    setExpanded((prev) => {
      const next = !prev;
      if (!prev && onExpand) {
        onExpand(suggestion);
      }
      return next;
    });
  };

  return (
    <div
      className={`ollie-suggestion-card ${isLocked ? 'ollie-suggestion-card--locked' : ''}`}
      style={{
        '--accent': theme.accent,
        '--accentSoft': theme.soft,
        '--accentBorder': theme.border,
      }}
    >
      <div className="ollie-suggestion-header">
        <div className="ollie-suggestion-icon">
          <Icon size={18} />
        </div>
        <div className="ollie-suggestion-title-group">
          <div className="ollie-suggestion-meta">
            <span className="ollie-suggestion-category">{categoryLabels[suggestion.category] || suggestion.category}</span>
            <span className={`ollie-suggestion-priority ${priorityBadge.className}`}>
              {priorityBadge.label}
            </span>
          </div>
          <h4 className="ollie-suggestion-title">{suggestion.title}</h4>
        </div>
        <button
          type="button"
          className="ollie-suggestion-expand"
          onClick={toggleExpanded}
          aria-label={expanded ? 'Collapse details' : 'Expand details'}
          disabled={isLocked || isApplying}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      <p className="ollie-suggestion-summary">{suggestion.summary}</p>

      <AnimatePresence initial={false}>
        {expanded && !isLocked && (
          <motion.div
            key="details"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="ollie-suggestion-details"
          >
            <p>{suggestion.details}</p>
            {suggestion.actionPrompt && (
              <div className="ollie-suggestion-prompt">{suggestion.actionPrompt}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {isLocked ? (
        <div className="ollie-suggestion-locked">
          <div className="ollie-suggestion-locked-message">
            <Lock size={16} />
            <span>Professional tip · Unlock full details</span>
          </div>
          <button type="button" className="ollie-action-primary" onClick={onUpgrade}>
            Upgrade to Professional
          </button>
        </div>
      ) : (
        <div className="ollie-suggestion-actions">
          <button
            type="button"
            className="ollie-action-primary"
            onClick={() => onApply?.(suggestion)}
            disabled={isApplying}
          >
            {isApplying ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {isApplying ? 'Applying...' : (suggestion.actionPrompt || 'Apply')}
          </button>
          <button
            type="button"
            className="ollie-action-secondary"
            onClick={() => onDiscuss?.(suggestion)}
            disabled={isApplying}
          >
            <MessageCircle size={16} />
            Discuss with Ollie
          </button>
          <button
            type="button"
            className="ollie-action-tertiary"
            onClick={() => onDismiss?.(suggestion)}
            disabled={isApplying}
          >
            <X size={16} />
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
