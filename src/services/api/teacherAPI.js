/**
 * Teacher API Service
 * Handles teacher-specific API calls
 * Uses unified API client with separate teacher token management
 */

import { tokenManager as parentTokenManager } from './tokenManager.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Teacher-specific token storage (separate from parent/child tokens)
let teacherAccessToken = null;
let teacherRefreshToken = null;

function isLikelyJwt(token) {
  if (typeof token !== 'string') return false;
  const t = token.trim();
  if (!t || t === 'null' || t === 'undefined') return false;
  return t.split('.').length === 3;
}

// Check if localStorage is available
let localStorageAvailable = true;
try {
  const testKey = '__storage_test__';
  localStorage.setItem(testKey, testKey);
  localStorage.removeItem(testKey);
} catch (e) {
  localStorageAvailable = false;
}

function safeGetItem(key) {
  if (!localStorageAvailable) return null;
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeSetItem(key, value) {
  if (!localStorageAvailable) return;
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn(`Failed to write ${key} to localStorage`);
  }
}

function safeRemoveItem(key) {
  if (!localStorageAvailable) return;
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`Failed to remove ${key} from localStorage`);
  }
}

// Session expired callback - set by TeacherAuthContext
let onSessionExpiredCallback = null;

/**
 * Set the callback to be called when session expires
 * This allows the auth context to handle session expiration globally
 */
export function setSessionExpiredCallback(callback) {
  onSessionExpiredCallback = callback;
}

/**
 * Teacher Token Manager
 */
export const teacherTokenManager = {
  initialize() {
    const storedAccessToken = safeGetItem('teacher_auth_token');
    const storedRefreshToken = safeGetItem('teacher_refresh_token');

    if (isLikelyJwt(storedAccessToken)) {
      teacherAccessToken = storedAccessToken.trim();
    } else if (storedAccessToken) {
      safeRemoveItem('teacher_auth_token');
    }

    if (isLikelyJwt(storedRefreshToken)) {
      teacherRefreshToken = storedRefreshToken.trim();
    } else if (storedRefreshToken) {
      safeRemoveItem('teacher_refresh_token');
    }

    return {
      hasAccessToken: !!teacherAccessToken,
    };
  },

  getAccessToken() {
    return teacherAccessToken;
  },

  getRefreshToken() {
    if (isLikelyJwt(teacherRefreshToken)) return teacherRefreshToken;
    const stored = safeGetItem('teacher_refresh_token');
    return isLikelyJwt(stored) ? stored.trim() : null;
  },

  setTokens({ token, refreshToken }) {
    if (isLikelyJwt(token)) {
      teacherAccessToken = token.trim();
      safeSetItem('teacher_auth_token', teacherAccessToken);
    }
    if (isLikelyJwt(refreshToken)) {
      teacherRefreshToken = refreshToken.trim();
      safeSetItem('teacher_refresh_token', teacherRefreshToken);
    }
  },

  clearTokens() {
    teacherAccessToken = null;
    teacherRefreshToken = null;
    safeRemoveItem('teacher_auth_token');
    safeRemoveItem('teacher_refresh_token');
  },

  isAuthenticated() {
    return !!teacherAccessToken;
  },

  async refreshAccessToken() {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${API_BASE_URL}/api/teacher/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      this.clearTokens();
      throw new Error('Token refresh failed');
    }

    const responseData = await response.json();
    const data = responseData.data || responseData;

    this.setTokens({
      token: data.token,
      refreshToken: data.refreshToken,
    });

    return data;
  },
};

/**
 * Default request timeout in milliseconds (30 seconds)
 */
const DEFAULT_TIMEOUT = 30000;
// Allow more time for Gemini Pro fallback on lesson generation.
const GENERATION_TIMEOUT = 120000;
// Document analysis can take longer for larger files.
const ANALYSIS_TIMEOUT = 120000;
const ANALYSIS_POLL_INTERVAL = 4000;
const ANALYSIS_MAX_ATTEMPTS = 150;
const LONGER_THAN_EXPECTED_MESSAGE =
  'This is taking longer than expected. Your request may still be processing. Check back shortly or try again.';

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

async function pollDocumentAnalysis(analysisId) {
  for (let attempt = 0; attempt < ANALYSIS_MAX_ATTEMPTS; attempt++) {
    const statusResponse = await teacherRequest(`/content/analyze-jobs/${analysisId}`, {
      method: 'GET',
    });

    const analysisData = statusResponse?.data;
    if (!analysisData) {
      throw new Error('Failed to check analysis status');
    }

    if (analysisData.status === 'COMPLETED') {
      if (!analysisData.result) {
        throw new Error('Analysis completed without results');
      }
      return {
        success: true,
        data: analysisData.result,
      };
    }

    if (analysisData.status === 'FAILED') {
      throw new Error(analysisData.errorMessage || 'Document analysis failed');
    }

    await new Promise((resolve) => setTimeout(resolve, ANALYSIS_POLL_INTERVAL));
  }

  throw new Error(LONGER_THAN_EXPECTED_MESSAGE);
}

/**
 * Map HTTP status codes to user-friendly error messages with workarounds
 */
function getErrorMessageForStatus(status, serverMessage) {
  switch (status) {
    case 400:
      return serverMessage || 'Invalid request. Please check your input and try again.';
    case 401:
      return 'Your session has expired. Please sign in again to continue.';
    case 402:
      return serverMessage || 'Payment required. Choose a download option to continue.';
    case 403:
      return serverMessage || 'You don\'t have permission for this action. Contact support if you think this is an error.';
    case 404:
      return serverMessage || 'The requested item was not found. It may have been deleted.';
    case 409:
      return serverMessage || 'This conflicts with existing data. Please refresh and try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return serverMessage || 'Server error. Our team has been notified. Please try again in a few minutes.';
    case 502:
    case 503:
    case 504:
      return 'Service temporarily unavailable. Please try again in a few minutes.';
    default:
      return serverMessage || 'Something went wrong. Please try again.';
  }
}

/**
 * Make a teacher-authenticated API request with timeout and better error handling
 */
