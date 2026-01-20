import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

/**
 * ActivityBreakdownChart - Activity time breakdown donut chart
 */
const ActivityBreakdownChart = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="chart-container loading">
        <div className="skeleton-chart" />
        <style>{`
          .chart-container {
            background: #1a1a2e;
            border: 3px solid #2d2d44;
            border-radius: 12px;
            box-shadow: 4px 4px 0 0 #000;
            padding: 24px;
          }

          .chart-container.loading .skeleton-chart {
            height: 280px;
            background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            border-radius: 8px;
          }

          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="chart-container empty">
        <h3>Activity Breakdown</h3>
        <p>No activity data available yet.</p>
        <style>{`
          .chart-container.empty {
            background: #1a1a2e;
            border: 3px solid #2d2d44;
            border-radius: 12px;
            padding: 40px;
            text-align: center;
            color: #6b7280;
          }
          .chart-container.empty h3 {
            color: #ffffff;
            margin: 0 0 8px 0;
          }
        `}</style>
      </div>
    );
  }

  // Format minutes to hours if > 60
  const formatTime = (minutes) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${minutes}m`;
  };

  const totalMinutes = data.reduce((sum, d) => sum + d.minutes, 0);

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Activity Breakdown</h3>
        <span className="total-time">{formatTime(totalMinutes)} total</span>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              dataKey="minutes"
              nameKey="activity"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#1a1a2e',
                border: '2px solid #3b82f6',
                borderRadius: '8px',
                color: '#ffffff',
              }}
              formatter={(value, name) => [formatTime(value), name]}
            />
            <Legend
              wrapperStyle={{ color: '#9ca3af', fontSize: '0.875rem' }}
              formatter={(value) => <span style={{ color: '#9ca3af' }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="breakdown-list">
        {data.map((item, idx) => (
          <div key={item.activity} className="breakdown-item">
            <div className="item-left">
              <span
                className="color-dot"
                style={{ background: COLORS[idx % COLORS.length] }}
              />
              <span className="activity-name">{item.activity}</span>
            </div>
            <div className="item-right">
              <span className="activity-time">{formatTime(item.minutes)}</span>
              <span className="activity-percent">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .chart-container {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          box-shadow: 4px 4px 0 0 #000;
          padding: 24px;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .chart-header h3 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        .total-time {
          font-size: 0.875rem;
          color: #9ca3af;
          background: #2d2d44;
          padding: 4px 12px;
          border-radius: 6px;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        .breakdown-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #2d2d44;
        }

        .breakdown-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .item-left {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .color-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .activity-name {
          color: #ffffff;
          font-size: 0.875rem;
        }

        .item-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .activity-time {
          color: #9ca3af;
          font-size: 0.875rem;
        }

        .activity-percent {
          color: #6b7280;
          font-size: 0.75rem;
          background: #2d2d44;
          padding: 2px 8px;
          border-radius: 4px;
          min-width: 45px;
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default ActivityBreakdownChart;
