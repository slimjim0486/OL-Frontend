import React, { useState, useEffect } from 'react';
import { progressAPI } from '../../services/api/progressAPI';

/**
 * LearningJourney - Simple, parent-friendly view of what topics the child has explored
 * Replaces complex mastery metrics with encouraging, easy-to-understand information
 */
const CurriculumProgress = ({ childId, stats }) => {
  const [subjectProgress, setSubjectProgress] = useState([]);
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

  // Get encouraging message based on activity
  const getEncouragement = () => {
    const topicCount = Object.keys(topicsBySubject).length;
    const lessonCount = stats?.lessonsCompleted || 0;

    if (lessonCount === 0) {
      return { emoji: '🚀', message: "Ready to start the learning adventure!" };
    } else if (lessonCount < 3) {
      return { emoji: '⭐', message: "Great start! Keep exploring!" };
    } else if (topicCount >= 3) {
      return { emoji: '🌟', message: "Wow! Learning across multiple subjects!" };
    } else {
      return { emoji: '💪', message: "Making great progress!" };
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
        }
      `}</style>
    </div>
  );
};

export default CurriculumProgress;
