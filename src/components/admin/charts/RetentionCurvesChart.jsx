import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#ec4899', // Pink
];

/**
 * RetentionCurvesChart - Day-by-day retention curves (overall + by curriculum)
 */
const RetentionCurvesChart = ({ data, isLoading }) => {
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

  if (!data || !data.overall || data.overall.length === 0) {
    return (
      <div className="chart-container empty">
        <h3>Retention Curves</h3>
        <p>No retention data available yet.</p>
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

  // Prepare chart data
  const chartData = data.overall.map((d, idx) => {
    const point = { day: `D${d.day}`, Overall: d.rate };
    // Add curriculum data
    data.byCurriculum?.forEach(c => {
      if (c.data[idx]) {
        point[c.curriculum] = c.data[idx].rate;
      }
    });
    return point;
  });

  // Get D1, D7, D30 values for highlights
  const d1 = data.overall.find(d => d.day === 1)?.rate || 0;
  const d7 = data.overall.find(d => d.day === 7)?.rate || 0;
  const d30 = data.overall.find(d => d.day === 30)?.rate || 0;

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3>Retention Curves</h3>
        <div className="retention-highlights">
          <span className="highlight">
            <strong>D1:</strong> {d1}%
          </span>
          <span className="highlight">
            <strong>D7:</strong> {d7}%
          </span>
          <span className="highlight">
            <strong>D30:</strong> {d30}%
          </span>
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
            <XAxis
              dataKey="day"
              stroke="#6b7280"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#2d2d44' }}
              interval={4}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#2d2d44' }}
              tickFormatter={(value) => `${value}%`}
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                background: '#1a1a2e',
                border: '2px solid #3b82f6',
                borderRadius: '8px',
                color: '#ffffff',
              }}
              labelStyle={{ color: '#9ca3af' }}
              formatter={(value) => [`${value}%`, '']}
            />
            <Legend wrapperStyle={{ color: '#9ca3af' }} />
            <Line
              type="monotone"
              dataKey="Overall"
              stroke={COLORS[0]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: COLORS[0] }}
            />
            {data.byCurriculum?.map((c, idx) => (
              <Line
                key={c.curriculum}
                type="monotone"
                dataKey={c.curriculum}
                stroke={COLORS[(idx + 1) % COLORS.length]}
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
                activeDot={{ r: 3 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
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

        .retention-highlights {
          display: flex;
          gap: 16px;
        }

        .highlight {
          font-size: 0.875rem;
          color: #9ca3af;
          background: #2d2d44;
          padding: 4px 12px;
          border-radius: 6px;
        }

        .highlight strong {
          color: #3b82f6;
        }

        .chart-wrapper {
          margin: 0 -10px;
        }

        @media (max-width: 768px) {
          .chart-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .retention-highlights {
            flex-wrap: wrap;
          }
        }
      `}</style>
    </div>
  );
};

export default RetentionCurvesChart;
