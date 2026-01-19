import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api/adminAPI';
import ParentsTable from '../../components/admin/reports/ParentsTable';
import ChildrenTable from '../../components/admin/reports/ChildrenTable';
import TeachersTable from '../../components/admin/reports/TeachersTable';

/**
 * ReportsPage - Admin dashboard page for viewing all users
 * Tab-based interface with Parents, Children, and Teachers tables
 */
const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('parents');
  const [summary, setSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);

  // Fetch summary stats
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await adminAPI.getReportsSummary();
        if (response?.data) {
          setSummary(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch reports summary:', error);
      } finally {
        setIsLoadingSummary(false);
      }
    };

    fetchSummary();
  }, []);

  const tabs = [
    { id: 'parents', label: 'Parents', count: summary?.parents?.total },
    { id: 'children', label: 'Children', count: summary?.children?.total },
    { id: 'teachers', label: 'Teachers', count: summary?.teachers?.total },
  ];

  return (
    <div className="reports-page">
      {/* Header */}
      <div className="reports-header">
        <div className="header-content">
          <h1>User Reports</h1>
          <p>View and manage all users on the platform</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <SummaryCard
          title="Parents"
          total={summary?.parents?.total}
          newThisWeek={summary?.parents?.newThisWeek}
          icon={<ParentIcon />}
          color="#3b82f6"
          isLoading={isLoadingSummary}
        />
        <SummaryCard
          title="Children"
          total={summary?.children?.total}
          newThisWeek={summary?.children?.newThisWeek}
          icon={<ChildIcon />}
          color="#8b5cf6"
          isLoading={isLoadingSummary}
        />
        <SummaryCard
          title="Teachers"
          total={summary?.teachers?.total}
          newThisWeek={summary?.teachers?.newThisWeek}
          icon={<TeacherIcon />}
          color="#10b981"
          isLoading={isLoadingSummary}
        />
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="tab-count">{tab.count.toLocaleString()}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table Content */}
      <div className="table-container">
        {activeTab === 'parents' && <ParentsTable />}
        {activeTab === 'children' && <ChildrenTable />}
        {activeTab === 'teachers' && <TeachersTable />}
      </div>

      <style>{`
        .reports-page {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .reports-header h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 4px 0;
        }

        .reports-header p {
          font-size: 0.9375rem;
          color: #9ca3af;
          margin: 0;
        }

        .summary-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .tabs-container {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          padding: 4px;
          box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.2);
        }

        .tabs {
          display: flex;
          gap: 4px;
        }

        .tab {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 20px;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #9ca3af;
          font-size: 0.9375rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .tab:hover {
          background: #2d2d44;
          color: #ffffff;
        }

        .tab.active {
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .tab-count {
          background: rgba(255, 255, 255, 0.2);
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.8125rem;
          font-weight: 500;
        }

        .tab.active .tab-count {
          background: rgba(255, 255, 255, 0.25);
        }

        .table-container {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .summary-cards {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .tabs {
            flex-direction: column;
          }

          .tab {
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * Summary Card Component
 */
const SummaryCard = ({ title, total, newThisWeek, icon, color, isLoading }) => (
  <div className="summary-card" style={{ '--accent-color': color }}>
    <div className="summary-icon">{icon}</div>
    <div className="summary-content">
      <div className="summary-label">{title}</div>
      <div className="summary-value">
        {isLoading ? (
          <div className="skeleton-value" />
        ) : (
          total?.toLocaleString() || '0'
        )}
      </div>
      <div className="summary-change">
        {isLoading ? (
          <div className="skeleton-change" />
        ) : (
          <>
            <span className="change-badge">+{newThisWeek || 0}</span>
            this week
          </>
        )}
      </div>
    </div>

    <style>{`
      .summary-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px 24px;
        background: #1a1a2e;
        border: 3px solid #2d2d44;
        border-radius: 12px;
        box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.2);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }

      .summary-card:hover {
        transform: translate(-2px, -2px);
        box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.25);
      }

      .summary-icon {
        width: 52px;
        height: 52px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--accent-color);
        border-radius: 12px;
        color: white;
        flex-shrink: 0;
      }

      .summary-content {
        flex: 1;
      }

      .summary-label {
        font-size: 0.875rem;
        font-weight: 500;
        color: #9ca3af;
        margin-bottom: 4px;
      }

      .summary-value {
        font-size: 1.75rem;
        font-weight: 700;
        color: #ffffff;
        line-height: 1.2;
      }

      .summary-change {
        font-size: 0.8125rem;
        color: #6b7280;
        margin-top: 4px;
      }

      .change-badge {
        display: inline-block;
        padding: 2px 6px;
        background: rgba(16, 185, 129, 0.2);
        color: #10b981;
        border-radius: 4px;
        font-weight: 600;
        margin-right: 4px;
      }

      .skeleton-value {
        width: 80px;
        height: 28px;
        background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 4px;
      }

      .skeleton-change {
        width: 100px;
        height: 16px;
        background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 4px;
        margin-top: 4px;
      }

      @keyframes shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  </div>
);

// Icons
const ParentIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ChildIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="5" />
    <path d="M20 21a8 8 0 1 0-16 0" />
  </svg>
);

const TeacherIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M21 15v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    <rect x="18" y="8" width="6" height="4" rx="1" />
  </svg>
);

export default ReportsPage;
