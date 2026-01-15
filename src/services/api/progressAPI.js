/**
 * Progress API Service
 * Handles curriculum progress tracking and analytics
 */

import { makeAuthenticatedRequest as makeRequest } from './apiUtils.js';

export const progressAPI = {
  /**
   * Get curriculum coverage for a child
   * @param {string} childId - Child ID
   * @returns {Promise<Object>} Coverage stats (totalStandards, mastered, proficient, etc.)
   */
  getCurriculumCoverage: async (childId) => {
    return makeRequest(`/progress/child/${childId}/curriculum`, {
      method: 'GET',
    });
  },

  /**
   * Get progress breakdown by subject and strand
   * @param {string} childId - Child ID
   * @returns {Promise<Object>} Array of { subject, strand, totalStandards, mastered, coveragePercent }
   */
  getProgressBySubject: async (childId) => {
    return makeRequest(`/progress/child/${childId}/by-subject`, {
      method: 'GET',
    });
  },

  /**
   * Get gap analysis - standards that need more work
   * @param {string} childId - Child ID
   * @param {number} [limit=10] - Maximum number of gaps to return
   * @returns {Promise<Object>} Array of standards with low mastery scores
   */
  getGapAnalysis: async (childId, limit = 10) => {
    return makeRequest(`/progress/child/${childId}/gaps?limit=${limit}`, {
      method: 'GET',
    });
  },

  /**
   * Get curriculum standards aligned to a lesson
   * @param {string} lessonId - Lesson ID
   * @returns {Promise<Object>} Array of aligned standards
   */
  getLessonStandards: async (lessonId) => {
    return makeRequest(`/progress/lesson/${lessonId}/standards`, {
      method: 'GET',
    });
  },

  /**
   * Get curriculum standards aligned to a flashcard deck
   * @param {string} deckId - Flashcard deck ID
   * @returns {Promise<Object>} Array of aligned standards
   */
  getFlashcardDeckStandards: async (deckId) => {
    return makeRequest(`/progress/flashcard-deck/${deckId}/standards`, {
      method: 'GET',
    });
  },

  /**
   * Get curriculum standards aligned to a quiz
   * @param {string} quizId - Quiz ID
   * @returns {Promise<Object>} Array of aligned standards
   */
  getQuizStandards: async (quizId) => {
    return makeRequest(`/progress/quiz/${quizId}/standards`, {
      method: 'GET',
    });
  },
};

export default progressAPI;
