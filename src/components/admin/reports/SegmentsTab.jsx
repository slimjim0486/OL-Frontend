import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api/adminAPI';
import GeographicBarChart from '../charts/GeographicBarChart';
import SegmentPieChart from '../charts/SegmentPieChart';

/**
 * SegmentsTab - Segment analysis tab for Reports page
 * @param {string} userType - 'families' or 'teachers'
 */
const SegmentsTab = ({ userType = 'families' }) => {
  const [geographicData, setGeographicData] = useState([]);
  const [curriculumData, setCurriculumData] = useState([]);
  const [ageGroupData, setAgeGroupData] = useState([]);
  const [crossSegments, setCrossSegments] = useState(null);
  // Teacher-specific
  const [tierData, setTierData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [gradeRangeData, setGradeRangeData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const isTeacher = userType === 'teachers';

  useEffect(() => {
    fetchData();
  }, [userType]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (isTeacher) {
        // Teacher-specific API call
        const segmentsRes = await adminAPI.getTeacherSegments();
        const data = segmentsRes?.data || {};

        setTierData(data.byTier || []);
        setSubjectData(data.bySubject || []);
        setGradeRangeData(data.byGradeRange || []);
        // Clear family data
        setGeographicData([]);
        setCurriculumData([]);
        setAgeGroupData([]);
        setCrossSegments(null);
      } else {
        // Family-specific API calls
        const [geoRes, segmentsRes, crossRes] = await Promise.all([
          adminAPI.getGeographicBreakdown(),
          adminAPI.getSegments(),
          adminAPI.getCrossSegments(),
        ]);

        setGeographicData(geoRes?.data || []);
        setCurriculumData(segmentsRes?.data?.byCurriculum || []);
        setAgeGroupData(segmentsRes?.data?.byAgeGroup || []);
        setCrossSegments(crossRes?.data);
        // Clear teacher data
        setTierData([]);
        setSubjectData([]);
        setGradeRangeData([]);
      }
    } catch (error) {
      console.error('Failed to fetch segments data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Transform curriculum data for pie chart
  const curriculumChartData = curriculumData.map(c => ({
    name: c.curriculum,
    count: c.count,
  }));

  // Transform age group data for pie chart
  const ageGroupChartData = ageGroupData.map(a => ({
    name: a.ageGroup === 'YOUNG' ? 'Young (4-7)' : 'Older (8-12)',
    count: a.count,
  }));

  // Transform tier data for pie chart
  const tierChartData = tierData.map(t => ({
    name: t.tier || 'Unknown',
    count: t.count || 0,
  }));

  // Transform subject data for pie chart
  const subjectChartData = subjectData.slice(0, 6).map(s => ({
    name: s.subject || 'Unknown',
    count: s.count || 0,
  }));

  // Transform grade range data for pie chart
  const gradeRangeChartData = gradeRangeData.map(g => ({
    name: g.gradeRange || 'Unknown',
    count: g.count || 0,
  }));

  return (
    <div className="segments-tab">
      {isTeacher ? (
        <>
          {/* Teacher Segments - Row 1: Tier Distribution */}
          <div className="charts-row">
            <div className="chart-col">
              <SegmentPieChart
                data={tierChartData}
                title="Subscription Tier Distribution"
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Teacher Segments - Row 2: Subject & Grade Range */}
          <div className="charts-row two-col">
            <div className="chart-col">
              <SegmentPieChart
                data={subjectChartData}
                title="Subject Distribution"
                isLoading={isLoading}
              />
            </div>
            <div className="chart-col">
              <SegmentPieChart
                data={gradeRangeChartData}
                title="Grade Range Distribution"
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Teacher Summary Cards */}
          <div className="summary-row">
            <div className="summary-card">
              <h4>Teachers by Tier</h4>
              <div className="summary-list">
                {tierData.map((t, idx) => (
                  <div key={t.tier} className="summary-item">
                    <span className="rank">#{idx + 1}</span>
                    <span className="name">
                      <span className={`tier-badge ${t.tier?.toLowerCase()}`}>{t.tier}</span>
                    </span>
                    <span className="count">{(t.count || 0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="summary-card">
              <h4>Top Subjects</h4>
              <div className="summary-list">
                {subjectData.slice(0, 5).map((s, idx) => (
                  <div key={s.subject} className="summary-item">
                    <span className="rank">#{idx + 1}</span>
                    <span className="name">{s.subject}</span>
                    <span className="count">{(s.count || 0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Family Segments - Charts Row 1 */}
          <div className="charts-row">
            <div className="chart-col">
              <GeographicBarChart data={geographicData} isLoading={isLoading} />
            </div>
          </div>

          {/* Family Segments - Charts Row 2 */}
          <div className="charts-row two-col">
            <div className="chart-col">
              <SegmentPieChart
                data={curriculumChartData}
                title="Curriculum Distribution"
                isLoading={isLoading}
              />
            </div>
            <div className="chart-col">
              <SegmentPieChart
                data={ageGroupChartData}
                title="Age Group Distribution"
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Cross-Segment Table */}
          <div className="cross-segment-section">
            <div className="section-header">
              <h3>Cross-Segment Analysis</h3>
              <span className="subtitle">Curriculum x Country</span>
            </div>
            {isLoading ? (
              <div className="loading-skeleton">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="skeleton-row" />
                ))}
              </div>
            ) : !crossSegments?.segments || crossSegments.segments.length === 0 ? (
              <div className="empty-state">No cross-segment data available</div>
            ) : (
              <div className="table-wrapper">
                <table className="cross-segment-table">
                  <thead>
                    <tr>
                      <th>Curriculum</th>
                      <th>Country</th>
                      <th>Children</th>
                      <th>Active (30d)</th>
                      <th>Activity Rate</th>
                      <th>Avg Lessons</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crossSegments.segments.map((segment, idx) => {
                      const activityRate = segment.childrenCount > 0
                        ? Math.round((segment.activeCount / segment.childrenCount) * 100)
                        : 0;

                      return (
                        <tr key={idx}>
                          <td className="curriculum">
                            <span className="curriculum-badge">{segment.curriculum}</span>
                          </td>
                          <td className="country">{segment.country}</td>
                          <td className="children">{segment.childrenCount.toLocaleString()}</td>
                          <td className="active">{segment.activeCount.toLocaleString()}</td>
                          <td className="rate">
                            <div className="rate-bar-container">
                              <div
                                className="rate-bar"
                                style={{ width: `${activityRate}%` }}
                              />
                            </div>
                            <span className="rate-value">{activityRate}%</span>
                          </td>
                          <td className="lessons">{segment.avgLessons}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Summary Cards */}
          {crossSegments?.totals && (
            <div className="summary-row">
              <div className="summary-card">
                <h4>Top Curricula</h4>
                <div className="summary-list">
                  {crossSegments.totals.byCurriculum.slice(0, 5).map((c, idx) => (
                    <div key={c.curriculum} className="summary-item">
                      <span className="rank">#{idx + 1}</span>
                      <span className="name">{c.curriculum}</span>
                      <span className="count">{c.count.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="summary-card">
                <h4>Top Countries</h4>
                <div className="summary-list">
                  {crossSegments.totals.byCountry.slice(0, 5).map((c, idx) => (
                    <div key={c.country} className="summary-item">
                      <span className="rank">#{idx + 1}</span>
                      <span className="name">{c.country}</span>
                      <span className="count">{c.count.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <style>{`
        .segments-tab {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .charts-row {
          width: 100%;
        }

        .charts-row.two-col {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .cross-segment-section {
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

        .cross-segment-table {
          width: 100%;
          border-collapse: collapse;
        }

        .cross-segment-table th,
        .cross-segment-table td {
          padding: 12px 16px;
          text-align: left;
          border-bottom: 1px solid #2d2d44;
        }

        .cross-segment-table th {
          background: #0f0f1a;
          color: #9ca3af;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .cross-segment-table td {
          color: #ffffff;
          font-size: 0.875rem;
        }

        .cross-segment-table td.country {
          color: #9ca3af;
        }

        .curriculum-badge {
          display: inline-block;
          padding: 4px 8px;
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .cross-segment-table td.rate {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .rate-bar-container {
          width: 80px;
          height: 8px;
          background: #2d2d44;
          border-radius: 4px;
          overflow: hidden;
        }

        .rate-bar {
          height: 100%;
          background: linear-gradient(90deg, #10b981 0%, #14b8a6 100%);
          border-radius: 4px;
          transition: width 0.3s ease;
        }

        .rate-value {
          color: #10b981;
          font-weight: 600;
          min-width: 40px;
        }

        .cross-segment-table tbody tr:hover {
          background: rgba(59, 130, 246, 0.05);
        }

        .summary-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .summary-card {
          background: #1a1a2e;
          border: 3px solid #2d2d44;
          border-radius: 12px;
          box-shadow: 4px 4px 0 0 #000;
          padding: 20px 24px;
        }

        .summary-card h4 {
          margin: 0 0 16px 0;
          font-size: 1rem;
          font-weight: 600;
          color: #ffffff;
        }

        .summary-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .summary-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .summary-item .rank {
          color: #6b7280;
          font-size: 0.75rem;
          font-weight: 600;
          min-width: 24px;
        }

        .summary-item .name {
          flex: 1;
          color: #ffffff;
          font-size: 0.875rem;
        }

        .summary-item .count {
          color: #9ca3af;
          font-size: 0.875rem;
          background: #2d2d44;
          padding: 2px 8px;
          border-radius: 4px;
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

        @media (max-width: 1024px) {
          .charts-row.two-col,
          .summary-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default SegmentsTab;
