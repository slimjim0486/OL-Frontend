import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';

// Tier colors for the horizontal bar chart
const TIER_COLORS = {
  STARTER: '#3b82f6',
  SEMESTER: '#8b5cf6',
  YEAR_ROUND: '#22c55e',
  FOUNDING_TEACHER: '#f59e0b',
  WEEKLY_BOX: '#ef4444',
  BACK_TO_SCHOOL: '#f97316',
  TEST_PREP: '#ec4899',
  END_OF_YEAR: '#14b8a6',
  SUB_PLAN_VAULT: '#6366f1',
  IEP_GOAL_BANK: '#a855f7',
  ASSESSMENT_ARSENAL: '#e11d48',
  PARENT_COMM_KIT: '#0ea5e9',
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

const formatTierName = (tier) =>
  tier
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * DTCRevenueChart — DTC Store revenue overview, tier breakdown, and monthly line chart
 */
const DTCRevenueChart = ({ data, monthlySeries, isLoading }) => {
  if (isLoading) {
    return (
      <div className="dtc-revenue-container loading">
        <div className="dtc-skeleton" />
        <style>{dtcStyles}</style>
      </div>
    );
  }

  const overview = data?.overview;
  const byTier = data?.byTier || [];

  if (!overview) {
    return (
      <div className="dtc-revenue-card dtc-empty">
        <h3>DTC Store Revenue</h3>
        <p>No DTC purchase data available yet.</p>
        <style>{dtcStyles}</style>
      </div>
    );
  }

  return (
    <div className="dtc-revenue-section">
      <h2 className="dtc-section-title">DTC Store Revenue</h2>

      <div className="dtc-revenue-row">
        {/* Left — KPI overview */}
        <div className="dtc-revenue-card">
          <h3>Store Overview</h3>

          <div className="dtc-kpi-grid">
            <div className="dtc-kpi">
              <span className="dtc-kpi-value green">{formatCurrency(overview.totalRevenue)}</span>
              <span className="dtc-kpi-label">Total Revenue</span>
            </div>
            <div className="dtc-kpi">
              <span className="dtc-kpi-value blue">{formatCurrency(overview.last30DaysRevenue)}</span>
              <span className="dtc-kpi-label">Last 30 Days</span>
            </div>
            <div className="dtc-kpi">
              <span className="dtc-kpi-value white">{overview.totalPurchases}</span>
              <span className="dtc-kpi-label">Total Purchases</span>
            </div>
            <div className="dtc-kpi">
              <span className="dtc-kpi-value white">{overview.last30DaysPurchases}</span>
              <span className="dtc-kpi-label">Purchases (30d)</span>
            </div>
          </div>

          {overview.weeklyBoxSubscribers > 0 && (
            <div className="dtc-weekly-box-highlight">
              <span className="dtc-kpi-value orange">{formatCurrency(overview.weeklyBoxMRR)}</span>
              <span className="dtc-kpi-label">Weekly Box MRR ({overview.weeklyBoxSubscribers} subscribers)</span>
            </div>
          )}
        </div>

        {/* Right — Tier breakdown */}
        <div className="dtc-revenue-card dtc-breakdown">
          <h3>Revenue by Tier</h3>

          {byTier.length > 0 ? (
            <>
              <div className="dtc-tier-list">
                {byTier.map((t) => (
                  <div key={t.tier} className="dtc-tier-item">
                    <div className="dtc-tier-info">
                      <span
                        className="dtc-tier-dot"
                        style={{ background: TIER_COLORS[t.tier] || '#6b7280' }}
                      />
                      <span className="dtc-tier-name">{formatTierName(t.tier)}</span>
                    </div>
                    <div className="dtc-tier-values">
                      <span className="dtc-tier-revenue">{formatCurrency(t.revenue)}</span>
                      <span className="dtc-tier-count">{t.count} purchases</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dtc-breakdown-chart">
                <ResponsiveContainer width="100%" height={Math.max(byTier.length * 28, 60)}>
                  <BarChart
                    data={byTier}
                    layout="vertical"
                    margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="tier" hide />
                    <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                      {byTier.map((entry) => (
                        <Cell
                          key={entry.tier}
                          fill={TIER_COLORS[entry.tier] || '#6b7280'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p className="dtc-no-data">No purchases yet</p>
          )}
        </div>
      </div>

      {/* Monthly revenue line chart */}
      {monthlySeries?.length > 0 && (
        <div className="dtc-revenue-card dtc-chart-card">
          <h3>Monthly DTC Revenue</h3>
          <div className="dtc-line-chart">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlySeries} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                <XAxis
                  dataKey="month"
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  tickFormatter={(v) => {
                    const [y, m] = v.split('-');
                    return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(m, 10) - 1]} '${y.slice(2)}`;
                  }}
                />
                <YAxis
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a2e',
                    border: '2px solid #2d2d44',
                    borderRadius: 8,
                    color: '#fff',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: '#22c55e', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <style>{dtcStyles}</style>
    </div>
  );
};

const dtcStyles = `
  .dtc-revenue-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .dtc-section-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 700;
    color: #ffffff;
  }

  .dtc-revenue-row {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
  }

  .dtc-revenue-container.loading .dtc-skeleton {
    height: 300px;
    background: #1a1a2e;
    border: 3px solid #2d2d44;
    border-radius: 12px;
  }

  .dtc-revenue-container.loading .dtc-skeleton::after {
    content: '';
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #2d2d44 25%, #3d3d5c 50%, #2d2d44 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 8px;
    margin: 24px;
  }

  .dtc-revenue-card {
    background: #1a1a2e;
    border: 3px solid #2d2d44;
    border-radius: 12px;
    box-shadow: 4px 4px 0 0 #000;
    padding: 24px;
  }

  .dtc-revenue-card h3 {
    margin: 0 0 20px 0;
    font-size: 1.125rem;
    font-weight: 600;
    color: #ffffff;
  }

  .dtc-revenue-card.dtc-empty {
    text-align: center;
    color: #6b7280;
    padding: 40px;
  }
  .dtc-revenue-card.dtc-empty h3 {
    color: #ffffff;
    margin-bottom: 8px;
  }

  .dtc-kpi-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .dtc-kpi {
    text-align: center;
    padding: 16px;
    background: #0f0f1a;
    border-radius: 8px;
  }

  .dtc-kpi-value {
    display: block;
    font-size: 1.25rem;
    font-weight: 700;
  }
  .dtc-kpi-value.green { color: #22c55e; }
  .dtc-kpi-value.blue { color: #3b82f6; }
  .dtc-kpi-value.white { color: #ffffff; }
  .dtc-kpi-value.orange { color: #f59e0b; }

  .dtc-kpi-label {
    display: block;
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 4px;
  }

  .dtc-weekly-box-highlight {
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(234, 88, 12, 0.1) 100%);
    border: 1px solid rgba(245, 158, 11, 0.3);
    border-radius: 8px;
    padding: 16px;
    text-align: center;
    margin-top: 16px;
  }

  .dtc-tier-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .dtc-tier-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .dtc-tier-info {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .dtc-tier-dot {
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }

  .dtc-tier-name {
    font-size: 0.8125rem;
    color: #ffffff;
  }

  .dtc-tier-values {
    text-align: right;
  }

  .dtc-tier-revenue {
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: #ffffff;
  }

  .dtc-tier-count {
    display: block;
    font-size: 0.75rem;
    color: #6b7280;
  }

  .dtc-breakdown-chart {
    margin-top: 16px;
  }

  .dtc-chart-card {
    margin-top: 0;
  }

  .dtc-line-chart {
    margin: 0 -10px;
  }

  .dtc-no-data {
    color: #6b7280;
    text-align: center;
    padding: 20px 0;
  }

  @media (max-width: 1024px) {
    .dtc-revenue-row {
      grid-template-columns: 1fr;
    }
  }
`;

export default DTCRevenueChart;
