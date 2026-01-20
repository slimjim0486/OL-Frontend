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

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#6366f1', '#14b8a6'];

/**
 * GeographicBarChart - Country distribution horizontal bar chart
 */
const GeographicBarChart = ({ data, isLoading }) => {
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
        <h3>Geographic Distribution</h3>
        <p>No geographic data available yet.</p>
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

  // Take top 10 countries
  const topCountries = data.slice(0, 10);
  const totalUsers = data.reduce((sum, d) => sum + d.count, 0);

  // Chart height based on number of items
  const chartHeight = Math.max(200, topCountries.length * 35);

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Geographic Distribution</h3>
        <span className="total-count">{totalUsers.toLocaleString()} users</span>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={topCountries} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" horizontal={false} />
            <XAxis type="number" stroke="#6b7280" fontSize={12} tickLine={false} />
            <YAxis
              type="category"
              dataKey="country"
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={70}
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
                'Users',
              ]}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {topCountries.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {data.length > 10 && (
        <div className="more-countries">
          +{data.length - 10} more countries
        </div>
      )}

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

        .total-count {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        .more-countries {
          text-align: center;
          color: #6b7280;
          font-size: 0.875rem;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #2d2d44;
        }
      `}</style>
    </div>
  );
};

export default GeographicBarChart;
