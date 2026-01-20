import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

/**
 * SessionDurationChart - Average session duration area chart
 */
const SessionDurationChart = ({ data, isLoading }) => {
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
            height: 300px;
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
        <h3>Session Duration</h3>
        <p>No session data available yet.</p>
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

  // Format date for display
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Transform data
  const chartData = data.map(d => ({
    date: formatDate(d.date),
    duration: d.avgDuration,
    sessions: d.totalSessions,
  }));

  // Calculate stats
  const avgDuration = Math.round(data.reduce((sum, d) => sum + d.avgDuration, 0) / data.length);
  const totalSessions = data.reduce((sum, d) => sum + d.totalSessions, 0);
  const latestDuration = data[data.length - 1]?.avgDuration || 0;

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Avg Session Duration</h3>
        <div className="chart-stats">
          <span className="stat">
            <strong>Today:</strong> {latestDuration} min
          </span>
          <span className="stat">
            <strong>Avg:</strong> {avgDuration} min
          </span>
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="durationGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#2d2d44' }}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#2d2d44' }}
              tickFormatter={(value) => `${value}m`}
            />
            <Tooltip
              contentStyle={{
                background: '#1a1a2e',
                border: '2px solid #10b981',
                borderRadius: '8px',
                color: '#ffffff',
              }}
              labelStyle={{ color: '#9ca3af' }}
              formatter={(value, name) => {
                if (name === 'duration') return [`${value} min`, 'Avg Duration'];
                if (name === 'sessions') return [value.toLocaleString(), 'Sessions'];
                return [value, name];
              }}
            />
            <Area
              type="monotone"
              dataKey="duration"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#durationGradient)"
              dot={false}
              activeDot={{ r: 6, fill: '#10b981', stroke: '#1a1a2e', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="session-summary">
        <div className="summary-item">
          <span className="summary-value">{totalSessions.toLocaleString()}</span>
          <span className="summary-label">Total Sessions (30d)</span>
        </div>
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
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .chart-header h3 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
        }

        .chart-stats {
          display: flex;
          gap: 16px;
        }

        .chart-stats .stat {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .chart-stats .stat strong {
          color: #10b981;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        .session-summary {
          display: flex;
          justify-content: center;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #2d2d44;
        }

        .summary-item {
          text-align: center;
        }

        .summary-value {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .summary-label {
          display: block;
          font-size: 0.75rem;
          color: #6b7280;
          margin-top: 4px;
        }

        @media (max-width: 768px) {
          .chart-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
};

export default SessionDurationChart;
