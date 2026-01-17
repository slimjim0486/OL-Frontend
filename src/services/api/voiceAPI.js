/**
 * Voice API Service
 * Handles voice transcription and consent API calls
 */

import { makeAuthenticatedRequest as makeRequest } from './apiUtils.js';

// Get API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const voiceAPI = {
  /**
   * Get voice configuration (public endpoint)
   * @returns {Promise<Object>} Voice config including enabled status, max duration, languages
   */
  getConfig: async () => {
    const response = await fetch(`${API_BASE_URL}/api/voice/config`);
    if (!response.ok) {
      throw new Error(`Failed to get voice config: ${response.status}`);
    }
    return response.json();
  },

  /**
   * Check voice consent status for current child session
   * @returns {Promise<Object>} Consent status
   */
  getConsentStatus: async () => {
    return makeRequest('/voice/consent-status', {
      method: 'GET',
    });
  },

  /**
   * Transcribe audio to text
   * @param {FormData} formData - Form data with audio file
   * @returns {Promise<Object>} Transcription result with text and confidence
   */
  transcribe: async (formData) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('child_session_token');

    const response = await fetch(`${API_BASE_URL}/api/voice/transcribe`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Transcription failed' }));
      throw new Error(error.message || `Transcription failed: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Transcribe audio and match to quiz answer options
   * @param {FormData} formData - Form data with audio file and quiz options
   * @returns {Promise<Object>} Transcription with matched answer
   */
  transcribeAndMatch: async (formData) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('child_session_token');

    const response = await fetch(`${API_BASE_URL}/api/voice/match-answer`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Transcription failed' }));
      throw new Error(error.message || `Transcription failed: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Transcribe audio for quiz answer
   * @param {FormData} formData - Form data with audio file
   * @returns {Promise<Object>} Transcription result
   */
  transcribeQuizAnswer: async (formData) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('child_session_token');

    const response = await fetch(`${API_BASE_URL}/api/voice/quiz-answer`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Quiz transcription failed' }));
      throw new Error(error.message || `Quiz transcription failed: ${response.status}`);
    }

    return response.json();
  },

  /**
   * Transcribe audio for chat message
   * @param {FormData} formData - Form data with audio file
   * @returns {Promise<Object>} Transcription result
   */
  transcribeChatMessage: async (formData) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('child_session_token');

    const response = await fetch(`${API_BASE_URL}/api/voice/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Chat transcription failed' }));
      throw new Error(error.message || `Chat transcription failed: ${response.status}`);
    }

    return response.json();
  },
};

export default voiceAPI;
