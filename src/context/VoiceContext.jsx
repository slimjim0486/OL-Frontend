import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

/**
 * Voice Context
 * Provides voice consent status and voice configuration to the app
 * Only relevant for child sessions - parents don't need voice input
 */
const VoiceContext = createContext({
  canUseVoice: false,
  hasConsent: false,
  isServiceAvailable: false,
  isLoading: true,
  voiceConfig: null,
  checkConsent: () => Promise.resolve(false),
  refreshConsent: () => Promise.resolve(),
});

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

export const VoiceProvider = ({ children }) => {
  const { isAuthenticated, isChildMode, currentProfile, user } = useAuth();

  const [hasConsent, setHasConsent] = useState(false);
  const [isServiceAvailable, setIsServiceAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [voiceConfig, setVoiceConfig] = useState(null);

  // Determine age group from current child or user
  const ageGroup = currentProfile?.ageGroup || user?.ageGroup || 'OLDER';

  // Fetch voice configuration (public endpoint)
  const fetchVoiceConfig = useCallback(async () => {
    try {
      const response = await api.get('/voice/config');
      console.log('[VoiceContext] /voice/config response:', response);
      if (response.success) {
        setVoiceConfig({
          ...response.data,
          ageGroup,
        });
        setIsServiceAvailable(response.data?.enabled);
      }
    } catch (error) {
      console.error('Failed to fetch voice config:', error);
      setIsServiceAvailable(false);
    }
  }, [ageGroup]);

  // Check consent status for current child session
  const checkConsent = useCallback(async () => {
    console.log('[VoiceContext] checkConsent called, isChildMode:', isChildMode, 'isAuthenticated:', isAuthenticated);
    // Only check consent for child sessions
    if (!isChildMode || !isAuthenticated) {
      console.log('[VoiceContext] Skipping consent check - not in child mode or not authenticated');
      setHasConsent(false);
      setIsLoading(false);
      return false;
    }

    try {
      setIsLoading(true);
      const response = await api.get('/voice/consent-status');
      console.log('[VoiceContext] /voice/consent-status response:', response);

      if (response.success) {
        const { hasConsent: consent, canUseVoice, serviceAvailable } = response.data;
        setHasConsent(consent);
        setIsServiceAvailable(serviceAvailable);
        setIsLoading(false);
        return canUseVoice;
      }

      setHasConsent(false);
      setIsLoading(false);
      return false;
    } catch (error) {
      console.error('Failed to check voice consent:', error);
      setHasConsent(false);
      setIsLoading(false);
      return false;
    }
  }, [isChildMode, isAuthenticated]);

  // Refresh consent (can be called after parent grants consent)
  const refreshConsent = useCallback(async () => {
    await checkConsent();
    await fetchVoiceConfig();
  }, [checkConsent, fetchVoiceConfig]);

  // Initial fetch on mount and when session changes
  useEffect(() => {
    fetchVoiceConfig();
  }, [fetchVoiceConfig]);

  useEffect(() => {
    if (isAuthenticated && isChildMode) {
      checkConsent();
    } else {
      setHasConsent(false);
      setIsLoading(false);
    }
  }, [isAuthenticated, isChildMode, checkConsent]);

  // Can use voice = has consent AND service is available AND is child session
  const canUseVoice = hasConsent && isServiceAvailable && isChildMode;

  // Debug logging - remove after fixing
  console.log('[VoiceContext] Debug:', {
    canUseVoice,
    hasConsent,
    isServiceAvailable,
    isChildMode,
    isAuthenticated,
    isLoading,
  });

  const value = {
    canUseVoice,
    hasConsent,
    isServiceAvailable,
    isLoading,
    voiceConfig: voiceConfig ? { ...voiceConfig, ageGroup } : null,
    checkConsent,
    refreshConsent,
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
};

export default VoiceContext;
