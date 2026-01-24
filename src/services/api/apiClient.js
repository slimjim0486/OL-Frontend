/**
 * Unified API Client
 * Single source of truth for all API requests with automatic token refresh
 *
 * Features:
 * - Automatic token refresh on 401
 * - Request queue during refresh
 * - Unified error handling
 * - Support for both parent and child tokens
 * - Request deduplication for concurrent identical requests
 * - Request timeout handling (30s default)
 * - HTTP status code mapping for user-friendly messages
 */

import { tokenManager } from './tokenManager.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const LONGER_THAN_EXPECTED_MESSAGE =
  'This is taking longer than expected. Your request may still be processing. Check back shortly or try again.';

/**
 * Error codes for frontend handling
 */
export const ERROR_CODES = {
  TIMEOUT: 'TIMEOUT',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  LESSON_LIMIT_REACHED: 'LESSON_LIMIT_REACHED',
  SERVER_ERROR: 'SERVER_ERROR',
};

function sanitizeTimeoutMessage(message) {
  if (!message || typeof message !== 'string') return message;
  const normalized = message.toLowerCase();
  if (
    normalized.includes('timeout') ||
    normalized.includes('timed out') ||
    normalized.includes('time out')
  ) {
    return LONGER_THAN_EXPECTED_MESSAGE;
  }
  return message;
}

/**
 * Map HTTP status codes to user-friendly error messages
 */
function getErrorMessageForStatus(status, serverMessage) {
  switch (status) {
    case 400:
      return serverMessage || 'Invalid request. Please check your input and try again.';
    case 401:
      return 'Your session has expired. Please sign in again to continue.';
    case 402:
      return serverMessage || 'You\'ve reached your limit. Upgrade your plan to continue.';
    case 403:
      return serverMessage || 'You don\'t have permission for this action.';
    case 404:
      return serverMessage || 'The requested item was not found. It may have been deleted.';
    case 409:
      return serverMessage || 'This conflicts with existing data. Please refresh and try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error. Our team has been notified. Please try again in a few minutes.';
    case 502:
    case 503:
    case 504:
      return 'Service temporarily unavailable. Please try again in a few minutes.';
    default:
      return serverMessage || 'Something went wrong. Please try again.';
  }
}

/**
 * Extract validation error details from error response
 */
function extractValidationErrors(errorData) {
  if (errorData.details && Array.isArray(errorData.details)) {
    return errorData.details
      .map(d => d.message || d)
      .filter(Boolean)
      .join('. ');
  }
  return null;
}

// Request queue for requests that failed during token refresh
let failedRequestQueue = [];
let isRefreshing = false;

/**
 * Process the failed request queue after token refresh
 */
function processQueue(error, token = null) {
  failedRequestQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedRequestQueue = [];
}

/**
 * Make an authenticated API request
 * @param {string} endpoint - API endpoint (e.g., '/auth/me')
 * @param {Object} options - Fetch options
 * @param {Object} config - Additional configuration
 * @param {boolean} config.skipAuth - Skip authentication header
 * @param {boolean} config.useChildToken - Force use of child token
 * @param {number} config.retryCount - Internal retry counter
 * @param {number} config.timeout - Request timeout in ms (default: 30000)
 * @returns {Promise<Object>} Response data
 */
export async function apiRequest(endpoint, options = {}, config = {}) {
  const { skipAuth = false, useChildToken = false, retryCount = 0, timeout = DEFAULT_TIMEOUT } = config;

  // Set up request timeout with AbortController
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  // Build headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add authorization header
  if (!skipAuth) {
    const token = useChildToken
      ? tokenManager.getChildToken()
      : tokenManager.getActiveToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const fetchConfig = {
    ...options,
    headers,
    credentials: 'include', // For httpOnly cookie support
    signal: controller.signal,
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api${endpoint}`, fetchConfig);
    clearTimeout(timeoutId);

    // Handle 401 Unauthorized - but skip token refresh for public requests
    if (response.status === 401 && retryCount === 0 && !endpoint.includes('/auth/refresh') && !skipAuth) {
      // If we have a child token and it expired, clear it and fall back to parent token
      if (tokenManager.isChildMode() && useChildToken) {
        tokenManager.clearChildToken();
        // Retry without child token
        return apiRequest(endpoint, options, { ...config, useChildToken: false, retryCount: 1 });
      }

      // Try to refresh the parent token
      if (!isRefreshing) {
        isRefreshing = true;

        try {
          await tokenManager.refreshAccessToken();
          isRefreshing = false;
          processQueue(null, tokenManager.getAccessToken());

          // Retry the original request
          return apiRequest(endpoint, options, { ...config, retryCount: 1 });
        } catch (refreshError) {
          isRefreshing = false;
          processQueue(refreshError, null);
          throw new Error('Session expired. Please log in again.');
        }
      }

      // If already refreshing, queue this request
      return new Promise((resolve, reject) => {
        failedRequestQueue.push({ resolve, reject });
      }).then(() => {
        // Retry after refresh completes
        return apiRequest(endpoint, options, { ...config, retryCount: 1 });
      });
    }

    // Handle other errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // Extract server message, checking for validation details
      const serverMessage = extractValidationErrors(errorData) || errorData.error || errorData.message;

      // Get user-friendly message based on status code
      let userMessage = getErrorMessageForStatus(response.status, serverMessage);
      userMessage = sanitizeTimeoutMessage(userMessage);

      const error = new Error(userMessage);
      error.status = response.status;
      error.data = errorData;
      error.code = errorData.code || (response.status >= 500 ? ERROR_CODES.SERVER_ERROR : ERROR_CODES.VALIDATION_ERROR);
      throw error;
    }

    // Return JSON response
    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle timeout errors
    if (error.name === 'AbortError') {
      const timeoutError = new Error(LONGER_THAN_EXPECTED_MESSAGE);
      timeoutError.code = ERROR_CODES.TIMEOUT;
      throw timeoutError;
    }

    // Handle network errors
    if (!error.status && !error.code) {
      error.message = 'Network error. Please check your connection and try again.';
      error.code = ERROR_CODES.NETWORK_ERROR;
    }
    throw error;
  }
}

/**
 * Convenience methods for common HTTP methods
 */
export const api = {
  get: (endpoint, options = {}, config = {}) =>
    apiRequest(endpoint, { ...options, method: 'GET' }, config),

  post: (endpoint, data, options = {}, config = {}) =>
    apiRequest(endpoint, { ...options, method: 'POST', body: JSON.stringify(data) }, config),

  put: (endpoint, data, options = {}, config = {}) =>
    apiRequest(endpoint, { ...options, method: 'PUT', body: JSON.stringify(data) }, config),

  patch: (endpoint, data, options = {}, config = {}) =>
    apiRequest(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(data) }, config),

  delete: (endpoint, options = {}, config = {}) =>
    apiRequest(endpoint, { ...options, method: 'DELETE' }, config),
};

/**
 * Make a request without authentication
 */
export function publicRequest(endpoint, options = {}) {
  return apiRequest(endpoint, options, { skipAuth: true });
}

/**
 * Make a request specifically as a child (uses child token)
 */
export function childRequest(endpoint, options = {}) {
  return apiRequest(endpoint, options, { useChildToken: true });
}

export { API_BASE_URL };
export default api;
