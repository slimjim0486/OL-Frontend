/**
 * Quiz API Service
 * Handles quiz submission and progress tracking
 */

import { makeAuthenticatedRequest as makeRequest } from './apiUtils.js';

export const quizAPI = {
  /**
   * Submit quiz results for progress tracking
   * @param {Object} params
   * @param {string} params.lessonId - Lesson ID
   * @param {Array} params.answers - Array of { questionIndex, selectedAnswer, isCorrect }
   * @param {number} params.totalQuestions - Total number of questions
   * @param {number} [params.timeSpentSeconds] - Time spent on quiz
   * @returns {Promise<Object>} Submission result with XP info
   */
  submitQuiz: async ({ lessonId, answers, totalQuestions, timeSpentSeconds }) => {
    return makeRequest('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify({
        lessonId,
        answers,
        totalQuestions,
        timeSpentSeconds: timeSpentSeconds || 0,
      }),
    });
  },
};

export default quizAPI;
