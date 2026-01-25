/**
 * useDownloadNotifications.js
 *
 * A hook that orchestrates the hybrid download notification strategy:
 * - First download of session → Full educational modal
 * - Subsequent downloads → Subtle but persistent banner
 * - Always tracks downloads for the FAB/history
 *
 * Usage:
 * const { notifyDownload, DownloadNotificationSystem } = useDownloadNotifications();
 *
 * // When a download completes:
 * notifyDownload({
 *   fileName: 'Lesson.pptx',
 *   fileType: 'PowerPoint',
 *   emailSent: true,
 *   downloadUrl: '/teacher/downloads'
 * });
 *
 * // Render in your layout:
 * <DownloadNotificationSystem />
 */

import { useState, useCallback, useEffect, useRef, createContext, useContext } from 'react';
import DownloadSuccessOverlay from './DownloadSuccessOverlay';
import DownloadToastBanner from './DownloadToastBanner';

// Session storage key
const SESSION_KEY = 'orbit_teacher_first_download_shown';

// Context for global access
const DownloadNotificationContext = createContext(null);

export const useDownloadNotificationContext = () => {
  const context = useContext(DownloadNotificationContext);
  if (!context) {
    throw new Error('useDownloadNotificationContext must be used within DownloadNotificationProvider');
  }
  return context;
};

export const useDownloadNotifications = ({
  teacherEmail = '',
  onNavigateToDownloads = () => {},
  allowModal = true,
} = {}) => {
  // Track if this is the first download of the session
  const [hasShownFirstModal, setHasShownFirstModal] = useState(() => {
    return sessionStorage.getItem(SESSION_KEY) === 'true';
  });

  // Modal state (for first download)
  const [modalState, setModalState] = useState({
    isOpen: false,
    download: null
  });

  // Banner state (for subsequent downloads)
  const [bannerState, setBannerState] = useState({
    isVisible: false,
    download: null
  });

  // Download history for this session
  const [downloadHistory, setDownloadHistory] = useState([]);
  const seenExportIdsRef = useRef(new Set());

  // Main notification function
  const notifyDownload = useCallback((download) => {
    if (download.exportId) {
      if (seenExportIdsRef.current.has(download.exportId)) {
        return;
      }
      seenExportIdsRef.current.add(download.exportId);
    }

    const enrichedDownload = {
      id: Date.now(),
      timestamp: new Date(),
      ...download
    };

    // Add to history
    setDownloadHistory(prev => [enrichedDownload, ...prev]);

    const presentation = download.presentation || 'auto';
    const resolvedPresentation = presentation === 'auto'
      ? (allowModal && !hasShownFirstModal ? 'modal' : 'banner')
      : presentation;
    const shouldShowModal = resolvedPresentation === 'modal' && allowModal;

    if (shouldShowModal) {
      // First download of session - show educational modal
      setModalState({
        isOpen: true,
        download: enrichedDownload
      });
    } else {
      // Subsequent or forced banner
      setBannerState({
        isVisible: true,
        download: enrichedDownload
      });
    }

    if (!hasShownFirstModal) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setHasShownFirstModal(true);
    }
  }, [allowModal, hasShownFirstModal]);

  // Close handlers
  const closeModal = useCallback(() => {
    setModalState({ isOpen: false, download: null });
  }, []);

  const closeBanner = useCallback(() => {
    setBannerState({ isVisible: false, download: null });
  }, []);

  // Clear download history
  const clearHistory = useCallback(() => {
    setDownloadHistory([]);
  }, []);

  // The notification system component to render
  const DownloadNotificationSystem = useCallback(() => (
    <>
      <DownloadSuccessOverlay
        isOpen={modalState.isOpen}
        onClose={closeModal}
        download={modalState.download}
        teacherEmail={teacherEmail}
        onNavigateToDownloads={onNavigateToDownloads}
      />
      <DownloadToastBanner
        isVisible={bannerState.isVisible}
        onDismiss={closeBanner}
        download={bannerState.download}
        onNavigateToDownloads={onNavigateToDownloads}
        downloadCount={downloadHistory.length}
      />
    </>
  ), [
    modalState,
    bannerState,
    teacherEmail,
    onNavigateToDownloads,
    closeModal,
    closeBanner,
    downloadHistory.length
  ]);

  return {
    notifyDownload,
    closeModal,
    closeBanner,
    clearHistory,
    downloadHistory,
    isFirstDownload: !hasShownFirstModal,
    DownloadNotificationSystem
  };
};

// Provider component for app-wide access
export const DownloadNotificationProvider = ({
  children,
  teacherEmail,
  onNavigateToDownloads,
  allowModal = true,
}) => {
  const notifications = useDownloadNotifications({
    teacherEmail,
    onNavigateToDownloads,
    allowModal,
  });

  return (
    <DownloadNotificationContext.Provider value={notifications}>
      {children}
      <notifications.DownloadNotificationSystem />
    </DownloadNotificationContext.Provider>
  );
};

export default useDownloadNotifications;
