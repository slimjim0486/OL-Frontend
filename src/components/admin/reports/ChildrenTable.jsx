import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';

/**
 * ChildrenTable - Paginated table of all children
 * Features: Search, sorting, filtering, expandable rows for details
 */
const ChildrenTable = () => {
  const [children, setChildren] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters and sorting
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [curriculumFilter, setCurriculumFilter] = useState('');

  // Expanded row for details
  const [expandedId, setExpandedId] = useState(null);
  const [expandedDetails, setExpandedDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch children
  const fetchChildren = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminAPI.getChildren({
        page: pagination.page,
        limit: pagination.limit,
        search: searchDebounced,
        sortBy,
        sortOrder,
        curriculumType: curriculumFilter,
      });

      if (response?.data) {
        setChildren(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.pagination?.total || 0,
          totalPages: response.pagination?.totalPages || 0,
        }));
      }
    } catch (err) {
      console.error('Failed to fetch children:', err);
      setError(err.message || 'Failed to load children');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, searchDebounced, sortBy, sortOrder, curriculumFilter]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [searchDebounced, curriculumFilter]);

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
  const handleRowClick = async (childId) => {
    if (expandedId === childId) {
      setExpandedId(null);
      setExpandedDetails(null);
      return;
    }

    setExpandedId(childId);
    setIsLoadingDetails(true);

    try {
      const response = await adminAPI.getChildDetails(childId);
      if (response?.data) {
        setExpandedDetails(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch child details:', err);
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
            placeholder="Search by name, parent email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters">
          <select
            value={curriculumFilter}
            onChange={(e) => setCurriculumFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Curricula</option>
            <option value="BRITISH">British</option>
            <option value="AMERICAN">American</option>
            <option value="INDIAN_CBSE">Indian CBSE</option>
            <option value="INDIAN_ICSE">Indian ICSE</option>
            <option value="IB">IB</option>
            <option value="ARABIC">Arabic</option>
          </select>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="table-error">
          <span>{error}</span>
          <button onClick={fetchChildren}>Retry</button>
        </div>
      )}

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('displayName')}>
                Name <SortIcon field="displayName" />
              </th>
              <th>Age</th>
              <th>Parent</th>
              <th className="sortable" onClick={() => handleSort('gradeLevel')}>
                Grade <SortIcon field="gradeLevel" />
              </th>
              <th className="sortable" onClick={() => handleSort('curriculumType')}>
                Curriculum <SortIcon field="curriculumType" />
              </th>
              <th>Lessons</th>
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
                  <td><div className="skeleton-cell tiny" /></td>
                  <td><div className="skeleton-cell" /></td>
                  <td><div className="skeleton-cell tiny" /></td>
                  <td><div className="skeleton-cell short" /></td>
                  <td><div className="skeleton-cell tiny" /></td>
                  <td><div className="skeleton-cell short" /></td>
                </tr>
              ))
            ) : children.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No children found
                </td>
              </tr>
            ) : (
              children.map(child => (
                <React.Fragment key={child.id}>
                  <tr
                    className={`data-row ${expandedId === child.id ? 'expanded' : ''}`}
                    onClick={() => handleRowClick(child.id)}
                  >
                    <td>
                      <div className="cell-with-avatar">
                        <div className="avatar" style={{ background: getAvatarColor(child.ageGroup) }}>
                          {child.avatarUrl ? (
                            <img src={child.avatarUrl} alt={child.displayName} />
                          ) : (
                            <span>{child.displayName?.charAt(0)}</span>
                          )}
                        </div>
                        <span>{child.displayName}</span>
                      </div>
                    </td>
                    <td>{child.age}</td>
                    <td>
                      <span className="parent-email">{child.parent?.email || '-'}</span>
                    </td>
                    <td>{child.gradeLevel || '-'}</td>
                    <td>
                      <CurriculumBadge curriculum={child.curriculumType} />
                    </td>
                    <td>{child.lessonsCount || 0}</td>
                    <td>{formatDate(child.createdAt)}</td>
                  </tr>
                  {expandedId === child.id && (
                    <tr className="expanded-row">
                      <td colSpan="7">
                        <ChildDetailsPanel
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
          background: rgba(139, 92, 246, 0.05);
        }

        .data-row.expanded {
          background: rgba(139, 92, 246, 0.1);
        }

        .expanded-row td {
          padding: 0;
          background: #0f0f1a;
        }

        .cell-with-avatar {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 0.875rem;
          overflow: hidden;
          flex-shrink: 0;
        }

        .avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .parent-email {
          font-family: monospace;
          font-size: 0.8125rem;
          color: #9ca3af;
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
 * Child Details Panel - Expanded row content
 */
const ChildDetailsPanel = ({ details, isLoading }) => {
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
    });
  };

  return (
    <div className="details-panel">
      <div className="details-grid">
        {/* Profile Info */}
        <div className="details-section">
          <h4>Profile Information</h4>
          <dl>
            <dt>Display Name</dt>
            <dd>{details.displayName}</dd>
            <dt>Age</dt>
            <dd>{details.age} years old</dd>
            <dt>Age Group</dt>
            <dd>{details.ageGroup === 'YOUNG' ? 'Young (4-7)' : 'Older (8-12)'}</dd>
            <dt>Grade Level</dt>
            <dd>{details.gradeLevel || '-'}</dd>
            <dt>Curriculum</dt>
            <dd><CurriculumBadge curriculum={details.curriculumType} /></dd>
            <dt>Learning Style</dt>
            <dd>{details.learningStyle || '-'}</dd>
            <dt>Language</dt>
            <dd>{details.preferredLanguage?.toUpperCase() || 'EN'}</dd>
          </dl>
        </div>

        {/* Parent Info */}
        <div className="details-section">
          <h4>Parent</h4>
          <dl>
            <dt>Email</dt>
            <dd>{details.parent?.email || '-'}</dd>
            <dt>Name</dt>
            <dd>{details.parent?.firstName || details.parent?.lastName ? `${details.parent?.firstName || ''} ${details.parent?.lastName || ''}`.trim() : '-'}</dd>
            <dt>Subscription</dt>
            <dd><TierBadge tier={details.parent?.subscriptionTier} /></dd>
          </dl>
        </div>

        {/* Progress Stats */}
        <div className="details-section">
          <h4>Progress</h4>
          <dl>
            <dt>Level</dt>
            <dd>{details.progress?.level || 1}</dd>
            <dt>Total XP</dt>
            <dd>{details.progress?.totalXP?.toLocaleString() || 0}</dd>
            <dt>Lessons Completed</dt>
            <dd>{details.progress?.lessonsCompleted || 0}</dd>
            <dt>Current Streak</dt>
            <dd>{details.streak?.current || 0} days</dd>
            <dt>Longest Streak</dt>
            <dd>{details.streak?.longest || 0} days</dd>
          </dl>
        </div>

        {/* Activity Stats */}
        <div className="details-section">
          <h4>Activity Summary</h4>
          <dl>
            <dt>Total Lessons</dt>
            <dd>{details.lessonsCount || 0}</dd>
            <dt>Flashcard Decks</dt>
            <dd>{details.flashcardDecksCount || 0}</dd>
            <dt>Badges Earned</dt>
            <dd>{details.badgesCount || 0}</dd>
            <dt>Chat Messages</dt>
            <dd>{details.chatMessagesCount || 0}</dd>
            <dt>Last Active</dt>
            <dd>{formatDate(details.lastActiveAt)}</dd>
            <dt>Joined</dt>
            <dd>{formatDate(details.createdAt)}</dd>
          </dl>
        </div>
      </div>

      {/* Recent Lessons */}
      {details.lessons && details.lessons.length > 0 && (
        <div className="recent-section">
          <h4>Recent Lessons</h4>
          <div className="recent-list">
            {details.lessons.map(lesson => (
              <div key={lesson.id} className="recent-item">
                <div className="recent-info">
                  <span className="recent-title">{lesson.title}</span>
                  <span className="recent-meta">
                    {lesson.subject || 'No subject'} | {lesson.percentComplete}% complete
                  </span>
                </div>
                <div className="recent-date">{formatDate(lesson.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Badges */}
      {details.earnedBadges && details.earnedBadges.length > 0 && (
        <div className="recent-section">
          <h4>Recent Badges</h4>
          <div className="badges-list">
            {details.earnedBadges.map(earned => (
              <div key={earned.id} className="badge-item">
                <span className="badge-icon">{earned.badge?.icon || '🏆'}</span>
                <span className="badge-name">{earned.badge?.name}</span>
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
    grid-template-columns: repeat(4, 1fr);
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

  .badges-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .badge-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    background: rgba(139, 92, 246, 0.1);
    border: 1px solid rgba(139, 92, 246, 0.3);
    border-radius: 6px;
  }

  .badge-icon {
    font-size: 1rem;
  }

  .badge-name {
    font-size: 0.8125rem;
    color: #e5e7eb;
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
 * Helper to get avatar color based on age group
 */
const getAvatarColor = (ageGroup) => {
  return ageGroup === 'YOUNG'
    ? 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)'
    : 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)';
};

/**
 * Curriculum Badge Component
 */
const CurriculumBadge = ({ curriculum }) => {
  const colors = {
    BRITISH: { bg: 'rgba(59, 130, 246, 0.2)', text: '#3b82f6' },
    AMERICAN: { bg: 'rgba(16, 185, 129, 0.2)', text: '#10b981' },
    INDIAN_CBSE: { bg: 'rgba(245, 158, 11, 0.2)', text: '#f59e0b' },
    INDIAN_ICSE: { bg: 'rgba(245, 158, 11, 0.2)', text: '#f59e0b' },
    IB: { bg: 'rgba(139, 92, 246, 0.2)', text: '#8b5cf6' },
    ARABIC: { bg: 'rgba(236, 72, 153, 0.2)', text: '#ec4899' },
  };
  const style = colors[curriculum] || { bg: 'rgba(107, 114, 128, 0.2)', text: '#9ca3af' };

  return (
    <span
      className="curriculum-badge"
      style={{ background: style.bg, color: style.text }}
    >
      {curriculum?.replace('_', ' ') || 'None'}
      <style>{`
        .curriculum-badge {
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
 * Search Icon
 */
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default ChildrenTable;
