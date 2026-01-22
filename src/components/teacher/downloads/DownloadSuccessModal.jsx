/**
 * DownloadSuccessModal.jsx
 *
 * A full-screen success state that replaces the easily-missed toast notification.
 * This modal celebrates the download completion and provides multiple pathways
 * to access the file, reducing confusion on mobile devices.
 *
 * Design Philosophy: "Celebration over notification"
 * - Full attention capture (can't be missed)
 * - Multiple access paths (device, email, in-app)
 * - Platform-aware guidance (iOS vs Android)
 * - Dismissible only after acknowledgment
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  Download,
  Mail,
  FolderOpen,
  X,
  Smartphone,
  FileText,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import './DownloadSuccessModal.css';

// Detect platform
const getPlatform = () => {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

const DownloadSuccessModal = ({
  isOpen,
  onClose,
  fileName,
  fileType = 'PowerPoint', // 'PowerPoint', 'PDF', 'Word'
  emailSent = true,
  teacherEmail,
  downloadPageUrl = '/teacher/downloads'
}) => {
  const [platform] = useState(getPlatform());
  const [emailCopied, setEmailCopied] = useState(false);
  const [hasAcknowledged, setHasAcknowledged] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setHasAcknowledged(false);
      setEmailCopied(false);
    }
  }, [isOpen]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(teacherEmail);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleOpenDownloads = () => {
    window.location.href = downloadPageUrl;
  };

  const handleGotIt = () => {
    setHasAcknowledged(true);
    setTimeout(onClose, 300);
  };

  const getFileIcon = () => {
    switch (fileType) {
      case 'PowerPoint': return '📊';
      case 'PDF': return '📄';
      case 'Word': return '📝';
      default: return '📁';
    }
  };

  const getPlatformInstructions = () => {
    if (platform === 'ios') {
      return {
        icon: '🍎',
        title: 'Find on iPhone/iPad',
        steps: [
          'Open the Files app',
          'Tap "Browse" at the bottom',
          'Go to "On My iPhone" → "Downloads"',
          'Your file will be there!'
        ],
        tip: 'Tip: You can also find it in Safari\'s download manager (tap the ↓ icon in the address bar)'
      };
    }
    if (platform === 'android') {
      return {
        icon: '🤖',
        title: 'Find on Android',
        steps: [
          'Open your Files or Downloads app',
          'Look in the "Downloads" folder',
          'Or check your notification tray',
          'Tap the file to open it!'
        ],
        tip: 'Tip: Pull down your notification shade - you might see the download there'
      };
    }
    return {
      icon: '💻',
      title: 'Find on your computer',
      steps: [
        'Check your Downloads folder',
        'Or look for it in your browser downloads'
      ],
      tip: 'Tip: Press Ctrl+J (Windows) or Cmd+Shift+J (Mac) to see recent downloads'
    };
  };

  const instructions = getPlatformInstructions();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="download-success-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="download-success-modal"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 300,
              delay: 0.1
            }}
          >
            {/* Success Animation */}
            <div className="success-header">
              <motion.div
                className="success-icon-container"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  damping: 10,
                  stiffness: 200,
                  delay: 0.2
                }}
              >
                <motion.div
                  className="success-ring"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.3,
                    ease: "easeOut"
                  }}
                />
                <CheckCircle className="success-check" size={48} />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Download Complete! 🎉
              </motion.h2>

              <motion.p
                className="file-name"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <span className="file-icon">{getFileIcon()}</span>
                {fileName}
              </motion.p>
            </div>

            {/* Where to Find Section */}
            <motion.div
              className="find-file-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <h3>Where to find your file:</h3>

              {/* Three Access Methods */}
              <div className="access-methods">
                {/* Method 1: Device Downloads */}
                <div className="access-method device-method">
                  <div className="method-header">
                    <span className="method-icon">{instructions.icon}</span>
                    <span className="method-title">{instructions.title}</span>
                  </div>
                  <ol className="method-steps">
                    {instructions.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <p className="method-tip">{instructions.tip}</p>
                </div>

                {/* Method 2: Email */}
                {emailSent && (
                  <div className="access-method email-method">
                    <div className="method-header">
                      <Mail className="method-icon-svg" size={20} />
                      <span className="method-title">Check your email</span>
                      <span className="method-badge">Sent!</span>
                    </div>
                    <p className="method-description">
                      We've also emailed the file to:
                    </p>
                    <div className="email-display">
                      <span className="email-address">{teacherEmail}</span>
                      <button
                        className="copy-email-btn"
                        onClick={handleCopyEmail}
                        aria-label="Copy email"
                      >
                        {emailCopied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                    <p className="email-note">
                      📧 Can't find it? Check your spam folder
                    </p>
                  </div>
                )}

                {/* Method 3: In-App Downloads */}
                <div className="access-method inapp-method">
                  <div className="method-header">
                    <FolderOpen className="method-icon-svg" size={20} />
                    <span className="method-title">Downloads page</span>
                  </div>
                  <p className="method-description">
                    All your downloads are saved in the app:
                  </p>
                  <button
                    className="open-downloads-btn"
                    onClick={handleOpenDownloads}
                  >
                    <FolderOpen size={18} />
                    Go to Downloads
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Bottom Actions */}
            <motion.div
              className="modal-actions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              <button
                className={`got-it-btn ${hasAcknowledged ? 'acknowledged' : ''}`}
                onClick={handleGotIt}
              >
                {hasAcknowledged ? (
                  <>
                    <Check size={20} />
                    Great!
                  </>
                ) : (
                  <>
                    Got it, thanks!
                  </>
                )}
              </button>

              <p className="dont-worry">
                Don't worry – you can always re-download from your{' '}
                <button className="link-btn" onClick={handleOpenDownloads}>
                  Downloads page
                </button>
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadSuccessModal;