async function teacherRequest(endpoint, options = {}, retryCount = 0) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = teacherTokenManager.getAccessToken();
  if (isLikelyJwt(token)) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Set up timeout with AbortController
  const controller = new AbortController();
  const timeout = options.timeout || DEFAULT_TIMEOUT;
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const fetchConfig = {
    ...options,
    headers,
    credentials: 'include',
    signal: controller.signal,
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/teacher${endpoint}`, fetchConfig);
    clearTimeout(timeoutId);

    // Handle 401 Unauthorized
    if (response.status === 401 && retryCount === 0 && !endpoint.includes('/auth/refresh')) {
      try {
        await teacherTokenManager.refreshAccessToken();
        return teacherRequest(endpoint, options, 1);
      } catch (refreshError) {
        teacherTokenManager.clearTokens();
        // Trigger global session expired handler for auto-redirect
        if (onSessionExpiredCallback) {
          onSessionExpiredCallback();
        }
        const error = new Error('Your session has expired. Please sign in again to continue.');
        error.code = 'SESSION_EXPIRED';
        error.status = 401;
        throw error;
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      let userMessage = errorData.error || errorData.message;

      // Handle validation errors with details - extract the actual field error messages
      if (errorData.details && Array.isArray(errorData.details) && errorData.details.length > 0) {
        const fieldErrors = errorData.details
          .map((d) => d.message || `${d.field}: invalid`)
          .join('. ');
        userMessage = fieldErrors;
      }

      // Get user-friendly message based on status code if no specific message
      userMessage = getErrorMessageForStatus(response.status, userMessage);
      userMessage = sanitizeTimeoutMessage(userMessage);

      const normalizedMessage = String(userMessage || '').toLowerCase();

      // Handle session expiry indicators
      if (response.status === 401 ||
          normalizedMessage.includes('invalid token') ||
          normalizedMessage.includes('token expired')) {
        teacherTokenManager.clearTokens();
        if (onSessionExpiredCallback) {
          onSessionExpiredCallback();
        }
        userMessage = 'Your session has expired. Please sign in again to continue.';
        const error = new Error(userMessage);
        error.code = 'SESSION_EXPIRED';
        error.status = 401;
        error.data = errorData;
        throw error;
      }

      const error = new Error(userMessage);
      error.status = response.status;
      const apiCode = typeof errorData.code === 'string' ? errorData.code : undefined;
      error.code = apiCode || (response.status === 402 ? 'QUOTA_EXCEEDED' : undefined);
      error.data = errorData;
      throw error;
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle timeout errors
    if (error.name === 'AbortError') {
      const timeoutError = new Error(LONGER_THAN_EXPECTED_MESSAGE);
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }

    // Handle network errors with retry suggestion
    if (!error.status) {
      error.message = 'Unable to connect. Please check your internet connection and try again.';
      error.code = 'NETWORK_ERROR';
    }
    throw error;
  }
}

/**
 * Make a public teacher API request (no auth)
 */
async function teacherPublicRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const fetchConfig = {
    ...options,
    headers,
    credentials: 'include',
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/teacher${endpoint}`, fetchConfig);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.error || errorData.message || `HTTP error! status: ${response.status}`);
      error.status = response.status;
      error.data = errorData;
      throw error;
    }

    return response.json();
  } catch (error) {
    if (!error.status) {
      error.message = error.message || 'Network error. Please check your connection.';
    }
    throw error;
  }
}

