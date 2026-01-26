import { teacherAPI } from './teacherAPI';

// Image generation can take 30-60+ seconds
const IMAGE_GENERATION_TIMEOUT = 120000; // 2 minutes

export const brainstormAPI = {
  // Sessions
  createSession: (data) => teacherAPI.post('/brainstorm', data),
  getSessions: (params) => teacherAPI.get('/brainstorm', { params }),
  getSession: (id) => teacherAPI.get(`/brainstorm/${id}`),
  deleteSession: (id) => teacherAPI.delete(`/brainstorm/${id}`),

  // Messaging - uses longer timeout because responses may include generated images
  sendMessage: (id, content) => teacherAPI.post(
    `/brainstorm/${id}/message`,
    { content },
    { timeout: IMAGE_GENERATION_TIMEOUT }
  ),

  // Session management
  updateTitle: (id, title) => teacherAPI.patch(`/brainstorm/${id}/title`, { title }),
  exportSession: (id, format) => teacherAPI.post(`/brainstorm/${id}/export`, { format }),

  // Standards search
  searchStandards: (params) => teacherAPI.get('/brainstorm/standards/search', { params }),

  // Teacher preferences
  getPreferences: () => teacherAPI.get('/brainstorm/preferences'),
  updatePreferences: (data) => teacherAPI.patch('/brainstorm/preferences', data),
};

export default brainstormAPI;
