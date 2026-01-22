/**
 * DownloadsFAB.jsx
 *
 * A floating action button that appears after downloads, showing:
 * 1. Badge count of recent downloads
 * 2. Expandable quick-access to recent files
 * 3. Platform-specific guidance
 *
 * This approach is PERSISTENT but MINIMAL - doesn't block content
 * but stays visible until the teacher engages with it.
 *
 * Best for: Teachers who download multiple items in a session
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  X,
  FolderOpen,
  Mail,
  Smartphone,
  FileText,
  ChevronRight,
  Check,
  ExternalLink
} from 'lucide-react';
import './DownloadsFAB.css';

const getPlatform = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

const DownloadsFAB = ({
  recentDownloads = [], // Array of { id, fileName, fileType, timestamp, emailSent }
  onClearAll,
  onGoToDownloads,
  maxVisible = 3
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasNewDownload, setHasNewDownload] = useState(false);
  const [platform] = useState(getPlatform());
  const fabRef = useRef(null);

  // Show badge animation when new download arrives
  useEffect(() => {
    if (recentDownloads.length > 0) {
      setHasNewDownload(true);
      const timer = setTimeout(() => setHasNewDownload(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [recentDownloads.length]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (fabRef.current && !fabRef.current.contains(e.target)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isExpanded]);

  if (recentDownloads.length === 0) return null;

  const visibleDownloads = recentDownloads.slice(0, maxVisible);
  const hasMore = recentDownloads.length > maxVisible;

  const getFileEmoji = (type) => {
    switch (type) {
      case 'PowerPoint': return '📊';
      case 'PDF': return '📄';
      case 'Word': return '📝';
      default: return '📁';
    }
  };

  const formatTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return 'Earlier';
  };

  const getPlatformTip = () => {
    if (platform === 'ios') {
      return {
        icon: '🍎',
        text: 'Files app → Downloads'
      };
    }
    if (platform === 'android') {
      return {
        icon: '🤖',
        text: 'Check Downloads folder'
      };
    }
    return {
      icon: '💻',
      text: 'Downloads folder'
    };
  };

  const tip = getPlatformTip();

  return (
    <div className="downloads-fab-container" ref={fabRef}>
      {/* Expanded Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="fab-panel"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            {/* Header */}
            <div className="panel-header">
              <h4>Recent Downloads</h4>
              <button
                className="clear-btn"
                onClick={() => {
                  onClearAll?.();
                  setIsExpanded(false);
                }}
              >
                Clear all
              </button>
            </div>

            {/* Download List */}
            <div className="download-list">
              {visibleDownloads.map((download, idx) => (
                <motion.div
                  key={download.id}
                  className="download-item"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <span className="item-icon">{getFileEmoji(download.fileType)}</span>
                  <div className="item-info">
                    <span className="item-name">{download.fileName}</span>
                    <span className="item-time">{formatTime(download.timestamp)}</span>
                  </div>
                  {download.emailSent && (
                    <span className="item-email-badge" title="Also sent to email">
                      <Mail size={12} />
                    </span>
                  )}
                  <Check className="item-check" size={16} />
                </motion.div>
              ))}

              {hasMore && (
                <button className="view-all-btn" onClick={onGoToDownloads}>
                  +{recentDownloads.length - maxVisible} more
                  <ChevronRight size={16} />
                </button>
              )}
            </div>

            {/* Platform Tip */}
            <div className="platform-tip">
              <span className="tip-icon">{tip.icon}</span>
              <span className="tip-text">{tip.text}</span>
            </div>

            {/* Footer Action */}
            <button className="panel-action" onClick={onGoToDownloads}>
              <FolderOpen size={18} />
              View all downloads
              <ExternalLink size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        className={`downloads-fab ${hasNewDownload ? 'has-new' : ''} ${isExpanded ? 'expanded' : ''}`}
        onClick={() => setIsExpanded(!isExpanded)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={hasNewDownload ? {
          scale: [1, 1.15, 1],
          transition: { duration: 0.3 }
        } : {}}
        aria-label={`${recentDownloads.length} recent downloads`}
        aria-expanded={isExpanded}
      >
        {isExpanded ? (
          <X size={24} />
        ) : (
          <>
            <Download size={24} />
            {recentDownloads.length > 0 && (
              <motion.span
                className="fab-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
              >
                {recentDownloads.length}
              </motion.span>
            )}
          </>
        )}
      </motion.button>
    </div>
  );
};

export default DownloadsFAB;
