import { teacherAPI, teacherTokenManager } from './teacherAPI';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Agent chat can take time due to content generation
const AGENT_TIMEOUT = 120000; // 2 minutes

export const agentAPI = {
  // Setup & Identity
  initializeAgent: () => teacherAPI.post('/agent/setup'),
  getAgent: () => teacherAPI.get('/agent'),
  updateIdentity: (data) => teacherAPI.patch('/agent/identity', data),
  completeSetup: () => teacherAPI.post('/agent/setup/complete'),

  // Onboarding
  sendOnboardingMessage: (step, message) =>
    teacherAPI.post('/agent/onboarding/message', { step, message }, { timeout: AGENT_TIMEOUT }),
  getOnboardingStatus: () => teacherAPI.get('/agent/onboarding/status'),
  resetOnboarding: (data = {}) => teacherAPI.post('/agent/onboarding/reset', data),
  quickSetup: (data) => teacherAPI.post('/agent/quick-setup', data),

  // Classrooms
  getClassrooms: () => teacherAPI.get('/agent/classrooms'),
  addClassroom: (data) => teacherAPI.post('/agent/classrooms', data),
  updateClassroom: (id, data) => teacherAPI.patch(`/agent/classrooms/${id}`, data),
  deleteClassroom: (id) => teacherAPI.delete(`/agent/classrooms/${id}`),

  // Curriculum
  getCurriculumStates: () => teacherAPI.get('/agent/curriculum'),
  updateCurriculum: (subject, data) => teacherAPI.patch(`/agent/curriculum/${subject}`, data),

  // Memory
  getMemorySnapshot: () => teacherAPI.get('/agent/memory'),

  // Chat Sessions
  createSession: (data = {}) => teacherAPI.post('/agent/chat/sessions', data),
  getSessions: (params) => teacherAPI.get('/agent/chat/sessions', { params }),
  getSession: (id) => teacherAPI.get(`/agent/chat/sessions/${id}`),
  deleteSession: (id) => teacherAPI.delete(`/agent/chat/sessions/${id}`),
  sendMessage: (sessionId, content) =>
    teacherAPI.post(
      `/agent/chat/sessions/${sessionId}/messages`,
      { content },
      { timeout: AGENT_TIMEOUT }
    ),
  reviewLesson: (sessionId, data) =>
    teacherAPI.post(
      `/agent/chat/sessions/${sessionId}/review-lesson`,
      data,
      { timeout: AGENT_TIMEOUT }
    ),

  // Feedback
  sendFeedback: (data) => teacherAPI.post('/agent/feedback', data),

  // Suggestions
  getSuggestions: () => teacherAPI.get('/agent/suggestions'),

  // Scheduling
  getScheduling: () => teacherAPI.get('/agent/scheduling'),
  updateScheduling: (data) => teacherAPI.patch('/agent/scheduling', data),
  getAutopilotStatus: () => teacherAPI.get('/agent/autopilot/status'),

  // Weekly Prep
  createWeeklyPrep: (data = {}) => teacherAPI.post('/agent/weekly-prep', data),
  getWeeklyPreps: (params) => teacherAPI.get('/agent/weekly-prep', { params }),
  getWeeklyPrep: (id) => teacherAPI.get(`/agent/weekly-prep/${id}`),
  getWeeklyPrepProgress: (id) => teacherAPI.get(`/agent/weekly-prep/${id}/progress`),
  approveMaterial: (prepId, materialId) =>
    teacherAPI.post(`/agent/weekly-prep/${prepId}/materials/${materialId}/approve`),
  updateMaterial: (prepId, materialId, data) =>
    teacherAPI.patch(`/agent/weekly-prep/${prepId}/materials/${materialId}`, data),
  regenerateMaterial: (prepId, materialId, data = {}) =>
    teacherAPI.post(`/agent/weekly-prep/${prepId}/materials/${materialId}/regenerate`, data),
  approveAllMaterials: (prepId) => teacherAPI.post(`/agent/weekly-prep/${prepId}/approve-all`),
  finalizeWeeklyPrep: (prepId) => teacherAPI.post(`/agent/weekly-prep/${prepId}/finalize`),

  // Weekly Prep Audio
  generateWeeklyPrepAudio: (prepId) =>
    teacherAPI.post(`/agent/weekly-prep/${prepId}/generate-audio`, {}, { timeout: AGENT_TIMEOUT }),

  // Communications
  generateParentEmail: (data) => teacherAPI.post('/communications/parent-email', data, { timeout: AGENT_TIMEOUT }),
  generateReportComments: (data) => teacherAPI.post('/communications/report-comments', data, { timeout: AGENT_TIMEOUT }),
  getCommunications: (params) => teacherAPI.get('/communications', { params }),
  getCommunication: (id) => teacherAPI.get(`/communications/${id}`),
  updateCommunication: (id, data) => teacherAPI.patch(`/communications/${id}`, data),
  deleteCommunication: (id) => teacherAPI.delete(`/communications/${id}`),

  // Standards Coverage
  getStandardsOverview: () => teacherAPI.get('/agent/standards/overview'),
  getStandardsCoverage: () => teacherAPI.get('/agent/standards/coverage'),
  getStandardsCoverageBySubject: (subject) => teacherAPI.get(`/agent/standards/coverage/${subject}`),
  suggestGapActions: (data) => teacherAPI.post('/agent/standards/suggest-actions', data, { timeout: AGENT_TIMEOUT }),

  // Review Summaries
  getReviews: (params) => teacherAPI.get('/agent/reviews', { params }),
  getReview: (id) => teacherAPI.get(`/agent/reviews/${id}`),
  generateMonthlyReview: (data = {}) => teacherAPI.post('/agent/reviews/generate-monthly', data, { timeout: AGENT_TIMEOUT }),
  generateYearlyReview: (data = {}) => teacherAPI.post('/agent/reviews/generate-yearly', data, { timeout: AGENT_TIMEOUT }),
  updateReview: (id, data) => teacherAPI.patch(`/agent/reviews/${id}`, data),
  deleteReview: (id) => teacherAPI.delete(`/agent/reviews/${id}`),

  // Voice Dictation
  getVoiceConfig: () => teacherAPI.get('/voice/config'),

  /**
   * Create a voice session — returns an ephemeral client secret for WebRTC
   * @returns {Promise<{clientSecret: string, expiresAt: number}>}
   */
  createVoiceSession: async () => {
    const token = teacherTokenManager.getAccessToken();
    const response = await fetch(`${API_BASE_URL}/api/teacher/voice/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const err = new Error(errData?.error || errData?.message || 'Voice session failed');
      err.status = response.status;
      if (typeof errData?.code === 'string') {
        err.code = errData.code;
      }
      throw err;
    }
    const json = await response.json();
    return json.data;
  },

  /**
   * Batch fallback transcription
   * @param {Blob} audioBlob
   * @param {string} mimeType
   * @returns {Promise<{text, confidence, durationMs}>}
   */
  transcribeVoiceBatch: async (audioBlob, mimeType) => {
    const token = teacherTokenManager.getAccessToken();
    const formData = new FormData();
    const ext = mimeType.includes('webm') ? 'webm' : mimeType.includes('mp4') ? 'm4a' : 'wav';
    formData.append('audio', audioBlob, `recording.${ext}`);
    formData.append('language', 'en');

    const response = await fetch(`${API_BASE_URL}/api/teacher/voice/transcribe`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: formData,
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const err = new Error(errData?.error || 'Transcription failed');
      err.status = response.status;
      throw err;
    }
    const json = await response.json();
    return json.data;
  },

  /**
   * Download year-end handover package as PDF for a YEARLY review
   * Returns: { blob, filename }
   */
  downloadYearEndHandoverPDF: async (reviewId) => {
    const token = teacherTokenManager.getAccessToken();
    const response = await fetch(
      `${API_BASE_URL}/api/teacher/agent/reviews/${reviewId}/handover.pdf`,
      {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData?.error || 'Failed to download handover package';
      const error = new Error(message);
      error.status = response.status;
      const apiCode = typeof errorData?.code === 'string' ? errorData.code : undefined;
      if (apiCode) {
        error.code = apiCode;
      } else if (response.status === 402) {
        error.code = 'QUOTA_EXCEEDED';
      }
      throw error;
    }

    const disposition = response.headers.get('Content-Disposition');
    const filenameMatch = disposition?.match(/filename=\"(.+)\"/);
    const filename = filenameMatch ? filenameMatch[1] : 'handover.pdf';

    const blob = await response.blob();
    return { blob, filename };
  },
};

export default agentAPI;
