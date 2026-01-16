import React, { useState, useEffect } from 'react';
import { progressAPI } from '../../services/api/progressAPI';

/**
 * CurriculumProgress - Curriculum-specific progress display for parents
 * Renders metrics differently based on child's curriculum type:
 * - British: Working towards / At expected / Greater depth bars
 * - CBSE: Big percentage score + questions attempted + trend arrow
 * - American: Star rating + "standards mastered" celebration
 * - IB: Conceptual understanding levels + learner profile badges
 */
const CurriculumProgress = ({ childId, stats, curriculumType = 'AMERICAN' }) => {
  const [subjectProgress, setSubjectProgress] = useState([]);
  const [progressReport, setProgressReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      if (!childId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const subjectRes = await progressAPI.getProgressBySubject(childId);
        if (subjectRes.success && subjectRes.data) {
          setSubjectProgress(subjectRes.data);
        }

        // Try to fetch progress report (may not be available yet)
        try {
          const reportRes = await progressAPI.getProgressReport(childId);
          if (reportRes.success && reportRes.data) {
            setProgressReport(reportRes.data);
          }
        } catch {
          // Progress report endpoint may not exist yet, that's ok
        }
      } catch (err) {
        console.error('Failed to fetch learning progress:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [childId]);

  // Group topics by subject
  const topicsBySubject = subjectProgress.reduce((acc, item) => {
    const subject = item.subject || 'General';
    if (!acc[subject]) {
      acc[subject] = [];
    }
    acc[subject].push(item.strand);
    return acc;
  }, {});

  // Subject display info
  const subjectInfo = {
    MATH: { icon: '🧮', label: 'Math', color: '#8B5CF6' },
    SCIENCE: { icon: '🔬', label: 'Science', color: '#10B981' },
    ENGLISH: { icon: '📖', label: 'English', color: '#3B82F6' },
    ARABIC: { icon: '🌙', label: 'Arabic', color: '#F59E0B' },
    ISLAMIC_STUDIES: { icon: '☪️', label: 'Islamic Studies', color: '#6366F1' },
    SOCIAL_STUDIES: { icon: '🌍', label: 'Social Studies', color: '#EC4899' },
    HISTORY: { icon: '🏛️', label: 'History', color: '#8B5CF6' },
    GEOGRAPHY: { icon: '🗺️', label: 'Geography', color: '#14B8A6' },
    ART: { icon: '🎨', label: 'Art', color: '#F472B6' },
    MUSIC: { icon: '🎵', label: 'Music', color: '#A855F7' },
  };

  const getSubjectInfo = (subject) => {
    return subjectInfo[subject?.toUpperCase()] || { icon: '📚', label: subject, color: '#6B7280' };
  };

  // Curriculum-specific metric rendering
  const renderCurriculumMetrics = () => {
    if (!progressReport?.metrics) return null;

    switch (curriculumType) {
      case 'BRITISH':
        return renderBritishMetrics(progressReport.metrics.british);
      case 'INDIAN_CBSE':
      case 'INDIAN_ICSE':
        return renderCBSEMetrics(progressReport.metrics.cbse);
      case 'AMERICAN':
        return renderAmericanMetrics(progressReport.metrics.american);
      case 'IB':
        return renderIBMetrics(progressReport.metrics.ib);
      default:
        return renderAmericanMetrics(progressReport.metrics.american);
    }
  };

  // British National Curriculum metrics
  const renderBritishMetrics = (metrics) => {
    if (!metrics) return null;
    const total = metrics.workingTowards + metrics.atExpected + metrics.greaterDepth;
    if (total === 0) return null;

    const workingPct = Math.round((metrics.workingTowards / total) * 100);
    const expectedPct = Math.round((metrics.atExpected / total) * 100);
    const depthPct = Math.round((metrics.greaterDepth / total) * 100);

    return (
      <div className="curriculum-metrics british-metrics">
        <h5 className="metrics-title">Progress Against NC Expectations</h5>

        <div className="progress-bars">
          <div className="progress-row">
            <span className="progress-label">Working towards</span>
            <div className="progress-bar-container">
              <div
                className="progress-bar working-towards"
                style={{ width: `${workingPct}%` }}
              />
            </div>
            <span className="progress-value">{metrics.workingTowards}</span>
          </div>

          <div className="progress-row">
            <span className="progress-label">At expected</span>
            <div className="progress-bar-container">
              <div
                className="progress-bar at-expected"
                style={{ width: `${expectedPct}%` }}
              />
            </div>
            <span className="progress-value">{metrics.atExpected}</span>
          </div>

          <div className="progress-row">
            <span className="progress-label">Greater depth</span>
            <div className="progress-bar-container">
              <div
                className="progress-bar greater-depth"
                style={{ width: `${depthPct}%` }}
              />
            </div>
            <span className="progress-value">{metrics.greaterDepth}</span>
          </div>
        </div>

        {metrics.satsPrep && (
          <div className="sats-status">
            <span className="sats-label">SATs Preparation:</span>
            <span className={`sats-value ${metrics.satsPrep.toLowerCase().replace(' ', '-')}`}>
              {metrics.satsPrep}
            </span>
          </div>
        )}
      </div>
    );
  };

  // CBSE/ICSE metrics
  const renderCBSEMetrics = (metrics) => {
    if (!metrics) return null;

    const getTrendIcon = (trend) => {
      if (trend === 'improving') return '📈';
      if (trend === 'declining') return '📉';
      return '➡️';
    };

    return (
      <div className="curriculum-metrics cbse-metrics">
        <h5 className="metrics-title">Weekly Performance</h5>

        <div className="score-display">
          <div className="big-score">
            <span className="score-value">{metrics.averageScore}</span>
            <span className="score-unit">%</span>
          </div>
          <span className="score-label">Average Score</span>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <span className="stat-number">{metrics.questionsAttempted}</span>
            <span className="stat-text">Questions Attempted</span>
          </div>
          <div className="stat-box">
            <span className="trend-icon">{getTrendIcon(metrics.improvementTrend)}</span>
            <span className="stat-text trend-text">
              {metrics.improvementTrend === 'improving' ? 'Improving' :
               metrics.improvementTrend === 'declining' ? 'Needs Focus' : 'Stable'}
            </span>
          </div>
        </div>

        {metrics.chaptersCompleted?.length > 0 && (
          <div className="chapters-completed">
            <span className="chapters-label">Topics Covered:</span>
            <div className="chapter-tags">
              {metrics.chaptersCompleted.slice(0, 4).map((chapter, idx) => (
                <span key={idx} className="chapter-tag">{chapter}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // American Common Core metrics
  const renderAmericanMetrics = (metrics) => {
    if (!metrics) return null;

    const renderStars = (count) => {
      return Array(5).fill(0).map((_, i) => (
        <span key={i} className={`star ${i < count ? 'filled' : 'empty'}`}>
          {i < count ? '⭐' : '☆'}
        </span>
      ));
    };

    return (
      <div className="curriculum-metrics american-metrics">
        <h5 className="metrics-title">Learning Progress</h5>

        <div className="mastery-celebration">
          <div className="mastery-count">
            <span className="mastery-number">{metrics.standardsMastered}</span>
            <span className="mastery-label">Standards Mastered!</span>
          </div>
          <div className="in-progress-count">
            <span className="progress-number">{metrics.standardsInProgress}</span>
            <span className="progress-label">in progress</span>
          </div>
        </div>

        <div className="effort-section">
          <span className="effort-label">Effort Score</span>
          <div className="star-rating">
            {renderStars(metrics.effortScore)}
          </div>
        </div>

        <div className="growth-indicator">
          <span className="growth-icon">🌱</span>
          <span className="growth-text">{metrics.growthIndicator}</span>
        </div>
      </div>
    );
  };

  // IB PYP metrics
  const renderIBMetrics = (metrics) => {
    if (!metrics) return null;

    const getUnderstandingLevel = (level) => {
      const levels = {
        emerging: { color: '#FEF3C7', borderColor: '#F59E0B', label: 'Emerging' },
        developing: { color: '#DBEAFE', borderColor: '#3B82F6', label: 'Developing' },
        deep: { color: '#D1FAE5', borderColor: '#10B981', label: 'Deep' },
        extending: { color: '#EDE9FE', borderColor: '#8B5CF6', label: 'Extending' },
      };
      return levels[level] || levels.emerging;
    };

    const understandingStyle = getUnderstandingLevel(metrics.conceptualUnderstanding);

    return (
      <div className="curriculum-metrics ib-metrics">
        <h5 className="metrics-title">Learning Journey</h5>

        <div
          className="understanding-card"
          style={{
            backgroundColor: understandingStyle.color,
            borderColor: understandingStyle.borderColor
          }}
        >
          <span className="understanding-label">Conceptual Understanding</span>
          <span className="understanding-level">{understandingStyle.label}</span>
        </div>

        <div className="inquiry-section">
          <span className="inquiry-label">Inquiry Skills</span>
          <p className="inquiry-text">{metrics.inquirySkills}</p>
        </div>

        <div className="learner-profile">
          <span className="profile-label">Learner Profile Attributes</span>
          <div className="profile-badges">
            {metrics.learnerProfileAttributes?.map((attr, idx) => (
              <span key={idx} className="profile-badge">{attr}</span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Get encouraging message based on activity and curriculum
  const getEncouragement = () => {
    const topicCount = Object.keys(topicsBySubject).length;
    const lessonCount = stats?.lessonsCompleted || 0;

    // Curriculum-specific encouragement messages
    const messages = {
      BRITISH: {
        start: { emoji: '🚀', message: "Ready to begin mastering new concepts!" },
        progress: { emoji: '⭐', message: "Building strong foundations!" },
        multi: { emoji: '🌟', message: "Achieving depth across subjects!" },
        default: { emoji: '💪', message: "Making excellent progress!" },
      },
      INDIAN_CBSE: {
        start: { emoji: '🚀', message: "Ready to excel in your studies!" },
        progress: { emoji: '⭐', message: "Good practice makes perfect!" },
        multi: { emoji: '🌟', message: "Excellent coverage across chapters!" },
        default: { emoji: '💪', message: "Showing improvement!" },
      },
      AMERICAN: {
        start: { emoji: '🚀', message: "Ready to start the learning adventure!" },
        progress: { emoji: '⭐', message: "Great start! Keep exploring!" },
        multi: { emoji: '🌟', message: "Wow! Learning across multiple subjects!" },
        default: { emoji: '💪', message: "Making great growth!" },
      },
      IB: {
        start: { emoji: '🚀', message: "Ready to explore and discover!" },
        progress: { emoji: '⭐', message: "Curious minds are growing!" },
        multi: { emoji: '🌟', message: "Making wonderful connections!" },
        default: { emoji: '💪', message: "Developing as an inquirer!" },
      },
    };

    const currMessages = messages[curriculumType] || messages.AMERICAN;

    if (lessonCount === 0) {
      return currMessages.start;
    } else if (lessonCount < 3) {
      return currMessages.progress;
    } else if (topicCount >= 3) {
      return currMessages.multi;
    } else {
      return currMessages.default;
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="learning-journey-section">
        <h4 className="section-title">
          <span className="title-icon">📚</span>
          Learning Journey
        </h4>
        <div className="loading-state">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  const hasTopics = Object.keys(topicsBySubject).length > 0;
  const encouragement = getEncouragement();

  return (
    <div className="learning-journey-section">
      <h4 className="section-title">
        <span className="title-icon">📚</span>
        Learning Journey
      </h4>

      {/* Encouragement Banner */}
      <div className="encouragement-banner">
        <span className="encouragement-emoji">{encouragement.emoji}</span>
        <span className="encouragement-message">{encouragement.message}</span>
      </div>

      {/* Curriculum-Specific Metrics */}
      {renderCurriculumMetrics()}

      {/* Progress Report Summary */}
      {progressReport?.summary && (
        <div className="summary-section">
          <p className="summary-text">{progressReport.summary}</p>
        </div>
      )}

      {/* Topics Explored */}
      {hasTopics ? (
        <div className="topics-explored">
          <h5 className="topics-title">Topics Explored</h5>
          <div className="subject-cards">
            {Object.entries(topicsBySubject).map(([subject, topics]) => {
              const info = getSubjectInfo(subject);
              return (
                <div
                  key={subject}
                  className="subject-card"
                  style={{ borderLeftColor: info.color }}
                >
                  <div className="subject-header">
                    <span className="subject-icon">{info.icon}</span>
                    <span className="subject-label">{info.label}</span>
                  </div>
                  <div className="topic-tags">
                    {topics.slice(0, 3).map((topic, idx) => (
                      <span key={idx} className="topic-tag" style={{ backgroundColor: `${info.color}15`, color: info.color }}>
                        {topic}
                      </span>
                    ))}
                    {topics.length > 3 && (
                      <span className="topic-more">+{topics.length - 3} more</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="empty-topics">
          <span className="empty-icon">🎯</span>
          <p className="empty-text">No topics explored yet</p>
          <span className="empty-hint">Complete lessons and quizzes to see what topics your child is learning!</span>
        </div>
      )}

      {/* Quick Stats */}
      {stats && (stats.lessonsCompleted > 0 || stats.quizzesTaken > 0) && (
        <div className="quick-stats">
          {stats.lessonsCompleted > 0 && (
            <div className="stat-item">
              <span className="stat-icon">✅</span>
              <span className="stat-value">{stats.lessonsCompleted}</span>
              <span className="stat-label">{stats.lessonsCompleted === 1 ? 'Lesson' : 'Lessons'} Completed</span>
            </div>
          )}
          {stats.quizzesTaken > 0 && (
            <div className="stat-item">
              <span className="stat-icon">🎯</span>
              <span className="stat-value">{stats.quizzesTaken}</span>
              <span className="stat-label">{stats.quizzesTaken === 1 ? 'Quiz' : 'Quizzes'} Taken</span>
            </div>
          )}
        </div>
      )}

      <style>{`
        .learning-journey-section {
          margin-top: 24px;
        }

        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: #1F2937;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .title-icon {
          font-size: 1.1rem;
        }

        /* Encouragement Banner */
        .encouragement-banner {
          background: linear-gradient(135deg, #FEF3C7, #FDE68A);
          border: 2px solid #F59E0B;
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .encouragement-emoji {
          font-size: 1.5rem;
        }

        .encouragement-message {
          font-size: 0.95rem;
          font-weight: 600;
          color: #92400E;
        }

        /* Curriculum Metrics Common Styles */
        .curriculum-metrics {
          background: white;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 16px;
        }

        .metrics-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: #6B7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }

        /* British Metrics Styles */
        .progress-bars {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .progress-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .progress-label {
          width: 100px;
          font-size: 0.85rem;
          color: #4B5563;
        }

        .progress-bar-container {
          flex: 1;
          height: 20px;
          background: #F3F4F6;
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          border-radius: 10px;
          transition: width 0.5s ease;
        }

        .progress-bar.working-towards {
          background: linear-gradient(90deg, #FEE2E2, #FECACA);
        }

        .progress-bar.at-expected {
          background: linear-gradient(90deg, #DBEAFE, #BFDBFE);
        }

        .progress-bar.greater-depth {
          background: linear-gradient(90deg, #D1FAE5, #A7F3D0);
        }

        .progress-value {
          width: 30px;
          text-align: right;
          font-weight: 600;
          color: #374151;
        }

        .sats-status {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #E5E7EB;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .sats-label {
          font-size: 0.85rem;
          color: #6B7280;
        }

        .sats-value {
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 0.85rem;
        }

        .sats-value.well-prepared {
          background: #D1FAE5;
          color: #065F46;
        }

        .sats-value.on-track {
          background: #DBEAFE;
          color: #1E40AF;
        }

        .sats-value.additional-support-recommended {
          background: #FEF3C7;
          color: #92400E;
        }

        /* CBSE Metrics Styles */
        .score-display {
          text-align: center;
          margin-bottom: 16px;
        }

        .big-score {
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }

        .score-value {
          font-size: 3rem;
          font-weight: 700;
          color: #8B5CF6;
          line-height: 1;
        }

        .score-unit {
          font-size: 1.5rem;
          font-weight: 600;
          color: #A78BFA;
          margin-top: 0.5rem;
        }

        .score-label {
          font-size: 0.85rem;
          color: #6B7280;
        }

        .stats-row {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }

        .stat-box {
          flex: 1;
          background: #F9FAFB;
          border-radius: 10px;
          padding: 12px;
          text-align: center;
        }

        .stat-number {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: #374151;
        }

        .trend-icon {
          font-size: 1.5rem;
        }

        .stat-text {
          font-size: 0.75rem;
          color: #6B7280;
        }

        .chapters-completed {
          margin-top: 12px;
        }

        .chapters-label {
          font-size: 0.85rem;
          color: #6B7280;
          display: block;
          margin-bottom: 8px;
        }

        .chapter-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .chapter-tag {
          font-size: 0.75rem;
          background: #EDE9FE;
          color: #7C3AED;
          padding: 4px 10px;
          border-radius: 20px;
        }

        /* American Metrics Styles */
        .mastery-celebration {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          margin-bottom: 16px;
        }

        .mastery-count {
          text-align: center;
        }

        .mastery-number {
          display: block;
          font-size: 3rem;
          font-weight: 700;
          color: #10B981;
          line-height: 1;
        }

        .mastery-label {
          font-size: 0.85rem;
          color: #047857;
          font-weight: 600;
        }

        .in-progress-count {
          text-align: center;
          padding: 12px;
          background: #FEF3C7;
          border-radius: 10px;
        }

        .progress-number {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: #92400E;
        }

        .progress-label {
          font-size: 0.75rem;
          color: #B45309;
        }

        .effort-section {
          text-align: center;
          margin-bottom: 12px;
        }

        .effort-label {
          font-size: 0.85rem;
          color: #6B7280;
          display: block;
          margin-bottom: 8px;
        }

        .star-rating {
          font-size: 1.5rem;
        }

        .star.filled {
          opacity: 1;
        }

        .star.empty {
          opacity: 0.3;
        }

        .growth-indicator {
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          border-radius: 10px;
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .growth-icon {
          font-size: 1.25rem;
        }

        .growth-text {
          font-weight: 600;
          color: #047857;
        }

        /* IB Metrics Styles */
        .understanding-card {
          border: 2px solid;
          border-radius: 12px;
          padding: 16px;
          text-align: center;
          margin-bottom: 16px;
        }

        .understanding-label {
          display: block;
          font-size: 0.75rem;
          color: #6B7280;
          margin-bottom: 4px;
        }

        .understanding-level {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1F2937;
        }

        .inquiry-section {
          margin-bottom: 16px;
        }

        .inquiry-label {
          font-size: 0.85rem;
          color: #6B7280;
          display: block;
          margin-bottom: 4px;
        }

        .inquiry-text {
          font-size: 0.9rem;
          color: #374151;
          margin: 0;
          font-style: italic;
        }

        .learner-profile {
          margin-top: 12px;
        }

        .profile-label {
          font-size: 0.85rem;
          color: #6B7280;
          display: block;
          margin-bottom: 8px;
        }

        .profile-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .profile-badge {
          background: linear-gradient(135deg, #EDE9FE, #DDD6FE);
          color: #6D28D9;
          font-size: 0.85rem;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 20px;
        }

        /* Summary Section */
        .summary-section {
          background: #F9FAFB;
          border-radius: 10px;
          padding: 14px;
          margin-bottom: 16px;
        }

        .summary-text {
          font-size: 0.9rem;
          color: #374151;
          margin: 0;
          line-height: 1.5;
        }

        /* Topics Explored */
        .topics-explored {
          margin-bottom: 16px;
        }

        .topics-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: #6B7280;
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .subject-cards {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .subject-card {
          background: white;
          border: 1px solid #E5E7EB;
          border-left: 4px solid;
          border-radius: 10px;
          padding: 12px 14px;
        }

        .subject-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .subject-icon {
          font-size: 1.2rem;
        }

        .subject-label {
          font-weight: 600;
          color: #1F2937;
          font-size: 0.95rem;
        }

        .topic-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .topic-tag {
          font-size: 0.75rem;
          padding: 4px 10px;
          border-radius: 20px;
          font-weight: 500;
        }

        .topic-more {
          font-size: 0.75rem;
          color: #9CA3AF;
          padding: 4px 8px;
        }

        /* Empty State */
        .empty-topics {
          background: #F9FAFB;
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          margin-bottom: 16px;
        }

        .empty-icon {
          font-size: 2rem;
          display: block;
          margin-bottom: 8px;
        }

        .empty-text {
          font-weight: 600;
          color: #374151;
          margin-bottom: 4px;
        }

        .empty-hint {
          font-size: 0.85rem;
          color: #9CA3AF;
        }

        /* Quick Stats */
        .quick-stats {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .stat-item {
          flex: 1;
          min-width: 120px;
          background: #F0FDF4;
          border: 1px solid #D1FAE5;
          border-radius: 10px;
          padding: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stat-icon {
          font-size: 1.2rem;
        }

        .stat-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: #059669;
        }

        .stat-label {
          font-size: 0.75rem;
          color: #6B7280;
        }

        /* Loading */
        .loading-state {
          display: flex;
          justify-content: center;
          padding: 32px;
        }

        .loading-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid #E5E7EB;
          border-top-color: #10B981;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive */
        @media (max-width: 480px) {
          .quick-stats {
            flex-direction: column;
          }

          .stat-item {
            min-width: auto;
          }

          .mastery-celebration {
            flex-direction: column;
            gap: 12px;
          }

          .stats-row {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default CurriculumProgress;
