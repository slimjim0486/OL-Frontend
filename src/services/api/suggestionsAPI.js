import { teacherAPI } from './teacherAPI';

export const suggestionsAPI = {
  /**
   * Get suggestions for a content item
   */
  async getSuggestions(contentId) {
    return teacherAPI.get(`/content/${contentId}/suggestions`);
  },

  /**
   * Trigger analysis for a content item
   */
  async triggerAnalysis(contentId) {
    return teacherAPI.post(`/content/${contentId}/suggestions/analyze`);
  },

  /**
   * Record interaction with a suggestion
   */
  async recordInteraction(suggestionId, interaction, metadata = {}) {
    return teacherAPI.post(`/suggestions/${suggestionId}/interaction`, { interaction, metadata });
  },

  /**
   * Apply a suggestion and update lesson content
   */
  async applySuggestion(suggestionId) {
    return teacherAPI.post(`/suggestions/${suggestionId}/apply`);
  },

  /**
   * Get suggestion stats for teacher
   */
  async getStats() {
    return teacherAPI.get('/suggestions/stats');
  },
};

export default suggestionsAPI;
