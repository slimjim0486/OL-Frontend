import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#6366f1', '#14b8a6'];

/**
 * SegmentPieChart - Reusable pie/donut chart for segment analysis
 */
const SegmentPieChart = ({
  data,
  title,
  dataKey = 'count',
  nameKey = 'name',
  isLoading,
  donut = true,
}) => {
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
        <h3>{title}</h3>
        <p>No data available yet.</p>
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

  const total = data.reduce((sum, d) => sum + d[dataKey], 0);
  const chartData = data.map(d => ({
    name: d[nameKey],
    value: d[dataKey],
    percentage: total > 0 ? Math.round((d[dataKey] / total) * 100) : 0,
  }));

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>{title}</h3>
        <span className="total">{total.toLocaleString()} total</span>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={donut ? 50 : 0}
              outerRadius={80}
              paddingAngle={2}
            >
              {chartData.map((entry, index) => (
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
              formatter={(value, name, props) => [
                `${value.toLocaleString()} (${props.payload.percentage}%)`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="segment-list">
        {chartData.slice(0, 6).map((item, idx) => (
          <div key={item.name} className="segment-item">
            <div className="item-left">
              <span
                className="color-dot"
                style={{ background: COLORS[idx % COLORS.length] }}
              />
              <span className="segment-name">{item.name}</span>
            </div>
            <span className="segment-value">{item.percentage}%</span>
          </div>
        ))}
        {chartData.length > 6 && (
          <div className="more-segments">+{chartData.length - 6} more</div>
        )}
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

        .total {
          font-size: 0.875rem;
          color: #9ca3af;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        .segment-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #2d2d44;
        }

        .segment-item {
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

        .segment-name {
          color: #ffffff;
          font-size: 0.875rem;
        }

        .segment-value {
          color: #9ca3af;
          font-size: 0.875rem;
          background: #2d2d44;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .more-segments {
          color: #6b7280;
          font-size: 0.75rem;
          text-align: center;
          margin-top: 4px;
        }
      `}</style>
    </div>
  );
};

export default SegmentPieChart;
