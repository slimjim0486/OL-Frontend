import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const PLATFORM_COLORS = {
  ios: '#3b82f6',
  android: '#10b981',
  web: '#f59e0b',
  unknown: '#6b7280',
};

const PLATFORM_LABELS = {
  ios: 'iOS',
  android: 'Android',
  web: 'Web',
  unknown: 'Unknown',
};

/**
 * PlatformBarChart - Platform distribution horizontal bar chart
 */
const PlatformBarChart = ({ data, isLoading }) => {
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
            height: 200px;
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
        <h3>Platform Distribution</h3>
        <p>No platform data available yet.</p>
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

  // Transform and sort data
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const chartData = data
    .map(d => ({
      platform: PLATFORM_LABELS[d.platform?.toLowerCase()] || d.platform || 'Unknown',
      count: d.count,
      percentage: total > 0 ? Math.round((d.count / total) * 100) : 0,
      color: PLATFORM_COLORS[d.platform?.toLowerCase()] || PLATFORM_COLORS.unknown,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Platform Distribution</h3>
        <span className="total-sessions">{total.toLocaleString()} sessions</span>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" horizontal={false} />
            <XAxis type="number" stroke="#6b7280" fontSize={12} tickLine={false} />
            <YAxis
              type="category"
              dataKey="platform"
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: '#1a1a2e',
                border: '2px solid #3b82f6',
                borderRadius: '8px',
                color: '#ffffff',
              }}
              formatter={(value, name, props) => [
                `${value.toLocaleString()} (${props.payload.percentage}%)`,
                'Sessions',
              ]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="platform-legend">
        {chartData.map((p) => (
          <div key={p.platform} className="legend-item">
            <span className="legend-dot" style={{ background: p.color }} />
            <span className="legend-label">{p.platform}</span>
            <span className="legend-value">{p.percentage}%</span>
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

        .total-sessions {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        .platform-legend {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #2d2d44;
          flex-wrap: wrap;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .legend-label {
          color: #ffffff;
          font-size: 0.875rem;
        }

        .legend-value {
          color: #6b7280;
          font-size: 0.75rem;
          background: #2d2d44;
          padding: 2px 6px;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
};

export default PlatformBarChart;
