import { useState, useEffect, useCallback, useRef } from 'react';
import { suggestionsAPI } from '../services/api/suggestionsAPI';

export function useLessonSuggestions(contentId, options = {}) {
  const { autoFetch = true, pollInterval = 5000 } = options;

  const [status, setStatus] = useState('idle');
  const [suggestions, setSuggestions] = useState([]);
  const [analysisId, setAnalysisId] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const seenRef = useRef(new Set());

  useEffect(() => {
    setStatus('idle');
    setSuggestions([]);
    setAnalysisId(null);
    setError(null);
    seenRef.current = new Set();
  }, [contentId]);

  const fetchSuggestions = useCallback(async () => {
    if (!contentId) return;

    setIsLoading(true);
    try {
      const response = await suggestionsAPI.getSuggestions(contentId);
      const payload = response.data || response;
      const data = payload.data || payload;

      setStatus(data.status || 'PENDING');
      setSuggestions(data.suggestions || []);
      setAnalysisId(data.analysisId || null);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch suggestions');
    } finally {
      setIsLoading(false);
    }
  }, [contentId]);

  const triggerAnalysis = useCallback(async () => {
    if (!contentId) return;

    setStatus('PENDING');
    try {
      await suggestionsAPI.triggerAnalysis(contentId);
    } catch (err) {
      setError(err.message || 'Failed to trigger analysis');
    }
  }, [contentId]);

  const recordInteraction = useCallback(async (suggestionId, interaction, metadata) => {
    if (!suggestionId) return;
    try {
      await suggestionsAPI.recordInteraction(suggestionId, interaction, metadata);
    } catch (err) {
      console.warn('Failed to record interaction:', err);
    }
  }, []);

  const applySuggestion = useCallback(async (suggestionId) => {
    if (!suggestionId) return null;
    const response = await suggestionsAPI.applySuggestion(suggestionId);
    const payload = response.data || response;
    return payload.data || payload;
  }, []);

  const dismissSuggestion = useCallback((suggestionId) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== suggestionId));
    recordInteraction(suggestionId, 'DISMISSED');
  }, [recordInteraction]);

  // Auto-fetch on mount or when content changes
  useEffect(() => {
    if (autoFetch && contentId) {
      fetchSuggestions();
    }
  }, [autoFetch, contentId, fetchSuggestions]);

  // Poll while analyzing
  useEffect(() => {
    if ((status === 'PENDING' || status === 'ANALYZING') && analysisId) {
      const interval = setInterval(fetchSuggestions, pollInterval);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [status, analysisId, pollInterval, fetchSuggestions]);

  // Record views for newly received suggestions
  useEffect(() => {
    if (status !== 'READY' || suggestions.length === 0) return;

    suggestions.forEach((suggestion) => {
      if (!suggestion?.id || seenRef.current.has(suggestion.id)) return;
      seenRef.current.add(suggestion.id);
      recordInteraction(suggestion.id, 'VIEWED');
    });
  }, [status, suggestions, recordInteraction]);

  return {
    status,
    suggestions,
    analysisId,
    error,
    isLoading,
    fetchSuggestions,
    triggerAnalysis,
    recordInteraction,
    applySuggestion,
    dismissSuggestion,
    isReady: status === 'READY' && suggestions.length > 0,
    isAnalyzing: status === 'ANALYZING' || (status === 'PENDING' && Boolean(analysisId)),
  };
}

export default useLessonSuggestions;
