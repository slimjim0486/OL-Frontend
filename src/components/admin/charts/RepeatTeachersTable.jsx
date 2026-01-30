import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';

/**
 * RepeatTeachersTable - Shows engaged/repeat teachers with engagement metrics
 * Features: Summary cards, filterable table, engagement tiers
 */
const DEFAULT_REPEAT_CRITERIA = {
  minDays: 2,
  minEvents: 1,
  minContent: 1,
  limit: 500,
  includeAll: true,
  allLimit: 2000,
};

const RepeatTeachersTable = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [minDays, setMinDays] = useState(0);
  const [tierFilter, setTierFilter] = useState('all');
  const [sortBy, setSortBy] = useState('distinctUsageDays');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedCard, setSelectedCard] = useState(null); // Track which card is selected

  // Fetch data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminAPI.getTeacherRepeatUsers({
        minDays: DEFAULT_REPEAT_CRITERIA.minDays, // Keep summary consistent with "repeat" definition
        minEvents: DEFAULT_REPEAT_CRITERIA.minEvents,
        minContent: DEFAULT_REPEAT_CRITERIA.minContent,
        limit: DEFAULT_REPEAT_CRITERIA.limit,
        includeAll: DEFAULT_REPEAT_CRITERIA.includeAll,
        allLimit: DEFAULT_REPEAT_CRITERIA.allLimit,
      });

      if (response?.data) {
        setData(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch repeat teachers:', err);
      setError(err.message || 'Failed to load repeat teachers');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const matchesRepeatCriteria = (teacher) => (
    teacher.distinctUsageDays >= DEFAULT_REPEAT_CRITERIA.minDays ||
    teacher.totalUsageEvents >= DEFAULT_REPEAT_CRITERIA.minEvents ||
    teacher.contentCreated >= DEFAULT_REPEAT_CRITERIA.minContent
  );

  const allTeachers = data?.allTeachers || data?.teachers || [];
  const repeatTeachers = data?.teachers || allTeachers.filter(matchesRepeatCriteria);
  const isRepeatView = selectedCard === 'repeat' || selectedCard === null;
  const baseTeachers = isRepeatView ? repeatTeachers : allTeachers;

  // Filter and sort teachers
  const filteredTeachers = baseTeachers
    ?.filter(t => {
      // Filter by minimum days
      if (minDays > 0 && t.distinctUsageDays < minDays) return false;
      // Filter by engagement tier
      if (tierFilter !== 'all') {
        if (tierFilter === 'one-time') {
          if (!(t.engagementTier === 'light' || t.engagementTier === 'one-time')) return false;
        } else if (t.engagementTier !== tierFilter) {
          return false;
        }
      }
      return true;
    })
    ?.sort((a, b) => {
      const multiplier = sortOrder === 'desc' ? -1 : 1;
      if (sortBy === 'email') {
        return multiplier * a.email.localeCompare(b.email);
      }
      return multiplier * ((a[sortBy] || 0) - (b[sortBy] || 0));
    }) || [];

  // Handle sorting
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Handle card click to filter
  const handleCardClick = (cardType) => {
    if (selectedCard === cardType) {
      // Clicking the same card again resets filters
      setSelectedCard(null);
      setMinDays(0);
      setTierFilter('all');
    } else {
      setSelectedCard(cardType);
      switch (cardType) {
        case 'repeat':
          setMinDays(0);
          setTierFilter('all');
          break;
        case 'super':
          setMinDays(1);
          setTierFilter('super');
          break;
        case 'regular':
          setMinDays(1);
          setTierFilter('regular');
          break;
        case 'one-time':
          setTierFilter('one-time');
          setMinDays(0);
          break;
        default:
          break;
      }
    }
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Format number
  const formatNumber = (num) => {
    if (!num) return '0';
    return Number(num).toLocaleString();
  };

  // Sort indicator
  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <span className="sort-icon neutral">↕</span>;
    return sortOrder === 'asc' ? (
      <span className="sort-icon asc">▲</span>
    ) : (
      <span className="sort-icon desc">▼</span>
    );
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="repeat-teachers-card">
        <div className="card-header">
          <h3>Repeat Teachers</h3>
        </div>
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading engagement data...</span>
        </div>
        <style>{styles}</style>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="repeat-teachers-card">
        <div className="card-header">
          <h3>Repeat Teachers</h3>
        </div>
        <div className="error-state">
          <span>{error}</span>
          <button onClick={fetchData}>Retry</button>
        </div>
        <style>{styles}</style>
      </div>
    );
  }

  const summary = data?.summary || {};
  const totalBaseCount = isRepeatView
    ? (summary.repeatTeachers ?? repeatTeachers.length)
    : (summary.totalTeachers ?? allTeachers.length);

  return (
    <div className="repeat-teachers-card">
      {/* Header */}
      <div className="card-header">
        <div className="header-left">
          <h3>Repeat Teachers</h3>
          <span className="subtitle">Teachers who returned to use the platform multiple times</span>
        </div>
        <button className="refresh-btn" onClick={fetchData}>
          <RefreshIcon />
        </button>
      </div>

      {/* Summary Stats - Clickable Cards */}
      <div className="summary-grid">
        <div
          className={`summary-card highlight clickable ${selectedCard === 'repeat' ? 'selected' : ''}`}
          onClick={() => handleCardClick('repeat')}
          title="Click to filter table"
        >
          <div className="summary-value">{summary.repeatTeachers || 0}</div>
          <div className="summary-label">Repeat Users</div>
          <div className="summary-detail">{summary.repeatRate || 0}% of total</div>
        </div>
        <div
          className={`summary-card super clickable ${selectedCard === 'super' ? 'selected' : ''}`}
          onClick={() => handleCardClick('super')}
          title="Click to show super users only"
        >
          <div className="summary-icon">🔥</div>
          <div className="summary-value">{summary.superUsers || 0}</div>
          <div className="summary-label">Super Users</div>
          <div className="summary-detail">5+ days active</div>
        </div>
        <div
          className={`summary-card regular clickable ${selectedCard === 'regular' ? 'selected' : ''}`}
          onClick={() => handleCardClick('regular')}
          title="Click to show regular users only"
        >
          <div className="summary-icon">⭐</div>
          <div className="summary-value">{summary.regularUsers || 0}</div>
          <div className="summary-label">Regular Users</div>
          <div className="summary-detail">2-4 days active</div>
        </div>
        <div
          className={`summary-card one-time clickable ${selectedCard === 'one-time' ? 'selected' : ''}`}
          onClick={() => handleCardClick('one-time')}
          title="Click to show one-time users only"
        >
          <div className="summary-icon">👤</div>
          <div className="summary-value">{summary.oneTimeUsers || 0}</div>
          <div className="summary-label">One-time Users</div>
          <div className="summary-detail">Single use</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          <label>Min Days Active:</label>
          <select value={minDays} onChange={(e) => { setMinDays(Number(e.target.value)); setSelectedCard(null); }}>
            <option value={0}>0+ days</option>
            <option value={1}>1+ days</option>
            <option value={2}>2+ days</option>
            <option value={3}>3+ days</option>
            <option value={5}>5+ days</option>
            <option value={7}>7+ days</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Engagement Tier:</label>
          <select value={tierFilter} onChange={(e) => { setTierFilter(e.target.value); setSelectedCard(null); }}>
            <option value="all">All Tiers</option>
            <option value="super">Super Users</option>
            <option value="regular">Regular Users</option>
            <option value="light">Light Users</option>
            <option value="one-time">One-time Users</option>
          </select>
        </div>
        <div className="results-info">
          {selectedCard && (
            <button
              className="clear-filter-btn"
              onClick={() => { setSelectedCard(null); setMinDays(0); setTierFilter('all'); }}
            >
              Clear filter
            </button>
          )}
          <span className="results-count">
            Showing {filteredTeachers.length} of {totalBaseCount || filteredTeachers.length} teachers
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('email')}>
                Teacher <SortIcon field="email" />
              </th>
              <th className="sortable center" onClick={() => handleSort('distinctUsageDays')}>
                Days Active <SortIcon field="distinctUsageDays" />
              </th>
              <th className="sortable center" onClick={() => handleSort('totalUsageEvents')}>
                Usage Events <SortIcon field="totalUsageEvents" />
              </th>
              <th className="sortable center" onClick={() => handleSort('totalTokensUsed')}>
                Tokens Used <SortIcon field="totalTokensUsed" />
              </th>
              <th className="sortable center" onClick={() => handleSort('contentCreated')}>
                Content <SortIcon field="contentCreated" />
              </th>
              <th>Tier</th>
              <th className="sortable" onClick={() => handleSort('daysSinceLastUsage')}>
                Last Active <SortIcon field="daysSinceLastUsage" />
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTeachers.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No teachers match the current filters
                </td>
              </tr>
            ) : (
              filteredTeachers.map(teacher => (
                <tr key={teacher.id} className="data-row">
                  <td>
                    <div className="teacher-info">
                      <span className="teacher-email">{teacher.email}</span>
                      {teacher.firstName && (
                        <span className="teacher-name">
                          {teacher.firstName} {teacher.lastName || ''}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="center">
                    <span className="days-badge" data-days={teacher.distinctUsageDays}>
                      {teacher.distinctUsageDays}
                    </span>
                  </td>
                  <td className="center">{teacher.totalUsageEvents}</td>
                  <td className="center">{formatNumber(teacher.totalTokensUsed)}</td>
                  <td className="center">{teacher.contentCreated}</td>
                  <td>
                    <EngagementTierBadge tier={teacher.engagementTier} />
                  </td>
                  <td>
                    {teacher.daysSinceLastUsage !== null ? (
                      <span className={`last-active ${teacher.daysSinceLastUsage <= 7 ? 'recent' : teacher.daysSinceLastUsage <= 30 ? 'moderate' : 'old'}`}>
                        {teacher.daysSinceLastUsage === 0 ? 'Today' :
                          teacher.daysSinceLastUsage === 1 ? 'Yesterday' :
                            `${teacher.daysSinceLastUsage}d ago`}
                      </span>
                    ) : (
                      <span className="last-active old">Never</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style>{styles}</style>
    </div>
  );
};

/**
 * Engagement Tier Badge Component
 */
const EngagementTierBadge = ({ tier }) => {
  const config = {
    super: { label: 'Super', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.2)' },
    regular: { label: 'Regular', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.2)' },
    light: { label: 'Light', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.2)' },
    'one-time': { label: 'One-time', color: '#9ca3af', bg: 'rgba(156, 163, 175, 0.2)' },
  };
  const style = config[tier] || config.light;

  return (
    <span
      className="engagement-badge"
      style={{ background: style.bg, color: style.color }}
    >
      {style.label}
    </span>
  );
};

/**
 * Refresh Icon
 */
const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6" />
    <path d="M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const styles = `
  .repeat-teachers-card {
    background: #1a1a2e;
    border: 2px solid #2d2d44;
    border-radius: 12px;
    overflow: hidden;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 24px;
    border-bottom: 1px solid #2d2d44;
  }

  .header-left h3 {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 600;
    color: #ffffff;
  }

  .header-left .subtitle {
    font-size: 0.8125rem;
    color: #6b7280;
    margin-top: 4px;
  }

  .refresh-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    background: #2d2d44;
    border: 1px solid #3d3d5c;
    border-radius: 8px;
    color: #9ca3af;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .refresh-btn:hover {
    background: #3d3d5c;
    color: #ffffff;
  }

  /* Summary Grid */
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    padding: 20px 24px 28px 24px;
    border-bottom: 1px solid #2d2d44;
  }

  .summary-card {
    padding: 16px;
    background: #0f0f1a;
    border: 1px solid #2d2d44;
    border-radius: 10px;
    text-align: center;
  }

  .summary-card.clickable {
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
  }

  .summary-card.clickable:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .summary-card.clickable:active {
    transform: translateY(0);
  }

  .summary-card.clickable.selected {
    border-width: 2px;
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  }

  .summary-card.clickable::after {
    content: 'Click to filter';
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%) translateY(100%);
    font-size: 0.625rem;
    color: #6b7280;
    opacity: 0;
    transition: opacity 0.2s ease;
    white-space: nowrap;
    pointer-events: none;
  }

  .summary-card.clickable:hover::after {
    opacity: 1;
  }

  .summary-card.clickable.selected::after {
    content: 'Click to clear filter';
  }

  .summary-card.highlight {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05));
    border-color: rgba(16, 185, 129, 0.3);
  }

  .summary-card.highlight.clickable:hover,
  .summary-card.highlight.clickable.selected {
    border-color: rgba(16, 185, 129, 0.7);
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0.1));
  }

  .summary-card.super {
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05));
    border-color: rgba(245, 158, 11, 0.3);
  }

  .summary-card.super.clickable:hover,
  .summary-card.super.clickable.selected {
    border-color: rgba(245, 158, 11, 0.7);
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(245, 158, 11, 0.1));
  }

  .summary-card.regular {
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05));
    border-color: rgba(59, 130, 246, 0.3);
  }

  .summary-card.regular.clickable:hover,
  .summary-card.regular.clickable.selected {
    border-color: rgba(59, 130, 246, 0.7);
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(59, 130, 246, 0.1));
  }

  .summary-card.one-time {
    background: rgba(107, 114, 128, 0.1);
    border-color: rgba(107, 114, 128, 0.3);
  }

  .summary-card.one-time.clickable:hover,
  .summary-card.one-time.clickable.selected {
    border-color: rgba(107, 114, 128, 0.7);
    background: rgba(107, 114, 128, 0.2);
  }

  .summary-icon {
    font-size: 1.5rem;
    margin-bottom: 4px;
  }

  .summary-value {
    font-size: 2rem;
    font-weight: 700;
    color: #ffffff;
    line-height: 1;
  }

  .summary-card.highlight .summary-value {
    color: #10b981;
  }

  .summary-card.super .summary-value {
    color: #f59e0b;
  }

  .summary-card.regular .summary-value {
    color: #3b82f6;
  }

  .summary-label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #9ca3af;
    margin-top: 4px;
  }

  .summary-detail {
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 2px;
  }

  /* Filters */
  .filters-bar {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 16px 24px;
    border-bottom: 1px solid #2d2d44;
    background: rgba(15, 15, 26, 0.5);
  }

  .filter-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-group label {
    font-size: 0.8125rem;
    color: #9ca3af;
  }

  .filter-group select {
    padding: 8px 12px;
    background: #0f0f1a;
    border: 1px solid #2d2d44;
    border-radius: 6px;
    color: #ffffff;
    font-size: 0.875rem;
    cursor: pointer;
  }

  .results-info {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: auto;
  }

  .results-count {
    font-size: 0.8125rem;
    color: #6b7280;
  }

  .clear-filter-btn {
    padding: 6px 12px;
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 6px;
    color: #ef4444;
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .clear-filter-btn:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.5);
  }

  /* Table */
  .table-wrapper {
    overflow-x: auto;
    max-height: 500px;
    overflow-y: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  thead {
    position: sticky;
    top: 0;
    background: #0f0f1a;
    z-index: 1;
  }

  th {
    padding: 14px 16px;
    text-align: left;
    font-size: 0.75rem;
    font-weight: 600;
    color: #9ca3af;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 2px solid #2d2d44;
    white-space: nowrap;
  }

  th.center {
    text-align: center;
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
    padding: 12px 16px;
    font-size: 0.875rem;
    color: #e5e7eb;
    border-bottom: 1px solid #2d2d44;
  }

  td.center {
    text-align: center;
  }

  .data-row {
    transition: background 0.15s ease;
  }

  .data-row:hover {
    background: rgba(16, 185, 129, 0.05);
  }

  .teacher-info {
    display: flex;
    flex-direction: column;
  }

  .teacher-email {
    font-family: monospace;
    font-size: 0.8125rem;
    color: #ffffff;
  }

  .teacher-name {
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 2px;
  }

  .days-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    padding: 4px 8px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 0.8125rem;
  }

  .days-badge[data-days="1"],
  .days-badge[data-days="2"] {
    background: rgba(107, 114, 128, 0.2);
    color: #9ca3af;
  }

  .days-badge[data-days="3"],
  .days-badge[data-days="4"] {
    background: rgba(59, 130, 246, 0.2);
    color: #3b82f6;
  }

  .days-badge[data-days="5"],
  .days-badge[data-days="6"],
  .days-badge[data-days="7"],
  .days-badge[data-days="8"],
  .days-badge[data-days="9"] {
    background: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
  }

  .days-badge:not([data-days="1"]):not([data-days="2"]):not([data-days="3"]):not([data-days="4"]):not([data-days="5"]):not([data-days="6"]):not([data-days="7"]):not([data-days="8"]):not([data-days="9"]) {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
  }

  .engagement-badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .last-active {
    font-size: 0.8125rem;
  }

  .last-active.recent {
    color: #10b981;
  }

  .last-active.moderate {
    color: #f59e0b;
  }

  .last-active.old {
    color: #ef4444;
  }

  .empty-state {
    text-align: center;
    padding: 40px !important;
    color: #6b7280;
  }

  /* Loading & Error States */
  .loading-state,
  .error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    gap: 16px;
    color: #9ca3af;
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #2d2d44;
    border-top-color: #10b981;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .error-state {
    color: #ef4444;
  }

  .error-state button {
    padding: 8px 16px;
    background: #ef4444;
    border: none;
    border-radius: 6px;
    color: white;
    cursor: pointer;
  }

  /* Responsive */
  @media (max-width: 1024px) {
    .summary-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 768px) {
    .summary-grid {
      grid-template-columns: 1fr;
    }

    .filters-bar {
      flex-direction: column;
      align-items: flex-start;
    }

    .results-info {
      margin-left: 0;
      width: 100%;
      justify-content: space-between;
    }
  }
`;

export default RepeatTeachersTable;
