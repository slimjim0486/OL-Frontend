import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

/**
 * Voice Context
 * Provides voice configuration and availability status to the app
 * Voice features are enabled by default when the backend service is available
 */
const VoiceContext = createContext({
  canUseVoice: false,
  isServiceAvailable: false,
  isLoading: true,
  voiceConfig: null,
  refreshConfig: () => Promise.resolve(),
});

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

export const VoiceProvider = ({ children }) => {
  const { currentProfile, user } = useAuth();

  const [isServiceAvailable, setIsServiceAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [voiceConfig, setVoiceConfig] = useState(null);

  // Determine age group from current child or user
  const ageGroup = currentProfile?.ageGroup || user?.ageGroup || 'OLDER';

  // Fetch voice configuration (public endpoint)
  const fetchVoiceConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/voice/config');

      if (response.success) {
        setVoiceConfig({
          ...response.data,
          ageGroup,
        });
        setIsServiceAvailable(response.data?.enabled ?? false);
      } else {
        setIsServiceAvailable(false);
      }
    } catch (error) {
      console.error('Failed to fetch voice config:', error);
      setIsServiceAvailable(false);
    } finally {
      setIsLoading(false);
    }
  }, [ageGroup]);

  // Refresh config
  const refreshConfig = useCallback(async () => {
    await fetchVoiceConfig();
  }, [fetchVoiceConfig]);

  // Fetch config on mount
  useEffect(() => {
    fetchVoiceConfig();
  }, [fetchVoiceConfig]);

  // Voice is available if the backend service is enabled
  const canUseVoice = isServiceAvailable;

  const value = {
    canUseVoice,
    isServiceAvailable,
    isLoading,
    voiceConfig: voiceConfig ? { ...voiceConfig, ageGroup } : null,
    refreshConfig,
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
};

export default VoiceContext;
