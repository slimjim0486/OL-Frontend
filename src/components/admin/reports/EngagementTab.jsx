import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';
import SessionDurationChart from '../charts/SessionDurationChart';
import ActivityBreakdownChart from '../charts/ActivityBreakdownChart';
import PlatformBarChart from '../charts/PlatformBarChart';

/**
 * EngagementTab - Engagement analytics tab for Reports page
 */
const EngagementTab = () => {
  const [sessionDuration, setSessionDuration] = useState([]);
  const [activityBreakdown, setActivityBreakdown] = useState([]);
  const [platformData, setPlatformData] = useState([]);
  const [featureAdoption, setFeatureAdoption] = useState([]);
  const [engagementMetrics, setEngagementMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [sessionRes, activityRes, segmentsRes, adoptionRes, activeRes] = await Promise.all([
        adminAPI.getSessionDurationSeries(30),
        adminAPI.getActivityBreakdown(30),
        adminAPI.getSegments(),
        adminAPI.getFeatureAdoption(),
        adminAPI.getActiveUsers(30),
      ]);

      setSessionDuration(sessionRes?.data || []);
      setActivityBreakdown(activityRes?.data || []);
      setPlatformData(segmentsRes?.data?.byPlatform || []);
      setFeatureAdoption(adoptionRes?.data || []);
      setEngagementMetrics(activeRes?.data?.engagement);
    } catch (error) {
      console.error('Failed to fetch engagement data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate KPI values
  const avgSessionDuration = engagementMetrics?.avgSessionDuration || 0;
  const avgSessionsPerUser = engagementMetrics?.avgSessionsPerUser || 0;
  const lessonsCompleted = engagementMetrics?.lessonsCompleted || 0;
  const totalXpAwarded = engagementMetrics?.totalXpAwarded || 0;

  return (
    <div className="engagement-tab">
      {/* KPI Cards */}
      <div className="kpi-cards">
        <KPICard
          title="Avg Session Duration"
          value={`${avgSessionDuration}m`}
          subtitle="Minutes per session"
          color="#10b981"
          isLoading={isLoading}
        />
        <KPICard
          title="Sessions per User"
          value={avgSessionsPerUser.toFixed(1)}
          subtitle="Average daily sessions"
          color="#3b82f6"
          isLoading={isLoading}
        />
        <KPICard
          title="Lessons Completed"
          value={lessonsCompleted.toLocaleString()}
          subtitle="Today"
          color="#8b5cf6"
          isLoading={isLoading}
        />
        <KPICard
          title="XP Awarded"
          value={totalXpAwarded.toLocaleString()}
          subtitle="Today"
          color="#f59e0b"
          isLoading={isLoading}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="charts-row">
        <div className="chart-col large">
          <SessionDurationChart data={sessionDuration} isLoading={isLoading} />
        </div>
        <div className="chart-col small">
          <ActivityBreakdownChart data={activityBreakdown} isLoading={isLoading} />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-row">
        <div className="chart-col">
          <PlatformBarChart data={platformData} isLoading={isLoading} />
        </div>
        <div className="chart-col">
          {/* Feature Adoption Table */}
          <div className="adoption-section">
            <div className="section-header">
              <h3>Feature Adoption</h3>
              <span className="subtitle">7-day trend</span>
            </div>
            {isLoading ? (
              <div className="loading-skeleton">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="skeleton-row" />
                ))}
              </div>
            ) : featureAdoption.length === 0 ? (
              <div className="empty-state">No adoption data available</div>
            ) : (
              <div className="adoption-list">
                {featureAdoption.map((feature) => (
                  <div key={feature.feature} className="adoption-item">
                    <div className="adoption-info">
                      <span className="feature-name">{feature.feature}</span>
                      <span className="feature-users">{feature.usersCount.toLocaleString()} users</span>
                    </div>
                    <div className="adoption-metrics">
                      <div className="adoption-bar-container">
                        <div
                          className="adoption-bar"
                          style={{ width: `${Math.min(feature.adoptionRate, 100)}%` }}
                        />
                      </div>
                      <span className="adoption-rate">{feature.adoptionRate}%</span>
                      <span className={`adoption-trend ${feature.trend7d >= 0 ? 'positive' : 'negative'}`}>
                        {feature.trend7d >= 0 ? '+' : ''}{feature.trend7d}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .engagement-tab {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .kpi-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        .charts-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .charts-row .chart-col.large {
          grid-column: span 1;
        }

        .charts-row .chart-col.small {
          grid-column: span 1;
        }

        .adoption-section {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          box-shadow: 4px 4px 0 0 #000;
          overflow: hidden;
          height: 100%;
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

        .adoption-list {
          padding: 16px 24px;
        }

        .adoption-item {
          padding: 12px 0;
          border-bottom: 1px solid #2d2d44;
        }

        .adoption-item:last-child {
          border-bottom: none;
        }

        .adoption-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .feature-name {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .feature-users {
          color: #6b7280;
          font-size: 0.75rem;
        }

        .adoption-metrics {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .adoption-bar-container {
          flex: 1;
          height: 8px;
          background: #2d2d44;
          border-radius: 4px;
          overflow: hidden;
        }

        .adoption-bar {
          height: 100%;
          background: linear-gradient(90deg, #3b82f6 0%, #6366f1 100%);
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .adoption-rate {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 600;
          min-width: 45px;
          text-align: right;
        }

        .adoption-trend {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
          min-width: 50px;
          text-align: center;
        }

        .adoption-trend.positive {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .adoption-trend.negative {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        @media (max-width: 1200px) {
          .charts-row {
            grid-template-columns: 1fr;
          }

          .charts-row .chart-col.large,
          .charts-row .chart-col.small {
            grid-column: span 1;
          }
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
const KPICard = ({ title, value, subtitle, color, isLoading }) => (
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
    <div className="kpi-indicator" />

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

export default EngagementTab;
