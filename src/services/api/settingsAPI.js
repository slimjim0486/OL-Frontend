/**
 * Settings API Service
 * Handles parent settings, profile, and preferences
 */

import { makeAuthenticatedRequest as makeRequest } from './apiUtils.js';

export const settingsAPI = {
  /**
   * Get all parent settings (profile + preferences)
   * @returns {Promise<Object>} Settings data
   */
  getSettings: async () => {
    return makeRequest('/parent/settings', { method: 'GET' });
  },

  /**
   * Update parent profile
   * @param {Object} profileData - Profile fields to update
   * @param {string} [profileData.firstName] - First name
   * @param {string} [profileData.lastName] - Last name
   * @param {string} [profileData.phone] - Phone number
   * @param {string} [profileData.country] - Country code
   * @param {string} [profileData.timezone] - Timezone
   * @returns {Promise<Object>} Updated profile
   */
  updateProfile: async (profileData) => {
    return makeRequest('/parent/settings/profile', {
      method: 'PATCH',
      body: JSON.stringify(profileData),
    });
  },

  /**
   * Change password
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Result
   */
  changePassword: async (currentPassword, newPassword) => {
    return makeRequest('/parent/settings/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  /**
   * Logout from all devices
   * @returns {Promise<Object>} Result
   */
  logoutAll: async () => {
    return makeRequest('/parent/settings/logout-all', {
      method: 'POST',
    });
  },

  /**
   * Get children with PINs (for PIN management)
   * @returns {Promise<Object>} Children list with PINs
   */
  getChildrenPins: async () => {
    return makeRequest('/parent/settings/children', { method: 'GET' });
  },

  /**
   * Reset a child's PIN
   * @param {string} childId - Child ID
   * @param {string} newPin - New 4-digit PIN
   * @returns {Promise<Object>} Result
   */
  resetChildPin: async (childId, newPin) => {
    return makeRequest(`/parent/settings/children/${childId}/pin`, {
      method: 'PATCH',
      body: JSON.stringify({ newPin }),
    });
  },

  // ============================================
  // SHARING PREFERENCES
  // ============================================

  /**
   * Get sharing preferences (global + per-child settings)
   * @returns {Promise<Object>} Sharing preferences data
   */
  getSharingPreferences: async () => {
    return makeRequest('/parent/settings/sharing', { method: 'GET' });
  },

  /**
   * Update global sharing preferences
   * @param {Object} data - Preferences to update
   * @param {boolean} [data.enableSharing] - Master toggle for sharing
   * @param {Object} [data.childSettings] - Per-child settings
   * @returns {Promise<Object>} Updated preferences
   */
  updateSharingPreferences: async (data) => {
    return makeRequest('/parent/settings/sharing', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update sharing settings for a specific child
   * @param {string} childId - Child ID
   * @param {Object} settings - Settings to update
   * @param {boolean} [settings.showName] - Show child's name in shares
   * @param {boolean} [settings.showAvatar] - Show child's avatar in shares
   * @param {boolean} [settings.enablePrompts] - Show share prompts after achievements
   * @returns {Promise<Object>} Updated child settings
   */
  updateChildSharingSettings: async (childId, settings) => {
    return makeRequest(`/parent/settings/sharing/child/${childId}`, {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },

  // ============================================
  // NOTIFICATION PREFERENCES
  // ============================================

  /**
   * Get notification preferences
   * @returns {Promise<Object>} Notification preferences
   */
  getNotificationPreferences: async () => {
    return makeRequest('/parent/notifications/preferences', { method: 'GET' });
  },

  /**
   * Update notification preferences
   * @param {Object} prefs - Preferences to update
   * @param {boolean} [prefs.pushEnabled] - Enable push notifications
   * @param {boolean} [prefs.emailEnabled] - Enable email notifications
   * @param {boolean} [prefs.achievementAlerts] - Badge and level up alerts
   * @param {boolean} [prefs.streakAlerts] - Streak milestone alerts
   * @param {boolean} [prefs.lessonAlerts] - Lesson completion alerts
   * @param {boolean} [prefs.weeklyDigest] - Weekly progress digest
   * @param {boolean} [prefs.quietHoursEnabled] - Enable quiet hours
   * @param {number} [prefs.quietHoursStart] - Quiet hours start (0-23)
   * @param {number} [prefs.quietHoursEnd] - Quiet hours end (0-23)
   * @returns {Promise<Object>} Updated preferences
   */
  updateNotificationPreferences: async (prefs) => {
    return makeRequest('/parent/notifications/preferences', {
      method: 'PUT',
      body: JSON.stringify(prefs),
    });
  },

  /**
   * Get notification history
   * @param {number} [limit=20] - Number of notifications to fetch
   * @returns {Promise<Object>} Notification history
   */
  getNotificationHistory: async (limit = 20) => {
    return makeRequest(`/parent/notifications/history?limit=${limit}`, { method: 'GET' });
  },

  // ============================================
  // ACCOUNT MANAGEMENT
  // ============================================

  /**
   * Delete parent account and all associated data
   * @param {string} password - Current password for verification
   * @returns {Promise<Object>} Result
   */
  deleteAccount: async (password) => {
    return makeRequest('/auth/delete-account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    });
  },
};

export default settingsAPI;
