/**
 * Lesson API Service
 * Handles all lesson-related API calls
 */

import { api } from './apiClient';

/**
 * Get sample lessons for new users
 * Returns pre-computed lessons filtered by child's age group
 * @param {Object} options - Optional parameters
 * @param {string} options.ageGroup - Force specific age group ('YOUNG' or 'OLDER')
 * @returns {Promise<Object>} Sample lessons data
 */
export async function getSampleLessons(options = {}) {
  const params = new URLSearchParams();
  if (options.ageGroup) {
    params.append('ageGroup', options.ageGroup);
  }

  const queryString = params.toString();
  const endpoint = `/lessons/samples${queryString ? `?${queryString}` : ''}`;

  return api.get(endpoint);
}

/**
 * Get full sample lesson content for study mode
 * @param {string} sampleId - The sample lesson ID
 * @returns {Promise<Object>} Full sample lesson data
 */
export async function getSampleLesson(sampleId) {
  return api.get(`/lessons/samples/${sampleId}`);
}

/**
 * Analyze content and create a new lesson
 * @param {Object} data - Content analysis data
 * @param {string} data.content - The text content to analyze
 * @param {string} data.childId - Child ID (optional, defaults to first child)
 * @param {string} data.sourceType - Source type (PDF, IMAGE, TEXT, etc.)
 * @param {string} data.subject - Subject (optional)
 * @param {string} data.title - Lesson title (optional)
 * @returns {Promise<Object>} Created lesson with analysis
 */
export async function analyzeContent(data) {
  return api.post('/lessons/analyze', data);
}

/**
 * Get all lessons for a specific child
 * @param {string} childId - Child ID
 * @param {Object} options - Query options
 * @param {string} options.subject - Filter by subject
 * @param {string} options.status - Filter by processing status
 * @param {number} options.limit - Max results
 * @param {number} options.offset - Pagination offset
 * @returns {Promise<Object>} Lessons list
 */
export async function getLessonsForChild(childId, options = {}) {
  const params = new URLSearchParams();
  if (options.subject) params.append('subject', options.subject);
  if (options.status) params.append('status', options.status);
  if (options.limit) params.append('limit', options.limit.toString());
  if (options.offset) params.append('offset', options.offset.toString());

  const queryString = params.toString();
  const endpoint = `/lessons/child/${childId}${queryString ? `?${queryString}` : ''}`;

  return api.get(endpoint);
}

/**
 * Get a single lesson by ID
 * @param {string} lessonId - Lesson ID
 * @returns {Promise<Object>} Lesson data
 */
export async function getLesson(lessonId) {
  return api.get(`/lessons/${lessonId}`);
}

/**
 * Delete a lesson
 * @param {string} lessonId - Lesson ID
 * @returns {Promise<Object>} Success response
 */
export async function deleteLesson(lessonId) {
  return api.delete(`/lessons/${lessonId}`);
}

/**
 * Mark a lesson as complete
 * @param {string} lessonId - Lesson ID
 * @returns {Promise<Object>} Updated lesson data
 */
export async function completeLesson(lessonId) {
  return api.post(`/lessons/${lessonId}/complete`);
}

/**
 * Update lesson progress
 * @param {string} lessonId - Lesson ID
 * @param {Object} progress - Progress data
 * @param {number} progress.percentComplete - Completion percentage
 * @param {number} progress.timeSpentSeconds - Time spent in seconds
 * @returns {Promise<Object>} Updated lesson data
 */
export async function updateProgress(lessonId, progress) {
  return api.patch(`/lessons/${lessonId}/progress`, progress);
}

export const lessonAPI = {
  getSampleLessons,
  getSampleLesson,
  analyzeContent,
  getLessonsForChild,
  getLesson,
  deleteLesson,
  completeLesson,
  updateProgress,
};

export default lessonAPI;
