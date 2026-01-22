/**
 * DownloadNotificationDemo.jsx
 *
 * Interactive demo showcasing the hybrid download notification strategy.
 * Test the full flow: first download shows modal, subsequent shows banner.
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useDownloadNotifications from './useDownloadNotifications';
import './DownloadNotificationDemo.css';

const DownloadNotificationDemo = () => {
  const [downloadCounter, setDownloadCounter] = useState(0);

  const {
    notifyDownload,
    downloadHistory,
    clearHistory,
    isFirstDownload,
    DownloadNotificationSystem
  } = useDownloadNotifications({
    teacherEmail: 'teacher@school.edu',
    onNavigateToDownloads: () => {
      alert('Navigating to /teacher/downloads...');
    }
  });

  const simulateDownload = useCallback(() => {
    const fileTypes = ['PowerPoint', 'PDF', 'Word'];
    const subjects = ['Fractions', 'Ecosystems', 'Ancient_Rome', 'Grammar', 'Geometry'];

    const newCounter = downloadCounter + 1;
    setDownloadCounter(newCounter);

    notifyDownload({
      fileName: `${subjects[Math.floor(Math.random() * subjects.length)]}_Lesson_${newCounter}.pptx`,
      fileType: fileTypes[Math.floor(Math.random() * fileTypes.length)],
      emailSent: true
    });
  }, [downloadCounter, notifyDownload]);

  const resetSession = () => {
    sessionStorage.removeItem('orbit_teacher_first_download_shown');
    clearHistory();
    setDownloadCounter(0);
    window.location.reload();
  };

  return (
    <div className="demo-page">
      {/* Hero section */}
      <header className="demo-hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="hero-badge">UX Demo</span>
          <h1>Download Notifications</h1>
          <p>
            A hybrid strategy that teaches users on first download,
            then stays out of the way while remaining helpful.
          </p>
        </motion.div>
      </header>

      {/* Status card */}
      <motion.section
        className="status-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <div className="status-card">
          <div className="status-row">
            <span className="status-label">Session State</span>
            <span className={`status-value ${isFirstDownload ? 'state-new' : 'state-returning'}`}>
              {isFirstDownload ? '🆕 New Session' : '✓ Returning User'}
            </span>
          </div>
          <div className="status-row">
            <span className="status-label">Downloads This Session</span>
            <span className="status-value">{downloadHistory.length}</span>
          </div>
          <div className="status-row">
            <span className="status-label">Next Download Shows</span>
            <span className="status-value highlight">
              {isFirstDownload ? '📋 Full Modal' : '🔔 Toast Banner'}
            </span>
          </div>
        </div>
      </motion.section>

      {/* Action section */}
      <motion.section
        className="action-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <button className="btn-download" onClick={simulateDownload}>
          <svg viewBox="0 0 24 24" fill="none" className="btn-icon">
            <path
              d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Simulate Download
        </button>

        <button className="btn-reset" onClick={resetSession}>
          <svg viewBox="0 0 24 24" fill="none" className="btn-icon">
            <path
              d="M4 4v5h5M20 20v-5h-5M4 9a8 8 0 0114.796-4.196M20 15a8 8 0 01-14.796 4.196"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Reset Session
        </button>
      </motion.section>

      {/* Strategy explanation */}
      <motion.section
        className="strategy-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <h2>🏆 The Hybrid Strategy</h2>

        <div className="strategy-grid">
          <div className="strategy-card first-download">
            <div className="card-header">
              <span className="card-number">1</span>
              <span className="card-badge">First Download</span>
            </div>
            <h3>Full Educational Modal</h3>
            <p>
              Captures attention and teaches the user exactly where to find their
              file on their specific device (iOS/Android/Desktop).
            </p>
            <ul className="card-features">
              <li>Platform-specific instructions</li>
              <li>Email confirmation</li>
              <li>Link to downloads page</li>
              <li>Can't be missed!</li>
            </ul>
          </div>

          <div className="strategy-card subsequent">
            <div className="card-header">
              <span className="card-number">2</span>
              <span className="card-badge">Subsequent Downloads</span>
            </div>
            <h3>Persistent Toast Banner</h3>
            <p>
              Less intrusive now that they know the flow. Stays visible but
              doesn't interrupt their work.
            </p>
            <ul className="card-features">
              <li>Expandable for details</li>
              <li>Quick access to downloads</li>
              <li>Dismiss when ready</li>
              <li>Respects their time</li>
            </ul>
          </div>

          <div className="strategy-card always">
            <div className="card-header">
              <span className="card-number">✓</span>
              <span className="card-badge always-badge">Always</span>
            </div>
            <h3>Email + Downloads Page</h3>
            <p>
              Every download is also emailed and saved to the in-app downloads
              page. Multiple safety nets!
            </p>
            <ul className="card-features">
              <li>Email backup delivery</li>
              <li>Full download history</li>
              <li>Re-download anytime</li>
              <li>Never lose a file</li>
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Download history */}
      {downloadHistory.length > 0 && (
        <motion.section
          className="history-section"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.3 }}
        >
          <h2>📥 Session Download History</h2>
          <div className="history-list">
            {downloadHistory.map((download, idx) => (
              <motion.div
                key={download.id}
                className="history-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <span className="history-icon">
                  {download.fileType === 'PowerPoint' ? '📊' :
                   download.fileType === 'PDF' ? '📄' : '📝'}
                </span>
                <span className="history-name">{download.fileName}</span>
                <span className="history-time">
                  {new Date(download.timestamp).toLocaleTimeString()}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Platform info */}
      <motion.section
        className="platform-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <div className="platform-badge">
          <span className="platform-icon">
            {navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad') ? '🍎' :
             navigator.userAgent.includes('Android') ? '🤖' : '💻'}
          </span>
          <span className="platform-text">
            Detected: {
              navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad') ? 'iOS' :
              navigator.userAgent.includes('Android') ? 'Android' : 'Desktop'
            }
          </span>
        </div>
        <p className="platform-note">
          The instructions shown will match your device type automatically.
        </p>
      </motion.section>

      {/* Render the notification system */}
      <DownloadNotificationSystem />
    </div>
  );
};

export default DownloadNotificationDemo;
