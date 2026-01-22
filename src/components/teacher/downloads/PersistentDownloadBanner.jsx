/**
 * PersistentDownloadBanner.jsx
 *
 * A sticky banner that appears at the top of the screen after download,
 * persisting until the user explicitly dismisses it OR navigates to downloads.
 *
 * This solves the "missed toast" problem by being:
 * 1. Persistent (doesn't auto-dismiss)
 * 2. Highly visible (full-width at top)
 * 3. Actionable (quick links to find the file)
 * 4. Platform-aware (different messaging for iOS/Android)
 *
 * Can be used INSTEAD of or IN ADDITION to the modal.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  Download,
  Mail,
  FolderOpen,
  X,
  ChevronDown,
  ChevronUp,
  Smartphone
} from 'lucide-react';
import './PersistentDownloadBanner.css';

const getPlatform = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

const PersistentDownloadBanner = ({
  isVisible,
  onDismiss,
  fileName,
  fileType = 'PowerPoint',
  emailSent = true,
  onGoToDownloads
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [platform] = useState(getPlatform());

  const getQuickTip = () => {
    if (platform === 'ios') {
      return 'Open Files app → Downloads folder';
    }
    if (platform === 'android') {
      return 'Check your Downloads folder or notification tray';
    }
    return 'Check your Downloads folder';
  };

  const getFileEmoji = () => {
    switch (fileType) {
      case 'PowerPoint': return '📊';
      case 'PDF': return '📄';
      case 'Word': return '📝';
      default: return '📁';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="persistent-download-banner"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 300
          }}
        >
          {/* Main Banner Row */}
          <div className="banner-main">
            <div className="banner-status">
              <motion.div
                className="status-icon"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
              >
                <CheckCircle size={22} />
              </motion.div>
              <div className="status-text">
                <span className="status-title">
                  {getFileEmoji()} Download complete!
                </span>
                <span className="status-subtitle">
                  {fileName}
                </span>
              </div>
            </div>

            <div className="banner-actions">
              {/* Quick action buttons */}
              <button
                className="action-btn find-btn"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-expanded={isExpanded}
                aria-label="Show where to find file"
              >
                {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                <span className="btn-text">Find it</span>
              </button>

              <button
                className="action-btn downloads-btn"
                onClick={onGoToDownloads}
                aria-label="Go to downloads page"
              >
                <FolderOpen size={18} />
              </button>

              <button
                className="action-btn dismiss-btn"
                onClick={onDismiss}
                aria-label="Dismiss notification"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Expandable Details */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                className="banner-details"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="details-content">
                  {/* Quick tip based on platform */}
                  <div className="detail-item device-tip">
                    <Smartphone size={16} />
                    <span>{getQuickTip()}</span>
                  </div>

                  {/* Email notification */}
                  {emailSent && (
                    <div className="detail-item email-tip">
                      <Mail size={16} />
                      <span>Also sent to your email</span>
                    </div>
                  )}

                  {/* Downloads link */}
                  <button
                    className="detail-link"
                    onClick={onGoToDownloads}
                  >
                    <FolderOpen size={16} />
                    <span>View all downloads</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PersistentDownloadBanner;
