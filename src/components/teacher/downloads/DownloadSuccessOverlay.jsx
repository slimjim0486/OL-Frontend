/**
 * DownloadSuccessOverlay.jsx
 *
 * The "first download" educational modal - a premium, full-screen experience
 * that teaches users exactly where to find their file.
 *
 * Design: Warm Academic aesthetic with paper-like textures,
 * elegant typography, and organic animations.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './DownloadSuccessOverlay.css';

// Platform detection
const getPlatform = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

// File type icons (elegant SVG)
const FileIcon = ({ type }) => {
  const icons = {
    PowerPoint: (
      <svg viewBox="0 0 24 24" fill="none" className="file-type-icon">
        <rect x="3" y="2" width="18" height="20" rx="2" fill="#D35230" />
        <path d="M7 7h6a2 2 0 012 2v2a2 2 0 01-2 2H9v4H7V7z" fill="white" />
        <path d="M9 9v2h4v-2H9z" fill="#D35230" />
      </svg>
    ),
    PDF: (
      <svg viewBox="0 0 24 24" fill="none" className="file-type-icon">
        <rect x="3" y="2" width="18" height="20" rx="2" fill="#E53935" />
        <path d="M7 8h2v2H7V8zm0 3h2v6H7v-6zm4-3h2a2 2 0 012 2v1a2 2 0 01-2 2h-1v3h-1V8zm1 4h1v-2h-1v2zm4-4h3v1h-2v1h2v1h-2v2h-1V8z" fill="white" />
      </svg>
    ),
    Word: (
      <svg viewBox="0 0 24 24" fill="none" className="file-type-icon">
        <rect x="3" y="2" width="18" height="20" rx="2" fill="#2B579A" />
        <path d="M7 7h2l1.5 7L12 7h2l1.5 7 1.5-7h2l-2.5 10h-2L13 10l-1.5 7h-2L7 7z" fill="white" />
      </svg>
    )
  };
  return icons[type] || icons.PDF;
};

// Checkmark animation component
const AnimatedCheck = () => (
  <svg className="success-checkmark" viewBox="0 0 52 52">
    <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
    <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
  </svg>
);

const DownloadSuccessOverlay = ({
  isOpen,
  onClose,
  download,
  teacherEmail,
  onNavigateToDownloads
}) => {
  const [platform] = useState(getPlatform);
  const [step, setStep] = useState(0); // 0: success, 1: where to find

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      // Auto-advance to instructions after celebration
      const timer = setTimeout(() => setStep(1), 1800);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!download) return null;

  const platformInstructions = {
    ios: {
      icon: '📱',
      title: 'Finding files on iPhone & iPad',
      steps: [
        { icon: '📁', text: 'Open the Files app', highlight: 'Files' },
        { icon: '👆', text: 'Tap "Browse" at the bottom', highlight: 'Browse' },
        { icon: '📥', text: 'Select "Downloads" folder', highlight: 'Downloads' }
      ],
      tip: 'Pro tip: In Safari, tap the ⬇ icon in the address bar to see recent downloads'
    },
    android: {
      icon: '📱',
      title: 'Finding files on Android',
      steps: [
        { icon: '📂', text: 'Open Files or My Files app', highlight: 'Files' },
        { icon: '📥', text: 'Go to Downloads folder', highlight: 'Downloads' },
        { icon: '🔔', text: 'Or check your notification shade', highlight: 'notification' }
      ],
      tip: 'Pro tip: Pull down from the top of your screen to see the download notification'
    },
    desktop: {
      icon: '💻',
      title: 'Finding your download',
      steps: [
        { icon: '📁', text: 'Check your Downloads folder', highlight: 'Downloads' },
        { icon: '🌐', text: 'Or press Ctrl+J (⌘+J on Mac) in your browser', highlight: 'Ctrl+J' }
      ],
      tip: 'The file should appear at the bottom of your browser window'
    }
  };

  const instructions = platformInstructions[platform];

  const handleGotIt = () => {
    onClose();
  };

  const handleViewDownloads = () => {
    onClose();
    onNavigateToDownloads();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="download-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Backdrop with subtle grain texture */}
          <motion.div
            className="overlay-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Main card */}
          <motion.div
            className="overlay-card"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{
              type: 'spring',
              damping: 30,
              stiffness: 300,
              delay: 0.1
            }}
          >
            {/* Success header */}
            <div className="overlay-header">
              <AnimatePresence mode="wait">
                {step === 0 ? (
                  <motion.div
                    key="success"
                    className="success-state"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <AnimatedCheck />
                    <motion.h1
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      Download Complete
                    </motion.h1>
                  </motion.div>
                ) : (
                  <motion.div
                    key="file-info"
                    className="file-info-state"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    <div className="file-badge">
                      <FileIcon type={download.fileType} />
                      <div className="file-details">
                        <span className="file-name">{download.fileName}</span>
                        <span className="file-status">
                          <span className="status-dot" />
                          Ready to open
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Instructions section */}
            <AnimatePresence>
              {step === 1 && (
                <motion.div
                  className="instructions-section"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                >
                  <div className="section-label">
                    <span className="label-icon">{instructions.icon}</span>
                    {instructions.title}
                  </div>

                  <div className="steps-container">
                    {instructions.steps.map((step, idx) => (
                      <motion.div
                        key={idx}
                        className="step-item"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + idx * 0.1 }}
                      >
                        <span className="step-number">{idx + 1}</span>
                        <span className="step-icon">{step.icon}</span>
                        <span className="step-text">
                          {step.text.split(step.highlight).map((part, i, arr) => (
                            <React.Fragment key={i}>
                              {part}
                              {i < arr.length - 1 && (
                                <strong className="highlight">{step.highlight}</strong>
                              )}
                            </React.Fragment>
                          ))}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    className="pro-tip"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <span className="tip-icon">💡</span>
                    {instructions.tip}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email confirmation */}
            {download.emailSent && step === 1 && (
              <motion.div
                className="email-section"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="email-badge">
                  <svg className="email-icon" viewBox="0 0 24 24" fill="none">
                    <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M2 7l10 6 10-6" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <div className="email-text">
                    <span className="email-label">Also sent to your email</span>
                    <span className="email-address">{teacherEmail}</span>
                  </div>
                  <span className="email-status">✓</span>
                </div>
              </motion.div>
            )}

            {/* Actions */}
            {step === 1 && (
              <motion.div
                className="overlay-actions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <button className="btn-primary" onClick={handleGotIt}>
                  Got it, thanks!
                </button>
                <button className="btn-secondary" onClick={handleViewDownloads}>
                  <svg viewBox="0 0 24 24" fill="none" className="btn-icon">
                    <path d="M3 7v13a2 2 0 002 2h14a2 2 0 002-2V7" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M21 7l-9-5-9 5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M12 11v6m0 0l-2-2m2 2l2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  View all downloads
                </button>
              </motion.div>
            )}

            {/* Reassurance footer */}
            {step === 1 && (
              <motion.p
                className="reassurance"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                You can always re-download from your Downloads page
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadSuccessOverlay;
