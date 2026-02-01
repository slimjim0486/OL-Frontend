import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCcw, Sparkles, AlertTriangle } from 'lucide-react';
import SuggestionCard from './SuggestionCard';
import './SuggestionsPanel.css';

const statusCopy = {
  PENDING: {
    title: 'Ollie is reading your lesson',
    body: 'Pulling 2-3 focused upgrades. This usually takes under a minute.',
  },
  ANALYZING: {
    title: 'Ollie is shaping suggestions',
    body: 'Crafting curriculum-aware improvements tailored to your students.',
  },
  FAILED: {
    title: 'Suggestions are paused',
    body: 'Something went wrong while analyzing. Try again when you are ready.',
  },
  EXPIRED: {
    title: 'Suggestions are out of date',
    body: 'Your lesson has changed. Refresh to get updated guidance.',
  },
};

export default function SuggestionsPanel({
  title = "Ollie's Co-Teacher Notes",
  status,
  suggestions,
  isLoading,
  isAnalyzing,
  error,
  teacherTier,
  applyingSuggestionId,
  onRefresh,
  onApply,
  onDismiss,
  onDiscuss,
  onExpand,
  onUpgrade,
  variant = 'desktop',
}) {
  if (!status) return null;

  const hasSuggestions = suggestions && suggestions.length > 0;
  const showRefresh = !isLoading && !isAnalyzing;
  const needsAnalysis = ['FAILED', 'EXPIRED', 'PENDING'].includes(status) && !hasSuggestions;

  return (
    <section className={`ollie-suggestions-panel ${variant}`}>
      <div className="ollie-suggestions-header">
        <div className="ollie-suggestions-title">
          <div className="ollie-avatar">
            <img src="/assets/images/ollie-avatar.png" alt="Ollie" />
            <span className="ollie-avatar-glow" />
          </div>
          <div>
            <h3>{title}</h3>
          </div>
        </div>
        {showRefresh && (
          <button type="button" className="ollie-refresh" onClick={onRefresh}>
            <RefreshCcw size={14} />
            Refresh
          </button>
        )}
      </div>

      {error && (
        <div className="ollie-suggestions-alert">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {(isLoading || isAnalyzing) && (
        <div className="ollie-suggestions-loading">
          <div className="ollie-loading-icon">
            <Sparkles size={18} />
          </div>
          <div>
            <h4>{statusCopy[status]?.title || 'Ollie is thinking'}</h4>
            <p>{statusCopy[status]?.body || 'Hang tight while suggestions are prepared.'}</p>
          </div>
        </div>
      )}

      {!isLoading && !isAnalyzing && !hasSuggestions && (
        <div className="ollie-suggestions-empty">
          <h4>{statusCopy[status]?.title || 'No suggestions yet'}</h4>
          <p>{statusCopy[status]?.body || 'Generate suggestions to see Ollie\'s recommendations.'}</p>
          {needsAnalysis && (
            <button type="button" className="ollie-action-primary" onClick={onRefresh}>
              Generate suggestions
            </button>
          )}
        </div>
      )}

      {hasSuggestions && (
        <div className="ollie-suggestions-list">
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.id || `${suggestion.title}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              <SuggestionCard
                suggestion={suggestion}
                isLocked={suggestion.requiredTier === 'PROFESSIONAL' && teacherTier !== 'PROFESSIONAL'}
                isApplying={applyingSuggestionId === suggestion.id}
                onApply={onApply}
                onDismiss={onDismiss}
                onDiscuss={onDiscuss}
                onExpand={onExpand}
                onUpgrade={onUpgrade}
              />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