export const teacherAPI = {
  /**
   * Sign up a new teacher account
   * Returns tokens immediately - teacher is logged in after signup
   * Email verification is handled separately via link (not blocking signup)
   */
  signUp: async ({ email, password, firstName, lastName, organizationId, inviteToken }) => {
    const response = await teacherPublicRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        firstName,
        lastName,
        ...(organizationId && { organizationId }),
        ...(inviteToken && { inviteToken }),
      }),
    });

    // Signup now returns tokens - store them like login does
    if (response.success) {
      const data = response.data || response;
      if (data.token) {
        teacherTokenManager.setTokens({
          token: data.token,
          refreshToken: data.refreshToken,
        });
      }
    }

    return response;
  },

  /**
   * Sign in an existing teacher account
   */
  signIn: async ({ email, password }) => {
    const response = await teacherPublicRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.success) {
      const data = response.data || response;
      if (data.token) {
        teacherTokenManager.setTokens({
          token: data.token,
          refreshToken: data.refreshToken,
        });
      }
    }

    return response;
  },

  /**
   * Google Sign-In / Sign-Up
   * - New users: Creates account with emailVerified=true, returns isNewUser=true
   * - Existing users: Logs them in, returns isNewUser=false
   * - Email-only users: Links Google account to existing account
   * @param {string} idToken - Google ID token from Google Sign-In
   * @returns {Promise<Object>} { success, data: { token, refreshToken, teacher, quota, isNewUser } }
   */
  googleSignIn: async (idToken) => {
    const response = await teacherPublicRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });

    if (response.success) {
      const data = response.data || response;
      if (data.token) {
        teacherTokenManager.setTokens({
          token: data.token,
          refreshToken: data.refreshToken,
        });
      }
    }

    return response;
  },

  /**
   * Google Sign-In using authorization code (fallback for regions where GIS doesn't load)
   * @param {string} code - Authorization code from Google OAuth redirect
   * @param {string} redirectUri - The redirect URI used in the OAuth flow
   * @returns {Promise<Object>} { success, data: { token, refreshToken, teacher, quota, isNewUser } }
   */
  googleSignInWithCode: async (code, redirectUri) => {
    const response = await teacherPublicRequest('/auth/google/code', {
      method: 'POST',
      body: JSON.stringify({ code, redirectUri }),
    });

    if (response.success) {
      const data = response.data || response;
      if (data.token) {
        teacherTokenManager.setTokens({
          token: data.token,
          refreshToken: data.refreshToken,
        });
      }
    }

    return response;
  },

  /**
   * Sign out the current teacher
   */
  logout: async () => {
    const refreshToken = teacherTokenManager.getRefreshToken();
    try {
      await teacherRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } finally {
      teacherTokenManager.clearTokens();
    }
  },

  /**
   * Verify email with OTP code
   */
  verifyEmail: async (email, code) => {
    const response = await teacherPublicRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });

    // Backend returns token directly on response, not under .data
    if (response.success && response.token) {
      teacherTokenManager.setTokens({
        token: response.token,
        refreshToken: response.refreshToken,
      });
    }

    return response;
  },

  /**
   * Resend verification email (OTP code)
   */
  resendVerificationEmail: async (email) => {
    return teacherPublicRequest('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Verify email via link token (lower friction than OTP)
   * @param {string} token - JWT token from verification link
   */
  verifyEmailLink: async (token) => {
    return teacherPublicRequest('/auth/verify-email-link', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  /**
   * Resend verification link (not OTP)
   */
  resendVerificationLink: async (email) => {
    return teacherPublicRequest('/auth/resend-verification-link', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Request password reset
   */
  requestPasswordReset: async (email) => {
    return teacherPublicRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Verify password reset code
   */
  verifyResetCode: async (email, code) => {
    return teacherPublicRequest('/auth/verify-reset-code', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  },

  /**
   * Reset password after OTP verification
   */
  resetPassword: async (email, newPassword) => {
    return teacherPublicRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, newPassword }),
    });
  },

  /**
   * Get current teacher data
   */
  getCurrentTeacher: async () => {
    return teacherRequest('/auth/me', { method: 'GET' });
  },

  /**
   * Update teacher profile
   */
  updateProfile: async (data) => {
    return teacherRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Change password
   */
  changePassword: async (currentPassword, newPassword) => {
    return teacherRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  /**
   * Delete account
   */
  deleteAccount: async () => {
    return teacherRequest('/auth/delete-account', { method: 'DELETE' });
  },

  // ============================================
  // ONBOARDING / TUTORIAL
  // ============================================

  /**
   * Get tutorial completion status
   */
  getTutorialStatus: async () => {
    return teacherRequest('/auth/tutorial-status', { method: 'GET' });
  },

  /**
   * Mark tutorial as completed
   */
  completeTutorial: async () => {
    return teacherRequest('/auth/tutorial-complete', { method: 'POST' });
  },

  /**
   * Reset tutorial (for replay)
   */
  resetTutorial: async () => {
    return teacherRequest('/auth/tutorial-reset', { method: 'POST' });
  },

  /**
   * Get quota information
   */
  getQuota: async () => {
    return teacherRequest('/quota', { method: 'GET' });
  },

  /**
   * Get usage statistics
   */
  getUsageStats: async (period = 'month') => {
    return teacherRequest(`/quota/usage?period=${period}`, { method: 'GET' });
  },

  /**
   * Check quota for a specific operation
   */
  checkQuota: async (operation, tokens) => {
    const params = new URLSearchParams({ operation });
    if (tokens) params.append('tokens', tokens);
    return teacherRequest(`/quota/check?${params}`, { method: 'GET' });
  },

  /**
   * Get recent activities for the notification dropdown
   * @param {number} limit - Number of activities to fetch (default: 10, max: 20)
   * @returns {Promise<{activities: Array, hasNew: boolean, newestTimestamp: string|null}>}
   */
  getActivities: async (limit = 10) => {
    return teacherRequest(`/activities?limit=${limit}`, { method: 'GET' });
  },

  // ============================================
  // SUBSCRIPTION MANAGEMENT
  // ============================================

  /**
   * Get available subscription plans (public)
   */
  getPlans: async () => {
    return teacherRequest('/subscription/plans', { method: 'GET' });
  },

  /**
   * Get available credit packs (public)
   */
  getCreditPacks: async () => {
    return teacherRequest('/subscription/credit-packs', { method: 'GET' });
  },

  /**
   * Get current subscription status
   */
  getSubscription: async () => {
    return teacherRequest('/subscription', { method: 'GET' });
  },

  // ============================================
  // DOWNLOAD ACCESS
  // ============================================

  /**
   * Check download access for a content item
   */
  getDownloadAccess: async (contentId) => {
    return teacherRequest(`/export/access/${contentId}`, { method: 'GET' });
  },

  /**
   * Check direct-download access for non-library export flows
   */
  getDirectDownloadAccess: async (sourceId = null) => {
    const params = new URLSearchParams();
    if (sourceId) params.append('sourceId', sourceId);
    const suffix = params.toString() ? `?${params.toString()}` : '';
    return teacherRequest(`/export/access${suffix}`, { method: 'GET' });
  },

  /**
   * Consume direct-download allowance for flows that export locally
   */
  consumeDirectDownloadAllowance: async (data = {}) => {
    return teacherRequest('/export/consume', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Deprecated: one-time download purchases removed
   */
  createDownloadPurchase: async (contentId, productType, successUrl, cancelUrl) => {
    return teacherRequest('/checkout/purchase', {
      method: 'POST',
      body: JSON.stringify({
        contentId,
        productType,
        successUrl,
        cancelUrl,
      }),
    });
  },

  /**
   * Deprecated: one-time download purchases removed
   */
  confirmDownloadPurchase: async (sessionId) => {
    return teacherRequest('/checkout/purchase/confirm', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
  },

  /**
   * Create checkout session for teacher subscription upgrade
   * @param {string} promoCode - Optional promo code (e.g., "EARLYBIRD30") to auto-apply discount
   */
  createTeacherCheckout: async (tier, billingCycle, successUrl, cancelUrl, promoCode = null) => {
    const normalizedTier = tier || 'BASIC';
    const isAnnual = billingCycle === 'annual';
    return teacherRequest('/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({
        tier: normalizedTier,
        plan: isAnnual ? 'annual' : 'monthly',
        isAnnual,
        successUrl,
        cancelUrl,
        ...(promoCode && { promoCode }),
      }),
    });
  },

  /**
   * Backward-compatible alias
   */
  createCheckoutSession: async (tier, isAnnual, successUrl, cancelUrl, promoCode = null) => {
    return teacherAPI.createTeacherCheckout(
      tier,
      isAnnual ? 'annual' : 'monthly',
      successUrl,
      cancelUrl,
      promoCode
    );
  },

  /**
   * Create checkout session for Teacher subscription
   */
  createUnlimitedCheckout: async (plan, successUrl, cancelUrl) => {
    return teacherAPI.createTeacherCheckout('BASIC', plan === 'annual' ? 'annual' : 'monthly', successUrl, cancelUrl);
  },

  /**
   * Create checkout session for Teacher Pro subscription
   */
  createTeacherProCheckout: async (plan, successUrl, cancelUrl) => {
    return teacherAPI.createTeacherCheckout(
      'PROFESSIONAL',
      plan === 'annual' ? 'annual' : 'monthly',
      successUrl,
      cancelUrl
    );
  },

  /**
   * Create checkout session for credit pack purchase
   */
  createCreditPackCheckout: async (packId, successUrl, cancelUrl) => {
    return teacherRequest('/subscription/credit-pack/checkout', {
      method: 'POST',
      body: JSON.stringify({ packId, successUrl, cancelUrl }),
    });
  },

  /**
   * Create customer portal session for managing billing
   */
  createPortalSession: async (returnUrl) => {
    return teacherRequest('/subscription/portal', {
      method: 'POST',
      body: JSON.stringify({ returnUrl }),
    });
  },

  /**
   * Cancel subscription at period end
   */
  cancelSubscription: async () => {
    return teacherRequest('/subscription/cancel', { method: 'POST' });
  },

  /**
   * Resume cancelled subscription
   */
  resumeSubscription: async () => {
    return teacherRequest('/subscription/resume', { method: 'POST' });
  },

  /**
   * Check Stripe configuration status
   */
  getConfigStatus: async () => {
    return teacherRequest('/subscription/config-status', { method: 'GET' });
  },

  /**
   * Validate a promo code and get its discount details (public endpoint)
   * @param {string} code - Promo code to validate (e.g., "EARLYBIRD30")
   * @returns {Promise<Object>} { code, percentOff, amountOff, duration, durationInMonths, name, valid }
   */
  validatePromoCode: async (code) => {
    return teacherPublicRequest(`/subscription/validate-promo?code=${encodeURIComponent(code)}`, {
      method: 'GET',
    });
  },

  // ============================================
  // CONTENT MANAGEMENT
  // ============================================

  /**
   * List all content with optional filters
   */
  listContent: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/content?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get content statistics
   */
  getContentStats: async () => {
    return teacherRequest('/content/stats', { method: 'GET' });
  },

  /**
   * Get recent content
   */
  getRecentContent: async (limit = 5) => {
    return teacherRequest(`/content/recent?limit=${limit}`, { method: 'GET' });
  },

  /**
   * Get total count of all content types
   * Used to determine if sample content should be auto-hidden
   */
  getTotalContentCount: async () => {
    return teacherRequest('/content/total-count', { method: 'GET' });
  },

  /**
   * Create new content
   */
  createContent: async (data) => {
    return teacherRequest('/content', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get content by ID
   */
  getContent: async (contentId) => {
    return teacherRequest(`/content/${contentId}`, { method: 'GET' });
  },

  /**
   * Find a lesson already generated from a weekly prep material.
   */
  getLessonFromWeeklyMaterial: async (materialId) => {
    return teacherRequest(`/content/from-weekly-material/${materialId}`, { method: 'GET' });
  },

  /**
   * Update content
   */
  updateContent: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete content
   */
  deleteContent: async (contentId) => {
    return teacherRequest(`/content/${contentId}`, { method: 'DELETE' });
  },

  /**
   * Duplicate content
   */
  duplicateContent: async (contentId) => {
    return teacherRequest(`/content/${contentId}/duplicate`, { method: 'POST' });
  },

  /**
   * Update content status
   */
  updateContentStatus: async (contentId, status) => {
    return teacherRequest(`/content/${contentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  /**
   * Approve lesson content that originated from a weekly prep material.
   * This syncs approval back to weekly prep and publishes the lesson content.
   */
  approveWeeklyPrepLesson: async (contentId) => {
    return teacherRequest(`/content/${contentId}/approve-weekly-prep`, {
      method: 'POST',
    });
  },

  // ============================================
  // CONTENT SHARING HUB
  // ============================================

  /**
   * Discover shared content with filters, sorting, and pagination
   * params: { page, limit, contentType, subject, gradeLevel, category, search, sortBy }
   */
  discoverSharedContent: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const query = queryParams.toString();
    return teacherRequest(`/sharing/discover${query ? `?${query}` : ''}`, {
      method: 'GET',
    });
  },

  /**
   * Get featured shared content
   */
  getFeaturedSharedContent: async () => {
    return teacherRequest('/sharing/featured', { method: 'GET' });
  },

  /**
   * Get popular shared content for a period ("week" | "month")
   */
  getPopularSharedContent: async (period = 'week') => {
    return teacherRequest(`/sharing/popular?period=${encodeURIComponent(period)}`, {
      method: 'GET',
    });
  },

  /**
   * Get a single shared content item by ID (public view)
   */
  getSharedContent: async (contentId) => {
    return teacherRequest(`/sharing/shared/${contentId}`, { method: 'GET' });
  },

  /**
   * Get related shared content
   */
  getRelatedSharedContent: async (contentId) => {
    return teacherRequest(`/sharing/shared/${contentId}/related`, { method: 'GET' });
  },

  /**
   * Get a teacher's public profile and shared content
   */
  getTeacherSharedProfile: async (teacherId) => {
    return teacherRequest(`/sharing/teacher/${teacherId}`, { method: 'GET' });
  },

  /**
   * Share a content item publicly with a category
   */
  shareContent: async (contentId, category) => {
    return teacherRequest(`/sharing/${contentId}/share`, {
      method: 'POST',
      body: JSON.stringify({ category }),
    });
  },

  /**
   * Unshare a content item (make private)
   */
  unshareContent: async (contentId) => {
    return teacherRequest(`/sharing/${contentId}/unshare`, {
      method: 'POST',
    });
  },

  /**
   * Remix a shared content item (creates a draft copy with attribution)
   */
  remixSharedContent: async (contentId) => {
    return teacherRequest(`/sharing/${contentId}/remix`, {
      method: 'POST',
    });
  },

  /**
   * Like a shared content item
   */
  likeSharedContent: async (contentId) => {
    return teacherRequest(`/sharing/${contentId}/like`, {
      method: 'POST',
    });
  },

  /**
   * Unlike a shared content item
   */
  unlikeSharedContent: async (contentId) => {
    return teacherRequest(`/sharing/${contentId}/like`, {
      method: 'DELETE',
    });
  },

  /**
   * Get my shared content
   */
  getMySharedContent: async () => {
    return teacherRequest('/sharing/my-shared', { method: 'GET' });
  },

  /**
   * Get content I have remixed
   */
  getMyRemixedContent: async () => {
    return teacherRequest('/sharing/my-remixes', { method: 'GET' });
  },

  /**
   * Get content I have liked (paginated)
   */
  getMyLikedContent: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const query = queryParams.toString();
    return teacherRequest(`/sharing/my-likes${query ? `?${query}` : ''}`, {
      method: 'GET',
    });
  },

  /**
   * Get my sharing statistics
   */
  getMySharingStats: async () => {
    return teacherRequest('/sharing/my-stats', { method: 'GET' });
  },

  // ============================================
  // AI GENERATION
  // ============================================

  /**
   * Generate a lesson from a topic
   */
  generateLesson: async (data) => {
    return teacherRequest('/content/generate/lesson', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Get suggested standards for a subject + grade
   */
  getSuggestedStandards: async (subject, gradeLevel) => {
    return teacherRequest(
      `/content/standards/suggestions?subject=${encodeURIComponent(subject)}&gradeLevel=${encodeURIComponent(gradeLevel)}`,
      { method: 'GET' }
    );
  },

  /**
   * Regenerate a single section of a lesson
   */
  regenerateSection: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/regenerate-section`, {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Add a new section to a lesson (blank or AI-generated)
   */
  addSection: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/add-section`, {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Adjust a quiz question's difficulty
   */
  adjustQuestionDifficulty: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/adjust-question`, {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Add more quiz questions to an existing quiz
   */
  addQuizQuestions: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/add-quiz-questions`, {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate a quiz directly from topic or source text
   */
  generateQuizPreview: async (data) => {
    return teacherRequest('/content/generate/quiz', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Generate a quiz from content
   */
  generateQuiz: async (contentId, data, save = false) => {
    return teacherRequest(`/content/${contentId}/generate/quiz?save=${save}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Generate flashcards from content
   */
  generateFlashcards: async (contentId, data, save = false) => {
    return teacherRequest(`/content/${contentId}/generate/flashcards?save=${save}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Generate study guide from content
   */
  generateStudyGuide: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/generate/study-guide`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // ============================================
  // GAMES
  // ============================================

  /**
   * Generate or fetch the daily Connections puzzle
   * @param {Object} data - { topic?, gradeLevel?, subject?, difficulty?, force? }
   */
  generateConnectionsPuzzle: async (data = {}) => {
    return teacherRequest('/games/connections', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate or fetch daily icebreaker prompts
   * @param {Object} data - { category?, tone?, force? }
   */
  generateIcebreakerPrompts: async (data = {}) => {
    return teacherRequest('/games/icebreaker', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate vocabulary entries for the matching game
   * @param {Object} data - { topic, gradeLevel?, subject?, count? }
   */
  generateVocabularyList: async (data) => {
    return teacherRequest('/games/vocabulary', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate or fetch daily teaching trivia
   * @param {Object} data - { topic?, theme?, difficulty?, force? }
   */
  generateTrivia: async (data = {}) => {
    return teacherRequest('/games/trivia', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate or fetch daily crossword puzzle
   * @param {Object} data - { topic?, difficulty?, force? }
   */
  generateCrossword: async (data = {}) => {
    return teacherRequest('/games/crossword', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Analyze content
   */
  analyzeContent: async (content, options = {}) => {
    return teacherRequest('/content/analyze', {
      method: 'POST',
      body: JSON.stringify({ content, ...options }),
    });
  },

  /**
   * Analyze a PDF file and extract educational content
   * Uses Gemini's native PDF processing capabilities
   * @param {File} file - The PDF file to analyze
   * @returns {Promise<Object>} Analysis result with extracted text, title, subject, etc.
   */
  analyzePDF: async (file) => {
    // Validate file type
    if (file.type !== 'application/pdf') {
      throw new Error('Only PDF files are supported');
    }

    // Validate file size (50MB max)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('PDF files must be under 50MB');
    }

    // Convert file to base64
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove the data URL prefix (data:application/pdf;base64,)
        const result = reader.result;
        const base64Data = result.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const queueResponse = await teacherRequest('/content/analyze-pdf-async', {
      method: 'POST',
      body: JSON.stringify({
        pdfBase64: base64,
        filename: file.name,
      }),
      timeout: ANALYSIS_TIMEOUT,
    });

    if (!queueResponse?.success) {
      throw new Error(queueResponse?.error || 'Failed to queue PDF analysis');
    }

    const analysisId = queueResponse?.data?.analysisId;
    if (!analysisId) {
      throw new Error('Failed to start PDF analysis');
    }

    return pollDocumentAnalysis(analysisId);
  },

  /**
   * Analyze a PowerPoint file and extract educational content
   * Uses Gemini's native document processing capabilities
   * @param {File} file - The PPT/PPTX file to analyze
   * @returns {Promise<Object>} Analysis result with extracted text, title, subject, slideCount, etc.
   */
  analyzePPT: async (file) => {
    // Validate file type
    const allowedTypes = [
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only PowerPoint files (.ppt, .pptx) are supported');
    }

    // Validate file size (50MB max)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('PowerPoint files must be under 50MB');
    }

    // Convert file to base64
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64Data = result.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const queueResponse = await teacherRequest('/content/analyze-ppt-async', {
      method: 'POST',
      body: JSON.stringify({
        pptBase64: base64,
        filename: file.name,
        mimeType: file.type,
      }),
      timeout: ANALYSIS_TIMEOUT,
    });

    if (!queueResponse?.success) {
      throw new Error(queueResponse?.error || 'Failed to queue PowerPoint analysis');
    }

    const analysisId = queueResponse?.data?.analysisId;
    if (!analysisId) {
      throw new Error('Failed to start PowerPoint analysis');
    }

    return pollDocumentAnalysis(analysisId);
  },

  /**
   * Analyze a document file (PDF or PowerPoint) and extract educational content
   * Automatically routes to the correct analysis endpoint based on file type
   * @param {File} file - The file to analyze (PDF, PPT, or PPTX)
   * @returns {Promise<Object>} Analysis result with extracted text, title, subject, etc.
   */
  analyzeDocument: async (file) => {
    if (file.type === 'application/pdf') {
      return teacherAPI.analyzePDF(file);
    } else if (
      file.type === 'application/vnd.ms-powerpoint' ||
      file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ) {
      return teacherAPI.analyzePPT(file);
    } else {
      throw new Error('Unsupported file type. Please upload a PDF or PowerPoint file.');
    }
  },

  /**
   * Generate an infographic from content
   * @param {string} contentId - The content ID
   * @param {Object} data - { topic, keyPoints, style?, gradeLevel?, subject? }
   */
  generateInfographic: async (contentId, data) => {
    return teacherRequest(`/content/${contentId}/generate/infographic`, {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT, // Image generation can take 30-60 seconds
    });
  },

  /**
   * Generate a full lesson with quiz, flashcards, and optional infographic
   * Uses Server-Sent Events (SSE) for real-time progress updates
   * Automatically falls back to sync endpoint if SSE connection fails
   * @param {Object} data - Lesson generation options
   * @param {Function} onProgress - Callback for progress updates
   * @returns {Promise<Object>} The generated lesson with all components
   */
  generateFullLesson: async (data, onProgress) => {
    // Helper to attempt SSE streaming generation
    const trySSEGeneration = async () => {
      // Helper function to make the SSE request
      const makeRequest = async (token) => {
        const headers = {
          'Content-Type': 'application/json',
          ...(isLikelyJwt(token) ? { Authorization: `Bearer ${token}` } : {}),
        };
        const response = await fetch(`${API_BASE_URL}/api/teacher/content/generate/full-lesson`, {
          method: 'POST',
          headers: {
            ...headers,
          },
          credentials: 'include',
          body: JSON.stringify(data),
        });
        return response;
      };

      let token = teacherTokenManager.getAccessToken();
      let response = await makeRequest(token);

      // Handle 401 - try to refresh token and retry once
      if (response.status === 401) {
        try {
          await teacherTokenManager.refreshAccessToken();
          token = teacherTokenManager.getAccessToken();
          response = await makeRequest(token);
        } catch (refreshError) {
          // Refresh failed - clear tokens and throw user-friendly error
          teacherTokenManager.clearTokens();
          const error = new Error('Your session has expired. Please sign in again to continue.');
          error.code = 'SESSION_EXPIRED';
          throw error;
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // Map technical errors to user-friendly messages
        let userMessage = errorData.error || 'Failed to generate lesson';

        // Handle validation errors with details - extract the actual field error messages
        if (errorData.details && Array.isArray(errorData.details) && errorData.details.length > 0) {
          const fieldErrors = errorData.details
            .map((d) => d.message || `${d.field}: invalid`)
            .join('. ');
          userMessage = fieldErrors;
        }

        if (userMessage.toLowerCase().includes('invalid token') || userMessage.toLowerCase().includes('unauthorized')) {
          teacherTokenManager.clearTokens();
          userMessage = 'Your session has expired. Please sign in again to continue.';
          const error = new Error(userMessage);
          error.code = 'SESSION_EXPIRED';
          throw error;
        }

        const error = new Error(userMessage);
        error.status = response.status;
        const apiCode = typeof errorData.code === 'string' ? errorData.code : undefined;
        // Preserve server-provided codes (e.g., PRO_REQUIRED), otherwise fall back to quota semantics.
        if (apiCode) {
          error.code = apiCode;
        } else if (response.status === 402) {
          error.code = 'QUOTA_EXCEEDED';
        }
        throw error;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finalResult = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete SSE events from buffer
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        let eventType = '';
        let eventData = '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            eventData = line.slice(6);

            if (eventType && eventData) {
              try {
                const parsed = JSON.parse(eventData);

                if (eventType === 'progress' && onProgress) {
                  onProgress(parsed);
                } else if (eventType === 'complete') {
                  finalResult = parsed;
                } else if (eventType === 'error') {
                  const rawMessage = parsed.error || 'Generation failed';
                  const error = new Error(sanitizeTimeoutMessage(rawMessage));
                  // Preserve error code from SSE event or detect quota errors from message
                  if (parsed.code) {
                    error.code = parsed.code;
                  } else if (rawMessage.toLowerCase().includes('credit') || rawMessage.toLowerCase().includes('quota')) {
                    error.code = 'QUOTA_EXCEEDED';
                  }
                  throw error;
                }
              } catch (parseError) {
                // Ignore parse errors for partial data, but handle error events
                if (eventType === 'error') {
                  const error = new Error('Generation failed');
                  throw error;
                }
              }
            }

            eventType = '';
            eventData = '';
          }
        }
      }

      if (!finalResult) {
        // Mark this as a connection issue for fallback handling
        const error = new Error('No result received from generation');
        error.code = 'SSE_CONNECTION_FAILED';
        throw error;
      }

      return finalResult;
    };

    // Helper to run sync generation with simulated progress
    const trySyncGeneration = async () => {
      // Simulate progress updates for better UX during sync generation
      const progressSteps = [
        { step: 'generating_lesson', message: 'Creating your lesson content...', progress: 20 },
        { step: 'generating_lesson', message: 'Building lesson sections...', progress: 35 },
        { step: 'generating_quiz', message: 'Crafting quiz questions...', progress: 50 },
        { step: 'generating_flashcards', message: 'Building flashcard deck...', progress: 70 },
        { step: 'finalizing', message: 'Putting it all together...', progress: 90 },
      ];

      let progressIndex = 0;
      const progressInterval = setInterval(() => {
        if (progressIndex < progressSteps.length && onProgress) {
          onProgress(progressSteps[progressIndex]);
          progressIndex++;
        }
      }, 3000); // Update every 3 seconds

      try {
        const result = await teacherRequest('/content/generate/full-lesson-sync', {
          method: 'POST',
          body: JSON.stringify(data),
          timeout: GENERATION_TIMEOUT,
        });

        clearInterval(progressInterval);

        // Send completion progress
        if (onProgress) {
          onProgress({
            step: 'completed',
            message: 'Your lesson is ready!',
            progress: 100,
          });
        }

        return result;
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    };

    // Try SSE first, fall back to sync if connection fails
    try {
      return await trySSEGeneration();
    } catch (sseError) {
      // Check if this is a connection/streaming issue that warrants a fallback
      const isConnectionIssue =
        sseError.code === 'SSE_CONNECTION_FAILED' ||
        sseError.message === 'No result received from generation' ||
        sseError.message.includes('network') ||
        sseError.message.includes('fetch') ||
        sseError.name === 'TypeError'; // Often indicates network issues

      // Don't fallback for auth errors, quota errors, or actual generation failures
      const shouldNotFallback =
        sseError.code === 'SESSION_EXPIRED' ||
        sseError.code === 'QUOTA_EXCEEDED' ||
        sseError.status === 401 ||
        sseError.status === 402 ||
        sseError.status === 403;

      if (isConnectionIssue && !shouldNotFallback) {
        // Notify user we're retrying with a friendly message
        if (onProgress) {
          onProgress({
            step: 'reconnecting',
            message: 'Connection interrupted — retrying automatically...',
            progress: 5,
            isRetrying: true,
          });
        }

        // Small delay before retry for UX
        await new Promise((resolve) => setTimeout(resolve, 1500));

        if (onProgress) {
          onProgress({
            step: 'reconnecting',
            message: 'Reconnected! Continuing with your lesson...',
            progress: 10,
            isRetrying: true,
          });
        }

        // Try sync generation as fallback
        return await trySyncGeneration();
      }

      // For non-connection errors, throw the original error
      throw sseError;
    }
  },

  /**
   * Generate content from a weekly prep material with type-specific strategy
   * and save directly to My Content.
   * @param {Object} data - Material generation payload
   * @returns {Promise<Object>} Created content metadata
   */
  generateFromWeeklyMaterial: async (data) => {
    return teacherRequest('/content/generate/from-weekly-material', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  /**
   * Generate a full lesson synchronously (no streaming)
   * Use this if SSE is not supported
   */
  generateFullLessonSync: async (data) => {
    return teacherRequest('/content/generate/full-lesson-sync', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: GENERATION_TIMEOUT,
    });
  },

  // ============================================
  // EXPORT & GOOGLE DRIVE
  // ============================================

  /**
   * Export content to PDF
   * @param {string} contentId - The content ID
   * @param {Object} options - { format, includeAnswers, includeTeacherNotes, paperSize, colorScheme }
   * @returns {Promise<Blob>} PDF blob for download
   */
  exportContentPDF: async (contentId, options = {}) => {
    const params = new URLSearchParams();
    if (options.format) params.append('format', options.format);
    if (options.includeAnswers !== undefined) params.append('includeAnswers', options.includeAnswers);
    if (options.includeTeacherNotes !== undefined) params.append('includeTeacherNotes', options.includeTeacherNotes);
    if (options.paperSize) params.append('paperSize', options.paperSize);
    if (options.colorScheme) params.append('colorScheme', options.colorScheme);
    if (options.answerKeyOnly) params.append('answerKeyOnly', 'true');

    const makeRequest = async (token) => fetch(`${API_BASE_URL}/api/teacher/export/${contentId}?${params}`, {
      method: 'GET',
      headers: {
        ...(isLikelyJwt(token) ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });

    let token = teacherTokenManager.getAccessToken();
    let response = await makeRequest(token);

    if (response.status === 401) {
      await teacherTokenManager.refreshAccessToken();
      token = teacherTokenManager.getAccessToken();
      response = await makeRequest(token);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.error || 'Failed to export content');
      error.status = response.status;
      error.code = typeof errorData.code === 'string'
        ? errorData.code
        : (response.status === 402 ? 'QUOTA_EXCEEDED' : undefined);
      error.data = errorData;
      throw error;
    }

    const blob = await response.blob();
    const filename = response.headers.get('content-disposition')?.match(/filename="(.+)"/)?.[1] || 'export.pdf';
    return { blob, filename };
  },

  /**
   * Export content to PowerPoint
   * @param {string} contentId - The content ID
   * @param {Object} options - { theme, slideStyle, includeAnswers, includeTeacherNotes, includeInfographic, aspectRatio }
   * @returns {Promise<{blob: Blob, filename: string}>} PPTX blob for download
   */
  exportContentPPTX: async (contentId, options = {}) => {
    const params = new URLSearchParams();
    if (options.theme) params.append('theme', options.theme);
    if (options.slideStyle) params.append('slideStyle', options.slideStyle);
    if (options.includeAnswers !== undefined) params.append('includeAnswers', options.includeAnswers);
    if (options.includeTeacherNotes !== undefined) params.append('includeTeacherNotes', options.includeTeacherNotes);
    if (options.includeInfographic !== undefined) params.append('includeInfographic', options.includeInfographic);

    const makeRequest = async (token) => fetch(`${API_BASE_URL}/api/teacher/export/${contentId}/pptx?${params}`, {
      method: 'GET',
      headers: {
        ...(isLikelyJwt(token) ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });

    let token = teacherTokenManager.getAccessToken();
    let response = await makeRequest(token);

    if (response.status === 401) {
      await teacherTokenManager.refreshAccessToken();
      token = teacherTokenManager.getAccessToken();
      response = await makeRequest(token);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.error || 'Failed to export PowerPoint');
      error.status = response.status;
      error.code = typeof errorData.code === 'string'
        ? errorData.code
        : (response.status === 402 ? 'QUOTA_EXCEEDED' : undefined);
      error.data = errorData;
      throw error;
    }

    const blob = await response.blob();
    const filename = response.headers.get('content-disposition')?.match(/filename="(.+)"/)?.[1] || 'export.pptx';
    return { blob, filename };
  },

  /**
   * Export multiple content items as single PDF
   * @param {string[]} contentIds - Array of content IDs
   * @param {Object} options - Export options
   * @returns {Promise<Blob>} PDF blob
   */
  exportBatchPDF: async (contentIds, options = {}) => {
    const makeRequest = async (token) => fetch(`${API_BASE_URL}/api/teacher/export/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(isLikelyJwt(token) ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: JSON.stringify({ contentIds, options }),
    });

    let token = teacherTokenManager.getAccessToken();
    let response = await makeRequest(token);

    if (response.status === 401) {
      await teacherTokenManager.refreshAccessToken();
      token = teacherTokenManager.getAccessToken();
      response = await makeRequest(token);
    }

    if (!response.ok) {
      throw new Error('Failed to export content');
    }

    const blob = await response.blob();
    const filename = response.headers.get('content-disposition')?.match(/filename="(.+)"/)?.[1] || 'export.pdf';
    return { blob, filename };
  },

  // ============================================
  // ASYNC EXPORTS (with email notification)
  // ============================================

  /**
   * Queue async PPTX export (sends email when ready)
   * @param {string} contentId - Content ID
   * @param {Object} options - Export options
   */
  exportContentPPTXAsync: async (contentId, options = {}) => {
    return teacherRequest(`/export/${contentId}/pptx-async`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  },

  /**
   * Queue async PDF export (sends email when ready)
   * @param {string} contentId - Content ID
   * @param {Object} options - Export options
   */
  exportContentPDFAsync: async (contentId, options = {}) => {
    return teacherRequest(`/export/${contentId}/pdf-async`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  },

  // ============================================
  // DOWNLOADS (Teacher's exported files)
  // ============================================

  /**
   * Get list of teacher's exports (Downloads page)
   * @param {number} page - Page number (default 1)
   * @param {number} limit - Items per page (default 20)
   */
  getDownloads: async (page = 1, limit = 20) => {
    return teacherRequest(`/export/downloads?page=${page}&limit=${limit}`, { method: 'GET' });
  },

  /**
   * Get single export details
   * @param {string} exportId - Export ID
   */
  getDownload: async (exportId) => {
    return teacherRequest(`/export/downloads/${exportId}`, { method: 'GET' });
  },

  /**
   * Delete an export
   * @param {string} exportId - Export ID
   */
  deleteDownload: async (exportId) => {
    return teacherRequest(`/export/downloads/${exportId}`, { method: 'DELETE' });
  },

  // ============================================
  // GOOGLE DRIVE
  // ============================================

  /**
   * Check Google Drive connection status
   */
  getGoogleDriveStatus: async () => {
    return teacherRequest('/export/drive/status', { method: 'GET' });
  },

  /**
   * Get Google Drive authorization URL
   */
  getGoogleDriveAuthUrl: async () => {
    return teacherRequest('/export/drive/auth-url', { method: 'GET' });
  },

  /**
   * Complete Google Drive OAuth callback
   * @param {string} code - OAuth authorization code
   */
  connectGoogleDrive: async (code) => {
    return teacherRequest('/export/drive/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  /**
   * Disconnect Google Drive
   */
  disconnectGoogleDrive: async () => {
    return teacherRequest('/export/drive/disconnect', { method: 'DELETE' });
  },

  /**
   * Create editable Google Slides presentation
   * @param {string} contentId - Content ID
   * @param {Object} options - Export options
   */
  saveToGoogleSlides: async (contentId, options = {}) => {
    return teacherRequest(`/export/${contentId}/google-slides`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  },

  /**
   * Save content to Google Drive
   * @param {string} contentId - Content ID
   * @param {Object} options - Export options
   */
  saveToGoogleDrive: async (contentId, options = {}) => {
    return teacherRequest(`/export/${contentId}/drive`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  },

  /**
   * Save multiple content items to Google Drive
   * @param {string[]} contentIds - Array of content IDs
   * @param {Object} options - Export options
   */
  saveBatchToGoogleDrive: async (contentIds, options = {}) => {
    return teacherRequest('/export/batch/drive', {
      method: 'POST',
      body: JSON.stringify({ contentIds, options }),
    });
  },

  /**
   * List files in Google Drive Orbit folder
   * @param {number} pageSize - Number of files to return
   * @param {string} pageToken - Pagination token
   */
  listGoogleDriveFiles: async (pageSize = 20, pageToken = null) => {
    const params = new URLSearchParams({ pageSize: String(pageSize) });
    if (pageToken) params.append('pageToken', pageToken);
    return teacherRequest(`/export/drive/files?${params}`, { method: 'GET' });
  },

  /**
   * Delete file from Google Drive
   * @param {string} fileId - Google Drive file ID
   */
  deleteGoogleDriveFile: async (fileId) => {
    return teacherRequest(`/export/drive/files/${fileId}`, { method: 'DELETE' });
  },

  // ============================================
  // AUDIO CLASS UPDATES
  // ============================================

  /**
   * List audio updates with pagination
   */
  listAudioUpdates: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/audio-updates?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get available voice options
   */
  getVoiceOptions: async () => {
    return teacherRequest('/audio-updates/voices', { method: 'GET' });
  },

  /**
   * Create a new audio update
   */
  createAudioUpdate: async (data) => {
    return teacherRequest('/audio-updates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get an audio update by ID
   */
  getAudioUpdate: async (id) => {
    return teacherRequest(`/audio-updates/${id}`, { method: 'GET' });
  },

  /**
   * Update an audio update
   */
  updateAudioUpdate: async (id, data) => {
    return teacherRequest(`/audio-updates/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an audio update
   */
  deleteAudioUpdate: async (id) => {
    return teacherRequest(`/audio-updates/${id}`, { method: 'DELETE' });
  },

  /**
   * Regenerate script for an audio update
   */
  regenerateAudioScript: async (id) => {
    return teacherRequest(`/audio-updates/${id}/regenerate`, { method: 'POST' });
  },

  /**
   * Generate audio from script
   */
  generateAudio: async (id) => {
    return teacherRequest(`/audio-updates/${id}/generate-audio`, { method: 'POST' });
  },

  /**
   * Publish an audio update
   */
  publishAudioUpdate: async (id) => {
    return teacherRequest(`/audio-updates/${id}/publish`, { method: 'POST' });
  },

  /**
   * Unpublish an audio update
   */
  unpublishAudioUpdate: async (id) => {
    return teacherRequest(`/audio-updates/${id}/unpublish`, { method: 'POST' });
  },

  // ============================================
  // SUBSTITUTE TEACHER PLANS
  // ============================================

  /**
   * List substitute plans with pagination
   */
  listSubPlans: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/sub-plans?${queryParams}`, { method: 'GET' });
  },

  /**
   * Create a new substitute plan
   */
  createSubPlan: async (data) => {
    return teacherRequest('/sub-plans', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Get a substitute plan by ID
   */
  getSubPlan: async (id) => {
    return teacherRequest(`/sub-plans/${id}`, { method: 'GET' });
  },

  /**
   * Update a substitute plan
   */
  updateSubPlan: async (id, data) => {
    return teacherRequest(`/sub-plans/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a substitute plan
   */
  deleteSubPlan: async (id) => {
    return teacherRequest(`/sub-plans/${id}`, { method: 'DELETE' });
  },

  /**
   * Duplicate a substitute plan
   */
  duplicateSubPlan: async (id) => {
    return teacherRequest(`/sub-plans/${id}/duplicate`, { method: 'POST' });
  },

  /**
   * Regenerate activities for a substitute plan
   */
  regenerateSubPlanActivities: async (id) => {
    return teacherRequest(`/sub-plans/${id}/regenerate`, { method: 'POST' });
  },

  // ============================================
  // IEP GOAL WRITER
  // ============================================

  /**
   * Get available disability categories
   */
  getDisabilityCategories: async () => {
    return teacherRequest('/iep-goals/disability-categories', { method: 'GET' });
  },

  /**
   * Get available IEP subject areas
   */
  getIEPSubjectAreas: async () => {
    return teacherRequest('/iep-goals/subject-areas', { method: 'GET' });
  },

  /**
   * Generate IEP goals preview (without saving)
   */
  generateIEPGoalsPreview: async (data) => {
    return teacherRequest('/iep-goals/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Create an IEP goal session (generates and saves)
   */
  createIEPSession: async (data) => {
    return teacherRequest('/iep-goals/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * List IEP goal sessions with pagination and filtering
   */
  listIEPSessions: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/iep-goals/sessions?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get an IEP goal session by ID
   */
  getIEPSession: async (id) => {
    return teacherRequest(`/iep-goals/sessions/${id}`, { method: 'GET' });
  },

  /**
   * Update an IEP goal session (save selections)
   */
  updateIEPSession: async (id, data) => {
    return teacherRequest(`/iep-goals/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete an IEP goal session
   */
  deleteIEPSession: async (id) => {
    return teacherRequest(`/iep-goals/sessions/${id}`, { method: 'DELETE' });
  },

  /**
   * Regenerate goals for an IEP session
   */
  regenerateIEPGoals: async (id, additionalContext) => {
    return teacherRequest(`/iep-goals/sessions/${id}/regenerate`, {
      method: 'POST',
      body: JSON.stringify({ additionalContext }),
    });
  },

  // ==================== Referral APIs ====================

  /**
   * Get or generate teacher's referral code
   */
  getReferralCode: async () => {
    return teacherRequest('/referrals/code', { method: 'POST' });
  },

  /**
   * Get teacher's referral statistics
   */
  getReferralStats: async () => {
    return teacherRequest('/referrals/stats', { method: 'GET' });
  },

  // ============================================
  // CONTENT TEMPLATES
  // ============================================

  /**
   * List all templates for the teacher
   * @param {Object} params - { page, limit, sortBy, sortOrder, contentType, subject, gradeLevel, search }
   */
  listTemplates: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/templates?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get a template by ID
   * @param {string} templateId - Template ID
   */
  getTemplate: async (templateId) => {
    return teacherRequest(`/templates/${templateId}`, { method: 'GET' });
  },

  /**
   * Get starter templates (system-provided)
   */
  getStarterTemplates: async () => {
    return teacherRequest('/templates/starters', { method: 'GET' });
  },

  /**
   * Get template statistics
   */
  getTemplateStats: async () => {
    return teacherRequest('/templates/stats', { method: 'GET' });
  },

  /**
   * Create a new template
   * @param {Object} data - { name, description, contentType, subject, gradeLevel, structure, defaultSettings }
   */
  createTemplate: async (data) => {
    return teacherRequest('/templates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Create a template from existing content
   * @param {string} contentId - Source content ID
   * @param {Object} data - { name, description }
   */
  createTemplateFromContent: async (contentId, data) => {
    return teacherRequest(`/templates/from-content/${contentId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update a template
   * @param {string} templateId - Template ID
   * @param {Object} data - Fields to update
   */
  updateTemplate: async (templateId, data) => {
    return teacherRequest(`/templates/${templateId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Duplicate a template
   * @param {string} templateId - Template ID to duplicate
   */
  duplicateTemplate: async (templateId) => {
    return teacherRequest(`/templates/${templateId}/duplicate`, { method: 'POST' });
  },

  /**
   * Delete a template
   * @param {string} templateId - Template ID to delete
   */
  deleteTemplate: async (templateId) => {
    return teacherRequest(`/templates/${templateId}`, { method: 'DELETE' });
  },

  // ============================================
  // SAMPLE CONTENT (Public - no auth required)
  // ============================================

  /**
   * Get list of all sample content (summaries)
   */
  getSamples: async () => {
    return teacherPublicRequest('/samples', { method: 'GET' });
  },

  /**
   * Get full sample content by ID
   */
  getSampleById: async (sampleId) => {
    return teacherPublicRequest(`/samples/${sampleId}`, { method: 'GET' });
  },

  /**
   * Get sample lesson content only
   */
  getSampleLesson: async (sampleId) => {
    return teacherPublicRequest(`/samples/${sampleId}/lesson`, { method: 'GET' });
  },

  /**
   * Get sample quiz content only
   */
  getSampleQuiz: async (sampleId) => {
    return teacherPublicRequest(`/samples/${sampleId}/quiz`, { method: 'GET' });
  },

  /**
   * Get sample flashcards only
   */
  getSampleFlashcards: async (sampleId) => {
    return teacherPublicRequest(`/samples/${sampleId}/flashcards`, { method: 'GET' });
  },

  /**
   * Get sample audio update content
   */
  getSampleAudio: async () => {
    return teacherPublicRequest('/samples/audio/sample', { method: 'GET' });
  },

  // ============================================
  // RUBRIC MANAGEMENT
  // ============================================

  /**
   * List rubrics with pagination and filters
   * @param {Object} params - { limit, offset, subject, search }
   */
  listRubrics: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/rubrics?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get rubric by ID
   */
  getRubric: async (id) => {
    return teacherRequest(`/rubrics/${id}`, { method: 'GET' });
  },

  /**
   * Create a new rubric
   * @param {Object} data - { name, description, subject, gradeLevel, criteria, maxScore, scoringType, passingThreshold, gradingPrompt, confidenceThreshold }
   */
  createRubric: async (data) => {
    return teacherRequest('/rubrics', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Update a rubric
   */
  updateRubric: async (id, data) => {
    return teacherRequest(`/rubrics/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  /**
   * Delete a rubric
   */
  deleteRubric: async (id) => {
    return teacherRequest(`/rubrics/${id}`, { method: 'DELETE' });
  },

  /**
   * Duplicate a rubric
   */
  duplicateRubric: async (id, newName) => {
    return teacherRequest(`/rubrics/${id}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({ newName }),
    });
  },

  /**
   * Get system rubric templates
   * @param {Object} params - { subject, gradeLevel }
   */
  getRubricTemplates: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/rubrics/templates?${queryParams}`, { method: 'GET' });
  },

  /**
   * Create rubric from template
   */
  createRubricFromTemplate: async (templateId, customName) => {
    return teacherRequest('/rubrics/from-template', {
      method: 'POST',
      body: JSON.stringify({ templateId, customName }),
    });
  },

  /**
   * Validate rubric criteria
   */
  validateRubricCriteria: async (criteria) => {
    return teacherRequest('/rubrics/validate', {
      method: 'POST',
      body: JSON.stringify({ criteria }),
    });
  },

  // ============================================
  // AI GRADING
  // ============================================

  /**
   * Grade a single submission
   * @param {Object} data - { rubricId, studentSubmission, studentIdentifier, curriculumType }
   */
  gradeSingleSubmission: async (data) => {
    return teacherRequest('/grading/single', {
      method: 'POST',
      body: JSON.stringify(data),
      timeout: 120000, // 2 minutes for grading
    });
  },

  /**
   * Estimate tokens for grading
   * @param {Object} data - { rubricId, contentLength }
   */
  estimateGradingTokens: async (data) => {
    return teacherRequest('/grading/estimate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Create a batch grading job
   * @param {Object} data - { rubricId, name, description, submissions, curriculumType }
   */
  createBatchGradingJob: async (data) => {
    return teacherRequest('/grading/batch', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * List grading jobs with pagination
   * @param {Object} params - { limit, offset, status }
   */
  listGradingJobs: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    return teacherRequest(`/grading/jobs?${queryParams}`, { method: 'GET' });
  },

  /**
   * Get grading job status with submissions
   */
  getGradingJob: async (id) => {
    return teacherRequest(`/grading/jobs/${id}`, { method: 'GET' });
  },

  /**
   * Finalize all submissions in a job
   */
  finalizeGradingJob: async (id) => {
    return teacherRequest(`/grading/jobs/${id}/finalize`, { method: 'POST' });
  },

  /**
   * Export grading results
   * @param {Object} options - { format: 'csv' | 'json', includeOriginalText, includeTeacherNotes }
   */
  exportGradingResults: async (jobId, options) => {
    const makeRequest = async (token) => fetch(
      `${API_BASE_URL}/api/teacher/grading/jobs/${jobId}/export`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(isLikelyJwt(token) ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify(options),
      }
    );

    let token = teacherTokenManager.getAccessToken();
    let response = await makeRequest(token);

    if (response.status === 401) {
      await teacherTokenManager.refreshAccessToken();
      token = teacherTokenManager.getAccessToken();
      response = await makeRequest(token);
    }

    if (!response.ok) {
      const error = new Error('Export failed');
      error.status = response.status;
      throw error;
    }

    // Get filename from Content-Disposition header
    const disposition = response.headers.get('Content-Disposition');
    const filenameMatch = disposition?.match(/filename="(.+)"/);
    const filename = filenameMatch ? filenameMatch[1] : 'grading-export';

    const blob = await response.blob();
    return { blob, filename };
  },

  /**
   * Get a single submission
   */
  getGradingSubmission: async (id) => {
    return teacherRequest(`/grading/submissions/${id}`, { method: 'GET' });
  },

  /**
   * Apply teacher override to a submission
   * @param {Object} override - { criteriaScores, overallFeedback, teacherNotes }
   */
  overrideSubmission: async (id, override) => {
    return teacherRequest(`/grading/submissions/${id}/override`, {
      method: 'POST',
      body: JSON.stringify(override),
    });
  },

  /**
   * Finalize a submission
   */
  finalizeSubmission: async (id) => {
    return teacherRequest(`/grading/submissions/${id}/finalize`, { method: 'POST' });
  },

  /**
   * Regenerate grading for a submission
   */
  regenerateSubmission: async (id, curriculumType) => {
    return teacherRequest(`/grading/submissions/${id}/regenerate`, {
      method: 'POST',
      body: JSON.stringify({ curriculumType }),
    });
  },

  // Generic request helpers (used by feature-specific API wrappers)
  get: async (endpoint, options = {}) => {
    const filteredParams = options.params
      ? Object.entries(options.params).reduce((acc, [key, value]) => {
        if (value === undefined || value === null || value === '') {
          return acc;
        }
        acc[key] = value;
        return acc;
      }, {})
      : null;
    const params = filteredParams ? new URLSearchParams(filteredParams).toString() : '';
    const url = params ? `${endpoint}?${params}` : endpoint;
    return teacherRequest(url, { method: 'GET', timeout: options.timeout });
  },
  post: async (endpoint, data, options = {}) => {
    return teacherRequest(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      timeout: options.timeout,
    });
  },
  patch: async (endpoint, data, options = {}) => {
    return teacherRequest(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      timeout: options.timeout,
    });
  },
  delete: async (endpoint) => {
    return teacherRequest(endpoint, { method: 'DELETE' });
  },
};

export default teacherAPI;
