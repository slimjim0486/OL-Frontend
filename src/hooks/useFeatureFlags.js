import { useState, useEffect, useCallback } from 'react';
import { agentAPI } from '../services/api/agentAPI';

const CACHE_KEY = 'orbit_feature_flags';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCachedFlags() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const { flags, timestamp } = JSON.parse(cached);
    if (Date.now() - timestamp > CACHE_TTL) return null;
    return flags;
  } catch {
    return null;
  }
}

function setCachedFlags(flags) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ flags, timestamp: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

export function useFeatureFlags() {
  const [flags, setFlags] = useState(() => getCachedFlags() || {});
  const [isLoading, setIsLoading] = useState(!getCachedFlags());

  useEffect(() => {
    const cached = getCachedFlags();
    if (cached) {
      setFlags(cached);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    agentAPI
      .getFeatures()
      .then((res) => {
        if (!cancelled) {
          const fetchedFlags = res.data?.flags || {};
          setFlags(fetchedFlags);
          setCachedFlags(fetchedFlags);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  const isEnabled = useCallback(
    (flagName) => !!flags[flagName],
    [flags]
  );

  return { isEnabled, flags, isLoading };
}

export default useFeatureFlags;
