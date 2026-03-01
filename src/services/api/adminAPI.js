/**
 * Admin API Service
 * Handles admin dashboard API calls for VC Analytics
 * Uses separate admin token management
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Admin-specific token storage (separate from parent/child/teacher tokens)
let adminAccessToken = null;
let adminRefreshToken = null;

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

/**
 * Admin Token Manager
 */
export const adminTokenManager = {
  initialize() {
    const storedAccessToken = safeGetItem('admin_auth_token');
    const storedRefreshToken = safeGetItem('admin_refresh_token');

    if (storedAccessToken) {
      adminAccessToken = storedAccessToken;
    }
    if (storedRefreshToken) {
      adminRefreshToken = storedRefreshToken;
    }

    return {
      hasAccessToken: !!adminAccessToken,
    };
  },

  getAccessToken() {
    return adminAccessToken;
  },

  getRefreshToken() {
    if (adminRefreshToken) return adminRefreshToken;
    return safeGetItem('admin_refresh_token');
  },

  setTokens({ token, refreshToken }) {
    if (token) {
      adminAccessToken = token;
      safeSetItem('admin_auth_token', token);
    }
    if (refreshToken) {
      adminRefreshToken = refreshToken;
      safeSetItem('admin_refresh_token', refreshToken);
    }
  },

  clearTokens() {
    adminAccessToken = null;
    adminRefreshToken = null;
    safeRemoveItem('admin_auth_token');
    safeRemoveItem('admin_refresh_token');
  },

  isAuthenticated() {
    return !!adminAccessToken;
  },

  async refreshAccessToken() {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${API_BASE_URL}/api/admin/auth/refresh`, {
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
 * Make an admin-authenticated API request
 */
async function adminRequest(endpoint, options = {}, retryCount = 0) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = adminTokenManager.getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const fetchConfig = {
    ...options,
    headers,
    credentials: 'include',
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchConfig);

    // Handle 401 - try to refresh token
    if (response.status === 401 && retryCount < 1) {
      try {
        await adminTokenManager.refreshAccessToken();
        return adminRequest(endpoint, options, retryCount + 1);
      } catch (refreshError) {
        adminTokenManager.clearTokens();
        throw new Error('Session expired. Please log in again.');
      }
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || `Request failed: ${response.status}`);
    }

    return data;
  } catch (error) {
    if (error.message === 'Session expired. Please log in again.') {
      throw error;
    }
    throw new Error(error.message || 'Network error');
  }
}

/**
 * Admin API methods
 */
export const adminAPI = {
  // ============================================
  // AUTHENTICATION
  // ============================================

  async signIn({ email, password }) {
    const response = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Store tokens
    if (data.data) {
      adminTokenManager.setTokens({
        token: data.data.token,
        refreshToken: data.data.refreshToken,
      });
    }

    return data;
  },

  async logout() {
    const refreshToken = adminTokenManager.getRefreshToken();

    try {
      await adminRequest('/api/admin/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch (err) {
      console.warn('Logout API call failed:', err);
    }

    adminTokenManager.clearTokens();
  },

  async getCurrentAdmin() {
    return adminRequest('/api/admin/auth/me');
  },

  async changePassword(currentPassword, newPassword) {
    return adminRequest('/api/admin/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // ============================================
  // ADMIN MANAGEMENT (SUPER_ADMIN only)
  // ============================================

  async listAdmins() {
    return adminRequest('/api/admin/auth/admins');
  },

  async createAdmin({ email, password, name, role }) {
    return adminRequest('/api/admin/auth/admins', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
  },

  async updateAdminRole(adminId, role) {
    return adminRequest(`/api/admin/auth/admins/${adminId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  async deleteAdmin(adminId) {
    return adminRequest(`/api/admin/auth/admins/${adminId}`, {
      method: 'DELETE',
    });
  },

  // ============================================
  // ANALYTICS - OVERVIEW
  // ============================================

  async getOverview() {
    return adminRequest('/api/admin/analytics/overview');
  },

  // ============================================
  // ANALYTICS - ACTIVE USERS
  // ============================================

  async getActiveUsers(days = 30) {
    return adminRequest(`/api/admin/analytics/active-users?days=${days}`);
  },

  async getUserGrowth(days = 30) {
    return adminRequest(`/api/admin/analytics/user-growth?days=${days}`);
  },

  // ============================================
  // ANALYTICS - COHORTS
  // ============================================

  async getCohortRetention(months = 12) {
    return adminRequest(`/api/admin/analytics/cohorts?months=${months}`);
  },

  async getAverageRetention(months = 6) {
    return adminRequest(`/api/admin/analytics/retention-average?months=${months}`);
  },

  // ============================================
  // ANALYTICS - FUNNEL
  // ============================================

  async getConversionFunnel() {
    return adminRequest('/api/admin/analytics/funnel');
  },

  async getChurnRate(months = 1) {
    return adminRequest(`/api/admin/analytics/churn?months=${months}`);
  },

  // ============================================
  // ANALYTICS - REVENUE
  // ============================================

  async getRevenue() {
    return adminRequest('/api/admin/analytics/revenue');
  },

  async getMRRSeries(months = 12) {
    return adminRequest(`/api/admin/analytics/revenue/mrr-series?months=${months}`);
  },

  async getDailyMRR(days = 30) {
    return adminRequest(`/api/admin/analytics/revenue/daily?days=${days}`);
  },

  async getTeacherRevenue() {
    return adminRequest('/api/admin/analytics/revenue/teacher');
  },

  // ============================================
  // ANALYTICS - SEGMENTS
  // ============================================

  async getSegments() {
    return adminRequest('/api/admin/analytics/segments');
  },

  // ============================================
  // ANALYTICS - ENHANCED RETENTION
  // ============================================

  /**
   * Get day-by-day retention curves
   * @param {number} days - Number of days (default 30)
   */
  async getRetentionCurves(days = 30) {
    return adminRequest(`/api/admin/analytics/retention-curves?days=${days}`);
  },

  /**
   * Get at-risk users (inactive for specified days)
   * @param {number} inactiveDays - Number of days inactive (default 7)
   * @param {number} limit - Maximum number of results (default 50)
   */
  async getAtRiskUsers(inactiveDays = 7, limit = 50) {
    return adminRequest(`/api/admin/analytics/at-risk-users?inactiveDays=${inactiveDays}&limit=${limit}`);
  },

  // ============================================
  // ANALYTICS - ENHANCED ENGAGEMENT
  // ============================================

  /**
   * Get session duration time series
   * @param {number} days - Number of days (default 30)
   */
  async getSessionDurationSeries(days = 30) {
    return adminRequest(`/api/admin/analytics/session-duration-series?days=${days}`);
  },

  /**
   * Get activity breakdown by category
   * @param {number} days - Number of days (default 30)
   */
  async getActivityBreakdown(days = 30) {
    return adminRequest(`/api/admin/analytics/activity-breakdown?days=${days}`);
  },

  /**
   * Get feature adoption rates with 7-day trends
   */
  async getFeatureAdoption() {
    return adminRequest('/api/admin/analytics/feature-adoption');
  },

  // ============================================
  // ANALYTICS - ENHANCED SEGMENTS
  // ============================================

  /**
   * Get geographic distribution by country
   */
  async getGeographicBreakdown() {
    return adminRequest('/api/admin/analytics/geographic');
  },

  /**
   * Get cross-segment analysis (curriculum + region)
   */
  async getCrossSegments() {
    return adminRequest('/api/admin/analytics/cross-segments');
  },

  // ============================================
  // ANALYTICS - TEACHERS (Basic)
  // ============================================

  async getTeacherMetrics() {
    return adminRequest('/api/admin/analytics/teachers');
  },

  // ============================================
  // ANALYTICS - TEACHER ANALYTICS (Full)
  // ============================================

  /**
   * Get comprehensive teacher overview metrics
   */
  async getTeacherOverview() {
    return adminRequest('/api/admin/analytics/teacher/overview');
  },

  /**
   * Get teacher DAU time series
   * @param {number} days - Number of days (default 30)
   */
  async getTeacherActiveUsers(days = 30) {
    return adminRequest(`/api/admin/analytics/teacher/active-users?days=${days}`);
  },

  /**
   * Get teacher retention curves
   * @param {number} days - Number of days (default 30)
   */
  async getTeacherRetentionCurves(days = 30) {
    return adminRequest(`/api/admin/analytics/teacher/retention-curves?days=${days}`);
  },

  /**
   * Get at-risk teachers (inactive for specified days)
   * @param {number} inactiveDays - Number of days inactive (default 7)
   * @param {number} limit - Maximum number of results (default 50)
   */
  async getTeacherAtRiskUsers(inactiveDays = 7, limit = 50) {
    return adminRequest(`/api/admin/analytics/teacher/at-risk-users?inactiveDays=${inactiveDays}&limit=${limit}`);
  },

  /**
   * Get teacher cohort retention matrix
   * @param {number} months - Number of months (default 12)
   */
  async getTeacherCohortRetention(months = 12) {
    return adminRequest(`/api/admin/analytics/teacher/cohorts?months=${months}`);
  },

  /**
   * Get teacher conversion funnel
   */
  async getTeacherConversionFunnel() {
    return adminRequest('/api/admin/analytics/teacher/funnel');
  },

  /**
   * Get teacher token usage time series
   * @param {number} days - Number of days (default 30)
   */
  async getTeacherTokenUsageSeries(days = 30) {
    return adminRequest(`/api/admin/analytics/teacher/token-usage-series?days=${days}`);
  },

  /**
   * Get teacher activity breakdown by operation type
   * @param {number} days - Number of days (default 30)
   */
  async getTeacherActivityBreakdown(days = 30) {
    return adminRequest(`/api/admin/analytics/teacher/activity-breakdown?days=${days}`);
  },

  /**
   * Get teacher feature adoption rates
   */
  async getTeacherFeatureAdoption() {
    return adminRequest('/api/admin/analytics/teacher/feature-adoption');
  },

  /**
   * Get teacher segment breakdown (by tier, subject, grade range)
   */
  async getTeacherSegments() {
    return adminRequest('/api/admin/analytics/teacher/segments');
  },

  /**
   * Get repeat/engaged teachers who have used the service multiple times
   * @param {Object} options - Filter options
   * @param {number} options.minDays - Minimum distinct days of usage (default 2)
   * @param {number} options.minEvents - Minimum usage events (default 1)
   * @param {number} options.minContent - Minimum content created (default 1)
   * @param {number} options.limit - Max results to return (default 100)
   */
  async getTeacherRepeatUsers({
    minDays = 2,
    minEvents = 1,
    minContent = 1,
    limit = 100,
    includeAll = false,
    allLimit,
  } = {}) {
    const params = new URLSearchParams({
      minDays: minDays.toString(),
      minEvents: minEvents.toString(),
      minContent: minContent.toString(),
      limit: limit.toString(),
    });
    if (includeAll) params.append('includeAll', 'true');
    if (allLimit !== undefined) params.append('allLimit', allLimit.toString());
    return adminRequest(`/api/admin/analytics/teacher/repeat-users?${params}`);
  },

  /**
   * Get teacher engagement distribution (tier breakdown and averages)
   */
  async getTeacherEngagementDistribution() {
    return adminRequest('/api/admin/analytics/teacher/engagement-distribution');
  },

  // ============================================
  // ANALYTICS - DTC STORE REVENUE
  // ============================================

  async getDTCRevenue() {
    return adminRequest('/api/admin/analytics/revenue/dtc');
  },

  async getDTCMonthlySeries(months = 12) {
    return adminRequest(`/api/admin/analytics/revenue/dtc/monthly?months=${months}`);
  },

  // ============================================
  // CACHE MANAGEMENT
  // ============================================

  async invalidateCache() {
    return adminRequest('/api/admin/analytics/cache/invalidate', {
      method: 'POST',
    });
  },

  // ============================================
  // REPORTS - USER MANAGEMENT
  // ============================================

  /**
   * Get reports summary stats
   */
  async getReportsSummary() {
    return adminRequest('/api/admin/reports/summary');
  },

  /**
   * Get paginated list of parents
   * @param {Object} options - Query options
   * @param {number} options.page - Page number
   * @param {number} options.limit - Items per page
   * @param {string} options.search - Search term
   * @param {string} options.sortBy - Sort field
   * @param {string} options.sortOrder - Sort order (asc/desc)
   * @param {string} options.subscriptionTier - Filter by tier
   */
  async getParents({ page = 1, limit = 20, search, sortBy, sortOrder, subscriptionTier, dateFrom, dateTo } = {}) {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (subscriptionTier) params.append('subscriptionTier', subscriptionTier);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);

    return adminRequest(`/api/admin/reports/parents?${params.toString()}`);
  },

  /**
   * Get detailed information for a single parent
   * @param {string} parentId - Parent ID
   */
  async getParentDetails(parentId) {
    return adminRequest(`/api/admin/reports/parents/${parentId}`);
  },

  /**
   * Get paginated list of children
   * @param {Object} options - Query options
   */
  async getChildren({ page = 1, limit = 20, search, sortBy, sortOrder, curriculumType, dateFrom, dateTo } = {}) {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (curriculumType) params.append('curriculumType', curriculumType);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);

    return adminRequest(`/api/admin/reports/children?${params.toString()}`);
  },

  /**
   * Get detailed information for a single child
   * @param {string} childId - Child ID
   */
  async getChildDetails(childId) {
    return adminRequest(`/api/admin/reports/children/${childId}`);
  },

  /**
   * Get paginated list of teachers
   * @param {Object} options - Query options
   */
  async getTeachers({ page = 1, limit = 20, search, sortBy, sortOrder, subscriptionTier, pricingTier, dateFrom, dateTo } = {}) {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (subscriptionTier) params.append('subscriptionTier', subscriptionTier);
    if (pricingTier) params.append('pricingTier', pricingTier);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);

    return adminRequest(`/api/admin/reports/teachers?${params.toString()}`);
  },

  /**
   * Get detailed information for a single teacher
   * @param {string} teacherId - Teacher ID
   */
  async getTeacherDetails(teacherId) {
    return adminRequest(`/api/admin/reports/teachers/${teacherId}`);
  },
};

export default adminAPI;
