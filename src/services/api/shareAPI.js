/**
 * Share API Service
 *
 * Handles all sharing and referral-related API calls:
 * - Creating shareable content (badges, streaks, quizzes, progress)
 * - Fetching referral codes and stats
 * - Tracking share events
 */

import { api, publicRequest } from './apiClient.js';

export const shareAPI = {
  // ============================================
  // SHAREABLE CONTENT
  // ============================================

  /**
   * Create a shareable badge unlock
   * @param {string} childId - Child ID
   * @param {string} earnedBadgeId - Earned badge ID
   * @returns {Promise<Object>} Share data with URL
   */
  createBadgeShare: async (childId, earnedBadgeId) => {
    const response = await api.post('/share/badge', { childId, earnedBadgeId });
    return response.data;
  },

  /**
   * Create a shareable streak milestone
   * @param {string} childId - Child ID
   * @param {number} milestone - Streak milestone (7, 30, or 100)
   * @returns {Promise<Object>} Share data with URL
   */
  createStreakShare: async (childId, milestone) => {
    const response = await api.post('/share/streak', { childId, milestone });
    return response.data;
  },

  /**
   * Create a shareable quiz result
   * @param {string} quizAttemptId - Quiz attempt ID
   * @returns {Promise<Object>} Share data with URL
   */
  createQuizShare: async (quizAttemptId) => {
    const response = await api.post('/share/quiz', { quizAttemptId });
    return response.data;
  },

  /**
   * Create a shareable progress report
   * @param {string} childId - Child ID
   * @param {'WEEKLY' | 'MONTHLY'} period - Report period
   * @returns {Promise<Object>} Share data with URL
   */
  createProgressShare: async (childId, period) => {
    const response = await api.post('/share/progress', { childId, period });
    return response.data;
  },

  /**
   * Create a shareable level up announcement
   * @param {string} childId - Child ID
   * @param {number} newLevel - New level achieved
   * @returns {Promise<Object>} Share data with URL
   */
  createLevelUpShare: async (childId, newLevel) => {
    const response = await api.post('/share/level-up', { childId, newLevel });
    return response.data;
  },

  /**
   * Get shared content by token (public)
   * @param {string} token - Share token
   * @returns {Promise<Object>} Share content data
   */
  getShareByToken: async (token) => {
    const response = await publicRequest(`/share/${token}`, { method: 'GET' });
    return response.data;
  },

  /**
   * Track when a share is sent via a channel
   * @param {string} shareId - Share ID
   * @param {string} channel - Channel used (WHATSAPP, EMAIL, INSTAGRAM, COPY_LINK, OTHER)
   */
  trackShareEvent: async (shareId, channel) => {
    const response = await api.post(`/share/${shareId}/track`, { channel });
    return response;
  },

  /**
   * Delete/deactivate a share
   * @param {string} shareId - Share ID
   */
  deleteShare: async (shareId) => {
    const response = await api.delete(`/share/${shareId}`);
    return response;
  },

  /**
   * Get all shares created by the parent
   * @param {number} limit - Max number of shares to return
   * @returns {Promise<Array>} List of shares
   */
  getMyShares: async (limit = 20) => {
    const response = await api.get(`/share/my/shares?limit=${limit}`);
    return response.data;
  },

  /**
   * Get share statistics
   * @returns {Promise<Object>} Share stats
   */
  getShareStats: async () => {
    const response = await api.get('/share/my/stats');
    return response.data;
  },

  // ============================================
  // REFERRALS
  // ============================================

  /**
   * Get or generate the parent's referral code
   * @returns {Promise<Object>} Referral code info
   */
  getReferralCode: async () => {
    const response = await api.get('/referrals/code');
    return response.data;
  },

  /**
   * Validate a referral code (public)
   * @param {string} code - Referral code to validate
   * @returns {Promise<Object>} Validation result
   */
  validateReferralCode: async (code) => {
    const response = await publicRequest(`/referrals/validate/${code}`, { method: 'GET' });
    return response.data;
  },

  /**
   * Get referral statistics
   * @returns {Promise<Object>} Referral stats
   */
  getReferralStats: async () => {
    const response = await api.get('/referrals/stats');
    return response.data;
  },

  /**
   * Get referral history
   * @param {number} limit - Max number of referrals to return
   * @returns {Promise<Array>} List of referrals
   */
  getReferralHistory: async (limit = 20) => {
    const response = await api.get(`/referrals/history?limit=${limit}`);
    return response.data;
  },

  /**
   * Get available rewards
   * @returns {Promise<Array>} List of available rewards
   */
  getAvailableRewards: async () => {
    const response = await api.get('/referrals/rewards');
    return response.data;
  },

  /**
   * Apply a reward
   * @param {string} rewardId - Reward ID to apply
   */
  applyReward: async (rewardId) => {
    const response = await api.post(`/referrals/rewards/${rewardId}/apply`);
    return response;
  },

  /**
   * Get pre-formatted share links for all channels
   * @returns {Promise<Object>} Share links for WhatsApp, Email, Twitter, etc.
   */
  getShareLinks: async () => {
    const response = await api.get('/referrals/share-links');
    return response.data;
  },
};

export default shareAPI;
