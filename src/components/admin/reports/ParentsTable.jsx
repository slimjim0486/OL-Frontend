import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';

/**
 * ParentsTable - Paginated table of all parents
 * Features: Search, sorting, filtering, expandable rows for details
 */
const ParentsTable = () => {
  const [parents, setParents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters and sorting
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [tierFilter, setTierFilter] = useState('');

  // Expanded row for details
  const [expandedId, setExpandedId] = useState(null);
  const [expandedDetails, setExpandedDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch parents
  const fetchParents = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminAPI.getParents({
        page: pagination.page,
        limit: pagination.limit,
        search: searchDebounced,
        sortBy,
        sortOrder,
        subscriptionTier: tierFilter,
      });

      if (response?.data) {
        setParents(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || 0,
          totalPages: response.pagination?.totalPages || 0,
        }));
      }
    } catch (err) {
      console.error('Failed to fetch parents:', err);
      setError(err.message || 'Failed to load parents');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, searchDebounced, sortBy, sortOrder, tierFilter]);

  useEffect(() => {
    fetchParents();
  }, [fetchParents]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchDebounced, tierFilter]);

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
  const handleRowClick = async (parentId) => {
    if (expandedId === parentId) {
      setExpandedId(null);
      setExpandedDetails(null);
      return;
    }

    setExpandedId(parentId);
    setIsLoadingDetails(true);

    try {
      const response = await adminAPI.getParentDetails(parentId);
      if (response?.data) {
        setExpandedDetails(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch parent details:', err);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  // Pagination handlers
  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
            placeholder="Search by email, name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Tiers</option>
            <option value="FREE">Free</option>
            <option value="FAMILY">Family</option>
            <option value="FAMILY_PLUS">Family Plus</option>
          </select>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="table-error">
          <span>{error}</span>
          <button onClick={fetchParents}>Retry</button>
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
              <th className="sortable" onClick={() => handleSort('subscriptionTier')}>
                Subscription <SortIcon field="subscriptionTier" />
              </th>
              <th className="sortable" onClick={() => handleSort('subscriptionStatus')}>
                Status <SortIcon field="subscriptionStatus" />
              </th>
              <th>Children</th>
              <th className="sortable" onClick={() => handleSort('createdAt')}>
                Joined <SortIcon field="createdAt" />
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
                  <td><div className="skeleton-cell short" /></td>
                </tr>
              ))
            ) : parents.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  No parents found
                </td>
              </tr>
            ) : (
              parents.map(parent => (
                <React.Fragment key={parent.id}>
                  <tr
                    className={`data-row ${expandedId === parent.id ? 'expanded' : ''}`}
                    onClick={() => handleRowClick(parent.id)}
                  >
                    <td>
                      <div className="cell-content">
                        <span className="email">{parent.email}</span>
                        {parent.authProvider !== 'email' && (
                          <span className="auth-badge">{parent.authProvider}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {parent.firstName || parent.lastName
                        ? `${parent.firstName || ''} ${parent.lastName || ''}`.trim()
                        : '-'}
                    </td>
                    <td>
                      <TierBadge tier={parent.subscriptionTier} />
                    </td>
                    <td>
                      <StatusBadge status={parent.subscriptionStatus} />
                    </td>
                    <td>{parent.childrenCount}</td>
                    <td>{formatDate(parent.createdAt)}</td>
                  </tr>
                  {expandedId === parent.id && (
                    <tr className="expanded-row">
                      <td colSpan="6">
                        <ParentDetailsPanel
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
          background: rgba(59, 130, 246, 0.05);
        }

        .data-row.expanded {
          background: rgba(59, 130, 246, 0.1);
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
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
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
 * Parent Details Panel - Expanded row content
 */
const ParentDetailsPanel = ({ details, isLoading }) => {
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

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
            <dt>Phone</dt>
            <dd>{details.phone || '-'}</dd>
            <dt>Country</dt>
            <dd>{details.country || '-'}</dd>
            <dt>Auth Provider</dt>
            <dd>{details.authProvider}</dd>
            <dt>Email Verified</dt>
            <dd>{details.emailVerified ? 'Yes' : 'No'}</dd>
            <dt>Language</dt>
            <dd>{details.preferredLanguage?.toUpperCase() || 'EN'}</dd>
          </dl>
        </div>

        {/* Subscription Info */}
        <div className="details-section">
          <h4>Subscription</h4>
          <dl>
            <dt>Tier</dt>
            <dd><TierBadge tier={details.subscriptionTier} /></dd>
            <dt>Status</dt>
            <dd><StatusBadge status={details.subscriptionStatus} /></dd>
            <dt>Stripe Customer</dt>
            <dd>{details.stripeCustomerId || '-'}</dd>
            <dt>Trial Ends</dt>
            <dd>{formatDate(details.trialEndsAt)}</dd>
            <dt>Expires</dt>
            <dd>{formatDate(details.subscriptionExpiresAt)}</dd>
          </dl>
        </div>

        {/* Account Dates */}
        <div className="details-section">
          <h4>Account Activity</h4>
          <dl>
            <dt>Created</dt>
            <dd>{formatDate(details.createdAt)}</dd>
            <dt>Last Login</dt>
            <dd>{formatDate(details.lastLoginAt)}</dd>
          </dl>
        </div>
      </div>

      {/* Children List */}
      {details.children && details.children.length > 0 && (
        <div className="children-section">
          <h4>Children ({details.children.length})</h4>
          <div className="children-list">
            {details.children.map(child => (
              <div key={child.id} className="child-card">
                <div className="child-avatar">
                  {child.avatarUrl ? (
                    <img src={child.avatarUrl} alt={child.displayName} />
                  ) : (
                    <span>{child.displayName?.charAt(0)}</span>
                  )}
                </div>
                <div className="child-info">
                  <div className="child-name">{child.displayName}</div>
                  <div className="child-meta">
                    Age {child.age} | Grade {child.gradeLevel || '-'} | {child.curriculumType || 'No curriculum'}
                  </div>
                </div>
                <div className="child-stats">
                  <span>{child.lessonsCount} lessons</span>
                </div>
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

  .children-section h4 {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0 0 12px 0;
  }

  .children-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 12px;
  }

  .child-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #1a1a2e;
    border: 2px solid #2d2d44;
    border-radius: 8px;
  }

  .child-avatar {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
    overflow: hidden;
    flex-shrink: 0;
  }

  .child-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .child-info {
    flex: 1;
    min-width: 0;
  }

  .child-name {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #ffffff;
  }

  .child-meta {
    font-size: 0.75rem;
    color: #9ca3af;
    margin-top: 2px;
  }

  .child-stats {
    font-size: 0.75rem;
    color: #6b7280;
    text-align: right;
  }

  @media (max-width: 1024px) {
    .details-grid {
      grid-template-columns: 1fr;
    }
  }
`;

/**
 * Tier Badge Component
 */
const TierBadge = ({ tier }) => {
  const colors = {
    FREE: { bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' },
    FAMILY: { bg: 'rgba(59, 130, 246, 0.2)', text: '#3b82f6' },
    FAMILY_PLUS: { bg: 'rgba(139, 92, 246, 0.2)', text: '#8b5cf6' },
    ANNUAL: { bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
  };
  const style = colors[tier] || colors.FREE;

  return (
    <span
      className="tier-badge"
      style={{ background: style.bg, color: style.text }}
    >
      {tier?.replace('_', ' ') || 'FREE'}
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

export default ParentsTable;
