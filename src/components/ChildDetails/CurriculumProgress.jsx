import React, { useState, useEffect } from 'react';
import { progressAPI } from '../../services/api/progressAPI';

/**
 * CurriculumProgress - Displays curriculum coverage and mastery stats for a child
 * Used in ChildDetailsPage to show standards-based progress
 */
const CurriculumProgress = ({ childId }) => {
  const [coverage, setCoverage] = useState(null);
  const [subjectProgress, setSubjectProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProgress = async () => {
      if (!childId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch coverage and subject progress in parallel
        const [coverageRes, subjectRes] = await Promise.all([
          progressAPI.getCurriculumCoverage(childId),
          progressAPI.getProgressBySubject(childId),
        ]);

        if (coverageRes.success) {
          setCoverage(coverageRes.data);
        }

        if (subjectRes.success) {
          setSubjectProgress(subjectRes.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch curriculum progress:', err);
        setError(err.message || 'Failed to load curriculum progress');
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [childId]);

  // Loading state
  if (loading) {
    return (
      <div className="curriculum-progress-section">
        <h4>Curriculum Progress</h4>
        <div className="curriculum-loading">
          <div className="loading-pulse"></div>
          <span>Loading curriculum data...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="curriculum-progress-section">
        <h4>Curriculum Progress</h4>
        <div className="curriculum-error">
          <span>Unable to load curriculum data</span>
        </div>
      </div>
    );
  }

  // No data state
  if (!coverage || coverage.totalStandards === 0) {
    return (
      <div className="curriculum-progress-section">
        <h4>Curriculum Progress</h4>
        <div className="curriculum-empty">
          <span className="empty-icon">📚</span>
          <p>No curriculum standards found</p>
          <span className="empty-hint">
            Standards will be tracked as your child completes quizzes and flashcards
          </span>
        </div>
      </div>
    );
  }

  // Get mastery level color
  const getMasteryColor = (status) => {
    switch (status) {
      case 'MASTERED':
        return '#10B981'; // Emerald green
      case 'PROFICIENT':
        return '#3B82F6'; // Blue
      case 'APPROACHING':
        return '#F59E0B'; // Amber
      case 'IN_PROGRESS':
        return '#8B5CF6'; // Purple
      default:
        return '#9CA3AF'; // Gray
    }
  };

  // Subject icon mapping
  const getSubjectIcon = (subject) => {
    const icons = {
      MATH: '🔢',
      SCIENCE: '🔬',
      ENGLISH: '📚',
      ARABIC: '🌙',
      ISLAMIC_STUDIES: '☪️',
      SOCIAL_STUDIES: '🌍',
      ART: '🎨',
      MUSIC: '🎵',
    };
    return icons[subject?.toUpperCase()] || '📝';
  };

  return (
    <div className="curriculum-progress-section">
      <h4>Curriculum Progress</h4>

      {/* Overall Coverage Stats */}
      <div className="coverage-overview">
        <div className="coverage-main">
          <div className="coverage-circle">
            <svg viewBox="0 0 36 36" className="coverage-ring">
              <path
                className="coverage-ring-bg"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="coverage-ring-fill"
                strokeDasharray={`${coverage.masteryPercent}, 100`}
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="coverage-percent">
              <span className="percent-value">{coverage.masteryPercent}</span>
              <span className="percent-symbol">%</span>
            </div>
          </div>
          <span className="coverage-label">Mastery Rate</span>
        </div>

        <div className="mastery-breakdown">
          <div className="mastery-stat mastered">
            <span className="stat-dot" style={{ backgroundColor: getMasteryColor('MASTERED') }}></span>
            <span className="stat-count">{coverage.mastered}</span>
            <span className="stat-label">Mastered</span>
          </div>
          <div className="mastery-stat proficient">
            <span className="stat-dot" style={{ backgroundColor: getMasteryColor('PROFICIENT') }}></span>
            <span className="stat-count">{coverage.proficient}</span>
            <span className="stat-label">Proficient</span>
          </div>
          <div className="mastery-stat approaching">
            <span className="stat-dot" style={{ backgroundColor: getMasteryColor('APPROACHING') }}></span>
            <span className="stat-count">{coverage.approaching}</span>
            <span className="stat-label">Approaching</span>
          </div>
          <div className="mastery-stat in-progress">
            <span className="stat-dot" style={{ backgroundColor: getMasteryColor('IN_PROGRESS') }}></span>
            <span className="stat-count">{coverage.inProgress}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
      </div>

      {/* Coverage Progress Bar */}
      <div className="coverage-bar-section">
        <div className="coverage-bar-header">
          <span className="bar-label">Standards Covered</span>
          <span className="bar-value">
            {coverage.mastered + coverage.proficient + coverage.approaching + coverage.inProgress} / {coverage.totalStandards}
          </span>
        </div>
        <div className="coverage-bar">
          <div
            className="bar-segment mastered"
            style={{
              width: `${(coverage.mastered / coverage.totalStandards) * 100}%`,
              backgroundColor: getMasteryColor('MASTERED'),
            }}
            title={`${coverage.mastered} Mastered`}
          ></div>
          <div
            className="bar-segment proficient"
            style={{
              width: `${(coverage.proficient / coverage.totalStandards) * 100}%`,
              backgroundColor: getMasteryColor('PROFICIENT'),
            }}
            title={`${coverage.proficient} Proficient`}
          ></div>
          <div
            className="bar-segment approaching"
            style={{
              width: `${(coverage.approaching / coverage.totalStandards) * 100}%`,
              backgroundColor: getMasteryColor('APPROACHING'),
            }}
            title={`${coverage.approaching} Approaching`}
          ></div>
          <div
            className="bar-segment in-progress"
            style={{
              width: `${(coverage.inProgress / coverage.totalStandards) * 100}%`,
              backgroundColor: getMasteryColor('IN_PROGRESS'),
            }}
            title={`${coverage.inProgress} In Progress`}
          ></div>
        </div>
        <span className="coverage-bar-hint">{coverage.coveragePercent}% of standards touched</span>
      </div>

      {/* Progress by Subject */}
      {subjectProgress.length > 0 && (
        <div className="subject-progress-section">
          <h5>By Subject</h5>
          <div className="subject-list">
            {subjectProgress.map((item, index) => (
              <div key={index} className="subject-item">
                <div className="subject-header">
                  <span className="subject-icon">{getSubjectIcon(item.subject)}</span>
                  <span className="subject-name">{item.subject}</span>
                  <span className="subject-strand">{item.strand}</span>
                </div>
                <div className="subject-progress-bar">
                  <div
                    className="subject-bar-fill"
                    style={{
                      width: `${item.coveragePercent}%`,
                      backgroundColor: item.coveragePercent >= 70 ? getMasteryColor('MASTERED') :
                                       item.coveragePercent >= 40 ? getMasteryColor('PROFICIENT') :
                                       getMasteryColor('APPROACHING'),
                    }}
                  ></div>
                </div>
                <div className="subject-stats">
                  <span className="subject-mastered">{item.mastered}/{item.totalStandards}</span>
                  <span className="subject-percent">{item.coveragePercent}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .curriculum-progress-section {
          margin-top: 24px;
        }

        .curriculum-progress-section h4 {
          font-size: 1rem;
          font-weight: 600;
          color: #1F2937;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .curriculum-progress-section h4::before {
          content: '🎯';
        }

        .curriculum-loading,
        .curriculum-error,
        .curriculum-empty {
          background: #F9FAFB;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          color: #6B7280;
        }

        .curriculum-empty .empty-icon {
          font-size: 2rem;
          display: block;
          margin-bottom: 8px;
        }

        .curriculum-empty .empty-hint {
          font-size: 0.85rem;
          color: #9CA3AF;
        }

        .loading-pulse {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #10B981, #3B82F6);
          margin: 0 auto 12px;
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }

        /* Coverage Overview */
        .coverage-overview {
          display: flex;
          align-items: center;
          gap: 32px;
          background: linear-gradient(135deg, #F0FDF4, #ECFDF5);
          border: 1px solid #D1FAE5;
          border-radius: 16px;
          padding: 20px 24px;
          margin-bottom: 16px;
        }

        .coverage-main {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .coverage-circle {
          position: relative;
          width: 80px;
          height: 80px;
        }

        .coverage-ring {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .coverage-ring-bg {
          fill: none;
          stroke: #E5E7EB;
          stroke-width: 3;
        }

        .coverage-ring-fill {
          fill: none;
          stroke: #10B981;
          stroke-width: 3;
          stroke-linecap: round;
          transition: stroke-dasharray 0.5s ease;
        }

        .coverage-percent {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          align-items: baseline;
        }

        .percent-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: #10B981;
        }

        .percent-symbol {
          font-size: 0.85rem;
          color: #6B7280;
        }

        .coverage-label {
          font-size: 0.8rem;
          color: #6B7280;
          font-weight: 500;
        }

        /* Mastery Breakdown */
        .mastery-breakdown {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          flex: 1;
        }

        .mastery-stat {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }

        .stat-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .stat-count {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1F2937;
        }

        .mastery-stat .stat-label {
          font-size: 0.75rem;
          color: #6B7280;
        }

        /* Coverage Bar */
        .coverage-bar-section {
          background: #F9FAFB;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 16px;
        }

        .coverage-bar-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .bar-label {
          font-size: 0.85rem;
          color: #374151;
          font-weight: 500;
        }

        .bar-value {
          font-size: 0.85rem;
          color: #6B7280;
        }

        .coverage-bar {
          height: 12px;
          background: #E5E7EB;
          border-radius: 6px;
          display: flex;
          overflow: hidden;
        }

        .bar-segment {
          height: 100%;
          transition: width 0.3s ease;
        }

        .bar-segment:first-child {
          border-radius: 6px 0 0 6px;
        }

        .bar-segment:last-child {
          border-radius: 0 6px 6px 0;
        }

        .coverage-bar-hint {
          display: block;
          font-size: 0.75rem;
          color: #9CA3AF;
          margin-top: 6px;
          text-align: right;
        }

        /* Subject Progress */
        .subject-progress-section h5 {
          font-size: 0.9rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 12px;
        }

        .subject-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .subject-item {
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 10px;
          padding: 12px;
        }

        .subject-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .subject-icon {
          font-size: 1.1rem;
        }

        .subject-name {
          font-weight: 600;
          color: #1F2937;
          font-size: 0.9rem;
        }

        .subject-strand {
          font-size: 0.75rem;
          color: #6B7280;
          background: #F3F4F6;
          padding: 2px 8px;
          border-radius: 4px;
          margin-left: auto;
        }

        .subject-progress-bar {
          height: 6px;
          background: #E5E7EB;
          border-radius: 3px;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .subject-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        .subject-stats {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
        }

        .subject-mastered {
          color: #6B7280;
        }

        .subject-percent {
          font-weight: 600;
          color: #374151;
        }

        /* Responsive */
        @media (max-width: 640px) {
          .coverage-overview {
            flex-direction: column;
            gap: 16px;
          }

          .mastery-breakdown {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default CurriculumProgress;
