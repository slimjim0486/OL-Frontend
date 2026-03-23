import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';

/**
 * TeachersTable - Paginated table of all teachers
 * Features: Search, sorting, filtering, expandable rows for details
 */
const TeachersTable = () => {
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters and sorting
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [pricingFilter, setPricingFilter] = useState('');

  // Expanded row for details
  const [expandedId, setExpandedId] = useState(null);
  const [expandedDetails, setExpandedDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch teachers
  const fetchTeachers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminAPI.getTeachers({
        page: pagination.page,
        limit: pagination.limit,
        search: searchDebounced,
        sortBy,
        sortOrder,
        pricingTier: pricingFilter,
      });

      if (response?.data) {
        setTeachers(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || 0,
          totalPages: response.pagination?.totalPages || 0,
        }));
      }
    } catch (err) {
      console.error('Failed to fetch teachers:', err);
      setError(err.message || 'Failed to load teachers');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, searchDebounced, sortBy, sortOrder, pricingFilter]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchDebounced, pricingFilter]);

  // Handle sorting
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Handle row expansion
  const handleRowClick = async (teacherId) => {
    if (expandedId === teacherId) {
      setExpandedId(null);
      setExpandedDetails(null);
      return;
    }

    setExpandedId(teacherId);
    setIsLoadingDetails(true);

    try {
      const response = await adminAPI.getTeacherDetails(teacherId);
      if (response?.data) {
        setExpandedDetails(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch teacher details:', err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Pagination handlers
  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  // Format date
  const formatDate = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return fallback;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined) return '0';
    return Number(value).toLocaleString();
  };

  // Sort indicator
  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <span className="sort-icon neutral" />;
    return sortOrder === 'asc' ? (
      <span className="sort-icon asc">▲</span>
    ) : (
      <span className="sort-icon desc">▼</span>
    );
  };

  return (
    <div className="data-table">
      {/* Toolbar */}
      <div className="table-toolbar">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search by email, name, school..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters">
          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Tiers</option>
            <option value="GENERATE">Generate</option>
            <option value="DOWNLOAD">Download</option>
            <option value="SUBSCRIBED">Subscribed</option>
          </select>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="table-error">
          <span>{error}</span>
          <button onClick={fetchTeachers}>Retry</button>
        </div>
      )}

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('email')}>
                Email <SortIcon field="email" />
              </th>
              <th className="sortable" onClick={() => handleSort('firstName')}>
                Name <SortIcon field="firstName" />
              </th>
              <th>Tier</th>
              <th>Downloads</th>
              <th>Content</th>
              <th>Verified</th>
              <th className="sortable" onClick={() => handleSort('createdAt')}>
                Joined <SortIcon field="createdAt" />
              </th>
              <th className="sortable" onClick={() => handleSort('lastLoginAt')}>
                Last Login <SortIcon field="lastLoginAt" />
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="skeleton-row">
                  <td><div className="skeleton-cell" /></td>
                  <td><div className="skeleton-cell" /></td>
                  <td><div className="skeleton-cell short" /></td>
                  <td><div className="skeleton-cell short" /></td>
                  <td><div className="skeleton-cell tiny" /></td>
                  <td><div className="skeleton-cell tiny" /></td>
                  <td><div className="skeleton-cell short" /></td>
                  <td><div className="skeleton-cell short" /></td>
                </tr>
              ))
            ) : teachers.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No teachers found
                </td>
              </tr>
            ) : (
              teachers.map(teacher => (
                <React.Fragment key={teacher.id}>
                  <tr
                    className={`data-row ${expandedId === teacher.id ? 'expanded' : ''}`}
                    onClick={() => handleRowClick(teacher.id)}
                  >
                    <td>
                      <div className="cell-content">
                        <span className="email">{teacher.email}</span>
                        {teacher.authProvider !== 'email' && (
                          <span className="auth-badge">{teacher.authProvider}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {teacher.firstName || teacher.lastName
                        ? `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim()
                        : '-'}
                    </td>
                    <td>
                      <TeacherTierBadge tier={teacher.pricingTier || teacher.subscriptionTier} />
                    </td>
                    <td>
                      <div className="downloads-cell">
                        <span className="downloads-count">{formatNumber(teacher.downloadsCount || 0)}</span>
                      </div>
                    </td>
                    <td>{teacher.contentCount || 0}</td>
                    <td>
                      {teacher.emailVerified ? (
                        <span className="verified-badge">Yes</span>
                      ) : (
                        <span className="unverified-badge">No</span>
                      )}
                    </td>
                    <td>{formatDate(teacher.createdAt)}</td>
                    <td>{formatDate(teacher.lastLoginAt, 'Never')}</td>
                  </tr>
                  {expandedId === teacher.id && (
                    <tr className="expanded-row">
                      <td colSpan="8">
                        <TeacherDetailsPanel
                          details={expandedDetails}
                          isLoading={isLoadingDetails}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="table-pagination">
          <div className="pagination-info">
            Showing {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </div>
          <div className="pagination-controls">
            <button
              disabled={pagination.page === 1}
              onClick={() => goToPage(pagination.page - 1)}
            >
              Previous
            </button>
            <span className="page-indicator">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={pagination.page === pagination.totalPages}
              onClick={() => goToPage(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <style>{`
        .data-table {
          display: flex;
          flex-direction: column;
        }

        .table-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 20px;
          border-bottom: 1px solid #2d2d44;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          max-width: 400px;
          padding: 10px 14px;
          background: #0f0f1a;
          border: 2px solid #2d2d44;
          border-radius: 8px;
        }

        .search-box svg {
          color: #6b7280;
          flex-shrink: 0;
        }

        .search-box input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #ffffff;
          font-size: 0.9375rem;
        }

        .search-box input::placeholder {
          color: #6b7280;
        }

        .filters {
          display: flex;
          gap: 12px;
        }

        .filter-select {
          padding: 10px 14px;
          background: #0f0f1a;
          border: 2px solid #2d2d44;
          border-radius: 8px;
          color: #ffffff;
          font-size: 0.875rem;
          cursor: pointer;
        }

        .table-error {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 20px;
          background: rgba(239, 68, 68, 0.1);
          border-bottom: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
        }

        .table-error button {
          padding: 6px 12px;
          background: #ef4444;
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        thead {
          background: #0f0f1a;
        }

        th {
          padding: 14px 16px;
          text-align: left;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid #2d2d44;
          white-space: nowrap;
        }

        th.sortable {
          cursor: pointer;
          user-select: none;
        }

        th.sortable:hover {
          color: #ffffff;
        }

        .sort-icon {
          margin-left: 4px;
          font-size: 0.625rem;
        }

        .sort-icon.neutral {
          opacity: 0.3;
        }

        td {
          padding: 14px 16px;
          font-size: 0.9375rem;
          color: #e5e7eb;
          border-bottom: 1px solid #2d2d44;
        }

        .data-row {
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .data-row:hover {
          background: rgba(16, 185, 129, 0.05);
        }

        .data-row.expanded {
          background: rgba(16, 185, 129, 0.1);
        }

        .expanded-row td {
          padding: 0;
          background: #0f0f1a;
        }

        .cell-content {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .email {
          font-family: monospace;
          font-size: 0.875rem;
        }

        .auth-badge {
          font-size: 0.625rem;
          font-weight: 600;
          text-transform: uppercase;
          padding: 2px 6px;
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border-radius: 4px;
        }

        .quota-cell {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .quota-bar {
          width: 60px;
          height: 6px;
          background: #2d2d44;
          border-radius: 3px;
          overflow: hidden;
        }

        .quota-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        .quota-text {
          font-size: 0.75rem;
          color: #9ca3af;
          min-width: 35px;
        }

        .downloads-cell {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .downloads-count {
          font-weight: 600;
          color: #e5e7eb;
        }

        .verified-badge {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 8px;
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border-radius: 4px;
        }

        .unverified-badge {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 8px;
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          border-radius: 4px;
        }

        .empty-state {
          text-align: center;
          padding: 40px !important;
          color: #6b7280;
        }

        .skeleton-row td {
          padding: 14px 16px;
        }

        .skeleton-cell {
          height: 20px;
          background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }

        .skeleton-cell.short {
          width: 80px;
        }

        .skeleton-cell.tiny {
          width: 40px;
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .table-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-top: 1px solid #2d2d44;
        }

        .pagination-info {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pagination-controls button {
          padding: 8px 16px;
          background: #2d2d44;
          border: 2px solid #3d3d5c;
          border-radius: 6px;
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .pagination-controls button:hover:not(:disabled) {
          background: #3d3d5c;
        }

        .pagination-controls button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .page-indicator {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        @media (max-width: 768px) {
          .table-toolbar {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            max-width: none;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * Teacher Details Panel - Expanded row content
 */
const TeacherDetailsPanel = ({ details, isLoading }) => {
  if (isLoading) {
    return (
      <div className="details-panel">
        <div className="details-loading">Loading details...</div>
        <style>{detailsPanelStyles}</style>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="details-panel">
        <div className="details-error">Failed to load details</div>
        <style>{detailsPanelStyles}</style>
      </div>
    );
  }

  const formatDate = (dateStr, fallback = '-') => {
    if (!dateStr) return fallback;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return fallback;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatNumber = (num) => {
    if (!num) return '0';
    return Number(num).toLocaleString();
  };

  return (
    <div className="details-panel">
      <div className="details-grid">
        {/* Profile Info */}
        <div className="details-section">
          <h4>Profile Information</h4>
          <dl>
            <dt>Email</dt>
            <dd>{details.email}</dd>
            <dt>Name</dt>
            <dd>{details.firstName || details.lastName ? `${details.firstName || ''} ${details.lastName || ''}`.trim() : '-'}</dd>
            <dt>School</dt>
            <dd>{details.schoolName || '-'}</dd>
            <dt>Subject</dt>
            <dd>{details.primarySubject || '-'}</dd>
            <dt>Grade Range</dt>
            <dd>{details.gradeRange || '-'}</dd>
            <dt>Country</dt>
            <dd>{details.country ? `${details.country} (${details.countryCode})` : '-'}</dd>
            <dt>Auth Provider</dt>
            <dd>{details.authProvider}</dd>
            <dt>Email Verified</dt>
            <dd>{details.emailVerified ? 'Yes' : 'No'}</dd>
          </dl>
        </div>

        {/* Subscription Info */}
        <div className="details-section">
          <h4>Subscription</h4>
          <dl>
            <dt>Pricing Tier</dt>
            <dd><TeacherTierBadge tier={details.pricingTier || details.subscriptionTier} /></dd>
            <dt>Plan</dt>
            <dd>{details.subscriptionTier || '-'}</dd>
            <dt>Status</dt>
            <dd><StatusBadge status={details.subscriptionStatus} /></dd>
            <dt>Stripe Customer</dt>
            <dd>{details.stripeCustomerId || '-'}</dd>
            <dt>Trial Ends</dt>
            <dd>{formatDate(details.trialEndsAt)}</dd>
          </dl>
        </div>

        {/* Quota Info */}
        <div className="details-section">
          <h4>Token Quota</h4>
          <dl>
            <dt>Monthly Quota</dt>
            <dd>{formatNumber(details.monthlyTokenQuota)}</dd>
            <dt>Current Usage</dt>
            <dd>{formatNumber(details.currentMonthUsage)}</dd>
            <dt>Usage %</dt>
            <dd>{details.quotaUsedPercent || 0}%</dd>
            <dt>Rolled Over</dt>
            <dd>{formatNumber(details.rolledOverCredits)}</dd>
            <dt>Bonus Credits</dt>
            <dd>{formatNumber(details.bonusCredits)}</dd>
          </dl>
        </div>

        {/* Content Stats */}
        <div className="details-section">
          <h4>Content Created</h4>
          <dl>
            <dt>Content Items</dt>
            <dd>{details.contentCount || 0}</dd>
            <dt>Downloads</dt>
            <dd>{formatNumber(details.downloadsCount || details.exportsCount || 0)}</dd>
            <dt>Rubrics</dt>
            <dd>{details.rubricsCount || 0}</dd>
            <dt>Templates</dt>
            <dd>{details.templatesCount || 0}</dd>
            <dt>Audio Updates</dt>
            <dd>{details.audioUpdatesCount || 0}</dd>
            <dt>Sub Plans</dt>
            <dd>{details.subPlansCount || 0}</dd>
            <dt>IEP Goals</dt>
            <dd>{details.iepGoalsCount || 0}</dd>
            <dt>PPT Downloads</dt>
            <dd>{details.pptxExportsCount || 0}</dd>
            <dt>PDF Downloads</dt>
            <dd>{details.pdfExportsCount || 0}</dd>
          </dl>
        </div>

        {/* Organization */}
        {details.organization && (
          <div className="details-section">
            <h4>Organization</h4>
            <dl>
              <dt>Name</dt>
              <dd>{details.organization.name}</dd>
              <dt>Type</dt>
              <dd>{details.organization.type}</dd>
              <dt>Slug</dt>
              <dd>{details.organization.slug}</dd>
            </dl>
          </div>
        )}

        {/* Account Dates */}
        <div className="details-section">
          <h4>Account Activity</h4>
          <dl>
            <dt>Created</dt>
            <dd>{formatDate(details.createdAt)}</dd>
            <dt>Last Login</dt>
            <dd>{formatDate(details.lastLoginAt, 'Never')}</dd>
          </dl>
        </div>
      </div>

      {/* Recent Content */}
      {details.content && details.content.length > 0 && (
        <div className="recent-section">
          <h4>Recent Content ({details.content.length})</h4>
          <div className="recent-list">
            {details.content.map(item => (
              <div key={item.id} className="recent-item">
                <div className="recent-info">
                  <span className="recent-title">{item.title}</span>
                  <span className="recent-meta">
                    {item.contentType} | {item.subject || 'No subject'} | {item.status}
                  </span>
                </div>
                <div className="recent-date">{formatDate(item.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Token Usage */}
      {details.tokenUsageLogs && details.tokenUsageLogs.length > 0 && (
        <div className="recent-section">
          <h4>Recent Token Usage</h4>
          <div className="token-usage-list">
            {details.tokenUsageLogs.slice(0, 10).map(log => (
              <div key={log.id} className="token-usage-item">
                <span className="operation-badge">{log.operation.replace(/_/g, ' ')}</span>
                <span className="tokens-used">{formatNumber(log.tokensUsed)} tokens</span>
                <span className="model-used">{log.modelUsed}</span>
                <span className="usage-date">{formatDate(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{detailsPanelStyles}</style>
    </div>
  );
};

const detailsPanelStyles = `
  .details-panel {
    padding: 24px;
    background: #0f0f1a;
    border-top: 2px solid #2d2d44;
  }

  .details-loading,
  .details-error {
    text-align: center;
    padding: 20px;
    color: #9ca3af;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 24px;
  }

  .details-section h4 {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0 0 12px 0;
  }

  .details-section dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 16px;
  }

  .details-section dt {
    font-size: 0.8125rem;
    color: #6b7280;
  }

  .details-section dd {
    margin: 0;
    font-size: 0.875rem;
    color: #e5e7eb;
  }

  .recent-section {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #2d2d44;
  }

  .recent-section h4 {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0 0 12px 0;
  }

  .recent-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .recent-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 12px;
    background: #1a1a2e;
    border: 1px solid #2d2d44;
    border-radius: 6px;
  }

  .recent-info {
    display: flex;
    flex-direction: column;
  }

  .recent-title {
    font-size: 0.875rem;
    font-weight: 500;
    color: #ffffff;
  }

  .recent-meta {
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 2px;
  }

  .recent-date {
    font-size: 0.75rem;
    color: #9ca3af;
  }

  .token-usage-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .token-usage-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    background: #1a1a2e;
    border: 1px solid #2d2d44;
    border-radius: 6px;
    font-size: 0.8125rem;
  }

  .operation-badge {
    padding: 2px 8px;
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    border-radius: 4px;
    font-weight: 500;
    text-transform: capitalize;
    font-size: 0.75rem;
  }

  .tokens-used {
    color: #e5e7eb;
    font-weight: 500;
  }

  .model-used {
    color: #6b7280;
    font-family: monospace;
    font-size: 0.75rem;
  }

  .usage-date {
    margin-left: auto;
    color: #9ca3af;
    font-size: 0.75rem;
  }

  @media (max-width: 1200px) {
    .details-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 768px) {
    .details-grid {
      grid-template-columns: 1fr;
    }
  }
`;

/**
 * Teacher Tier Badge Component
 */
const TeacherTierBadge = ({ tier }) => {
  const normalized = String(tier || '').toUpperCase();
  const tiers = {
    GENERATE: { label: 'Generate', bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' },
    DOWNLOAD: { label: 'Download', bg: 'rgba(245, 158, 11, 0.2)', text: '#f59e0b' },
    SUBSCRIBED: { label: 'Subscribed', bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
    FREE: { label: 'Generate', bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' },
    BASIC: { label: 'Subscribed', bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
    PROFESSIONAL: { label: 'Subscribed', bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
  };
  const style = tiers[normalized] || tiers.FREE;

  return (
    <span
      className="tier-badge"
      style={{ background: style.bg, color: style.text }}
    >
      {style.label}
      <style>{`
        .tier-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
      `}</style>
    </span>
  );
};

/**
 * Status Badge Component
 */
const StatusBadge = ({ status }) => {
  const colors = {
    ACTIVE: { bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
    CANCELLED: { bg: 'rgba(239, 68, 68, 0.2)', text: '#ef4444' },
    EXPIRED: { bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' },
    PAST_DUE: { bg: 'rgba(245, 158, 11, 0.2)', text: '#f59e0b' },
  };
  const style = colors[status] || colors.ACTIVE;

  return (
    <span
      className="status-badge"
      style={{ background: style.bg, color: style.text }}
    >
      {status?.replace('_', ' ') || 'ACTIVE'}
      <style>{`
        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }
      `}</style>
    </span>
  );
};

/**
 * Search Icon
 */
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default TeachersTable;
