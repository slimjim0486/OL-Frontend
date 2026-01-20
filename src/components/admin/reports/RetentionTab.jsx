import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';
import RetentionCurvesChart from '../charts/RetentionCurvesChart';
import CohortRetentionTable from '../charts/CohortRetentionTable';

/**
 * RetentionTab - Retention analytics tab for Reports page
 * @param {string} userType - 'families' or 'teachers'
 */
const RetentionTab = ({ userType = 'families' }) => {
  const [retentionCurves, setRetentionCurves] = useState(null);
  const [cohortMatrix, setCohortMatrix] = useState(null);
  const [atRiskUsers, setAtRiskUsers] = useState([]);
  const [churnData, setChurnData] = useState(null);
  const [avgRetention, setAvgRetention] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isTeacher = userType === 'teachers';

  useEffect(() => {
    fetchData();
  }, [userType]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (isTeacher) {
        // Teacher-specific API calls
        const [curvesRes, cohortRes, atRiskRes] = await Promise.all([
          adminAPI.getTeacherRetentionCurves(30),
          adminAPI.getTeacherCohortRetention(12),
          adminAPI.getTeacherAtRiskUsers(7, 20),
        ]);

        setRetentionCurves(curvesRes?.data);
        setCohortMatrix(cohortRes?.data);
        setAtRiskUsers(atRiskRes?.data || []);
        setChurnData(null); // Teachers don't have separate churn endpoint
        setAvgRetention(null);
      } else {
        // Family-specific API calls
        const [curvesRes, cohortRes, atRiskRes, churnRes, avgRes] = await Promise.all([
          adminAPI.getRetentionCurves(30),
          adminAPI.getCohortRetention(12),
          adminAPI.getAtRiskUsers(7, 20),
          adminAPI.getChurnRate(1),
          adminAPI.getAverageRetention(6),
        ]);

        setRetentionCurves(curvesRes?.data);
        setCohortMatrix(cohortRes?.data);
        setAtRiskUsers(atRiskRes?.data || []);
        setChurnData(churnRes?.data);
        setAvgRetention(avgRes?.data);
      }
    } catch (error) {
      console.error('Failed to fetch retention data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate KPI values from retention curves
  const d1Rate = retentionCurves?.overall?.find(d => d.day === 1)?.rate || 0;
  const d7Rate = retentionCurves?.overall?.find(d => d.day === 7)?.rate || 0;
  const d30Rate = retentionCurves?.overall?.find(d => d.day === 30)?.rate || 0;
  const churnRate = churnData?.churnRate || 0;

  return (
    <div className="retention-tab">
      {/* KPI Cards */}
      <div className="kpi-cards">
        <KPICard
          title="D1 Retention"
          value={`${d1Rate}%`}
          subtitle="Day 1 return rate"
          color="#10b981"
          isLoading={isLoading}
        />
        <KPICard
          title="D7 Retention"
          value={`${d7Rate}%`}
          subtitle="Day 7 return rate"
          color="#3b82f6"
          isLoading={isLoading}
        />
        <KPICard
          title="D30 Retention"
          value={`${d30Rate}%`}
          subtitle="Day 30 return rate"
          color="#8b5cf6"
          isLoading={isLoading}
        />
        <KPICard
          title="Churn Rate"
          value={`${churnRate}%`}
          subtitle="Monthly churn"
          color="#ef4444"
          isLoading={isLoading}
          inverse
        />
      </div>

      {/* Retention Curves Chart */}
      <div className="chart-section">
        <RetentionCurvesChart data={retentionCurves} isLoading={isLoading} />
      </div>

      {/* Cohort Matrix */}
      <div className="chart-section">
        <CohortRetentionTable data={cohortMatrix} isLoading={isLoading} />
      </div>

      {/* At-Risk Users Table */}
      <div className="at-risk-section">
        <div className="section-header">
          <h3>At-Risk {isTeacher ? 'Teachers' : 'Users'}</h3>
          <span className="subtitle">Inactive for 7+ days</span>
        </div>
        {isLoading ? (
          <div className="loading-skeleton">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="skeleton-row" />
            ))}
          </div>
        ) : atRiskUsers.length === 0 ? (
          <div className="empty-state">No at-risk {isTeacher ? 'teachers' : 'users'} found</div>
        ) : (
          <div className="table-wrapper">
            <table className="at-risk-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Last Active</th>
                  <th>Days Inactive</th>
                  {isTeacher ? (
                    <>
                      <th>Content Created</th>
                      <th>Tier</th>
                    </>
                  ) : (
                    <>
                      <th>Lessons</th>
                      <th>Curriculum</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {atRiskUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="name">{user.name}</td>
                    <td className="email">{isTeacher ? user.email : user.parentEmail}</td>
                    <td className="date">
                      {user.lastActiveAt || user.lastLoginAt
                        ? new Date(user.lastActiveAt || user.lastLoginAt).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td className="days">
                      <span className={`days-badge ${user.daysSinceActive > 14 ? 'critical' : 'warning'}`}>
                        {user.daysSinceActive === 999 ? 'Never' : `${user.daysSinceActive}d`}
                      </span>
                    </td>
                    {isTeacher ? (
                      <>
                        <td className="content">{user.contentCreated || 0}</td>
                        <td className="tier">
                          <span className={`tier-badge ${user.subscriptionTier?.toLowerCase()}`}>
                            {user.subscriptionTier}
                          </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="lessons">{user.lessonsCompleted}</td>
                        <td className="curriculum">
                          <span className="curriculum-badge">{user.curriculumType}</span>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .retention-tab {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .kpi-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .chart-section {
          width: 100%;
        }

        .at-risk-section {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          box-shadow: 4px 4px 0 0 #000;
          overflow: hidden;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 24px;
          border-bottom: 2px solid #2d2d44;
        }

        .section-header h3 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        .section-header .subtitle {
          font-size: 0.875rem;
          color: #6b7280;
        }

        .loading-skeleton {
          padding: 16px 24px;
        }

        .skeleton-row {
          height: 48px;
          background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 8px;
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .empty-state {
          padding: 40px;
          text-align: center;
          color: #6b7280;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .at-risk-table {
          width: 100%;
          border-collapse: collapse;
        }

        .at-risk-table th,
        .at-risk-table td {
          padding: 12px 16px;
          text-align: left;
          border-bottom: 1px solid #2d2d44;
        }

        .at-risk-table th {
          background: #0f0f1a;
          color: #9ca3af;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .at-risk-table td {
          color: #ffffff;
          font-size: 0.875rem;
        }

        .at-risk-table td.email {
          color: #9ca3af;
        }

        .at-risk-table td.date {
          color: #6b7280;
        }

        .days-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .days-badge.warning {
          background: rgba(234, 179, 8, 0.2);
          color: #eab308;
        }

        .days-badge.critical {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .curriculum-badge {
          display: inline-block;
          padding: 4px 8px;
          background: #2d2d44;
          border-radius: 4px;
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .tier-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .tier-badge.free {
          background: rgba(107, 114, 128, 0.2);
          color: #9ca3af;
        }

        .tier-badge.basic {
          background: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
        }

        .tier-badge.professional {
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
        }

        .at-risk-table tbody tr:hover {
          background: rgba(59, 130, 246, 0.05);
        }

        @media (max-width: 1024px) {
          .kpi-cards {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .kpi-cards {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * KPI Card Component
 */
const KPICard = ({ title, value, subtitle, color, isLoading, inverse }) => (
  <div className="kpi-card" style={{ '--accent-color': color }}>
    <div className="kpi-content">
      <div className="kpi-title">{title}</div>
      <div className="kpi-value">
        {isLoading ? (
          <div className="skeleton-value" />
        ) : (
          value
        )}
      </div>
      <div className="kpi-subtitle">{subtitle}</div>
    </div>
    <div className={`kpi-indicator ${inverse ? 'inverse' : ''}`} />

    <style>{`
      .kpi-card {
        display: flex;
        justify-content: space-between;
        padding: 20px;
        background: #1a1a2e;
        border: 3px solid #2d2d44;
        border-radius: 12px;
        box-shadow: 4px 4px 0 0 #000;
        position: relative;
        overflow: hidden;
      }

      .kpi-content {
        z-index: 1;
      }

      .kpi-title {
        font-size: 0.875rem;
        font-weight: 500;
        color: #9ca3af;
        margin-bottom: 8px;
      }

      .kpi-value {
        font-size: 2rem;
        font-weight: 700;
        color: var(--accent-color);
        line-height: 1;
      }

      .kpi-subtitle {
        font-size: 0.75rem;
        color: #6b7280;
        margin-top: 8px;
      }

      .kpi-indicator {
        position: absolute;
        top: 0;
        right: 0;
        width: 80px;
        height: 100%;
        background: linear-gradient(135deg, transparent 50%, var(--accent-color) 50%);
        opacity: 0.1;
      }

      .kpi-indicator.inverse {
        background: linear-gradient(135deg, transparent 50%, #ef4444 50%);
      }

      .skeleton-value {
        width: 80px;
        height: 32px;
        background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 4px;
      }
    `}</style>
  </div>
);

export default RetentionTab;
