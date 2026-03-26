import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * "Try a Sample" button shown on tool pages for new teachers.
 * Pre-fills a compelling example and triggers generation with zero input.
 */
const TrySampleButton = ({ label, onClick, className = '' }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center gap-2
        px-4 py-2.5 rounded-xl
        bg-gradient-to-r from-teacher-gold/10 to-teacher-gold/5
        border border-teacher-gold/25
        text-sm font-semibold text-teacher-ink
        hover:from-teacher-gold/20 hover:to-teacher-gold/10
        hover:border-teacher-gold/40
        transition-all duration-200
        group
        ${className}
      `}
    >
      <Sparkles className="w-4 h-4 text-teacher-gold group-hover:scale-110 transition-transform" />
      {label}
    </button>
  );
};

export default TrySampleButton;
