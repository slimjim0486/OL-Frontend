/**
 * DownloadToastBanner.jsx
 *
 * The "subsequent download" notification - a refined, persistent banner
 * that's visible but doesn't interrupt the flow.
 *
 * Design: Elegant floating card that slides in from the top,
 * with subtle paper-like shadows and warm colors.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './DownloadToastBanner.css';

const getPlatform = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

// Elegant file type badges
const FileTypeBadge = ({ type }) => {
  const config = {
    PowerPoint: { bg: '#FEF2F2', color: '#DC2626', label: 'PPTX' },
    PDF: { bg: '#FEF2F2', color: '#DC2626', label: 'PDF' },
    Word: { bg: '#EFF6FF', color: '#2563EB', label: 'DOCX' }
  };
  const { bg, color, label } = config[type] || config.PDF;

  return (
    <span className="file-type-badge" style={{ background: bg, color }}>
      {label}
    </span>
  );
};

const DownloadToastBanner = ({
  isVisible,
  onDismiss,
  download,
  onNavigateToDownloads,
  downloadCount = 1
}) => {
  const [platform] = useState(getPlatform);
  const [isExpanded, setIsExpanded] = useState(false);
  const [autoDismissTimer, setAutoDismissTimer] = useState(null);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (autoDismissTimer) clearTimeout(autoDismissTimer);
    };
  }, [autoDismissTimer]);

  // Auto-collapse after 8 seconds (but don't dismiss)
  useEffect(() => {
    if (isVisible && isExpanded) {
      const timer = setTimeout(() => setIsExpanded(false), 8000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, isExpanded]);

  if (!download) return null;

  const platformHint = {
    ios: 'Files app → Downloads',
    android: 'Downloads folder',
    desktop: 'Downloads folder'
  };

  const handleViewDownloads = (e) => {
    e.stopPropagation();
    onDismiss();
    onNavigateToDownloads();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="toast-banner-container"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{
            type: 'spring',
            damping: 28,
            stiffness: 350
          }}
        >
          <div
            className={`toast-banner ${isExpanded ? 'expanded' : ''}`}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {/* Success indicator */}
            <div className="banner-indicator">
              <svg className="check-icon" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
                <path
                  d="M8 12l3 3 5-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Main content */}
            <div className="banner-content">
              <div className="banner-title">
                <span className="title-text">Download ready</span>
                <FileTypeBadge type={download.fileType} />
              </div>
              <div className="banner-subtitle">
                <span className="file-name">{download.fileName}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="banner-actions">
              <button
                className="action-expand"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                <svg
                  className={`chevron ${isExpanded ? 'rotated' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                className="action-dismiss"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                }}
                aria-label="Dismiss"
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 6L6 18M6 6l12 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Expanded details */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  className="banner-expanded"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="expanded-content">
                    {/* Where to find */}
                    <div className="expanded-row find-hint">
                      <span className="row-icon">📁</span>
                      <span className="row-text">
                        Find it: <strong>{platformHint[platform]}</strong>
                      </span>
                    </div>

                    {/* Email sent */}
                    {download.emailSent && (
                      <div className="expanded-row email-hint">
                        <span className="row-icon">✉️</span>
                        <span className="row-text">Also sent to your email</span>
                      </div>
                    )}

                    {/* Downloads page link */}
                    <button className="downloads-link" onClick={handleViewDownloads}>
                      <svg viewBox="0 0 24 24" fill="none" className="link-icon">
                        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M12 8v8m0 0l-3-3m3 3l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      View all downloads
                      {downloadCount > 1 && (
                        <span className="download-count">{downloadCount}</span>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadToastBanner;
