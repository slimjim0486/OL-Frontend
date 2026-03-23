/**
 * Export Menu Component
 * Provides options to export content as PDF, PowerPoint, or open editable Google Slides
 */

import { useState, useRef, useEffect } from 'react';
import { teacherAPI } from '../../services/api/teacherAPI';
import ExportLoadingModal from './ExportLoadingModal';
import './ExportMenu.css';

/**
 * Detect if user is on a mobile device
 */
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
};

/**
 * Download file from URL - works on mobile browsers
 * Mobile browsers don't support download attribute for cross-origin URLs,
 * so we fetch the file as a blob and create a local URL
 *
 * Returns: { success: boolean, fallbackNeeded: boolean }
 */
const downloadFile = async (url, filename) => {
  try {
    console.log('[Download] Fetching file as blob:', url);
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch file');

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    }, 100);

    console.log('[Download] File download triggered successfully');
    return { success: true, fallbackNeeded: false };
  } catch (error) {
    console.error('[Download] Blob download failed:', error);

    // On desktop, try direct link as fallback
    if (!isMobileDevice()) {
      console.log('[Download] Trying direct link fallback (desktop)');
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true, fallbackNeeded: false };
    }

    // On mobile, signal that we need to show fallback UI
    console.log('[Download] Mobile fallback needed - direct user to Downloads page');
    return { success: false, fallbackNeeded: true };
  }
};

export default function ExportMenu({
  contentId,
  contentTitle,
  contentType = 'LESSON',
  onExportStart,
  onExportEnd,
  onDownloadComplete,
  onExportBackground,
  onBeforePptxExport,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState(null);
  const [driveStatus, setDriveStatus] = useState({ connected: false, loading: true });
  const [showExportModal, setShowExportModal] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [options, setOptions] = useState({
    // PDF options
    includeAnswers: true,
    includeTeacherNotes: true,
    paperSize: 'letter',
    colorScheme: 'color',
    separateAnswerKey: true, // For quizzes: show questions first, then answer key on separate page
    // PPTX options (using Presenton API)
    theme: 'professional',
    slideStyle: 'focused',
    includeInfographic: true,
  });
  const menuRef = useRef(null);

  // Ref-based guard to prevent duplicate exports from rapid clicks
  // This updates synchronously, unlike state which is batched/async
  const isExportingRef = useRef(false);

  // Content types supported by PPTX export route
  const canExportPptx =
    contentType === 'LESSON' ||
    contentType === 'FLASHCARD_DECK' ||
    contentType === 'WORKSHEET';

  // Check Google Drive connection status
  useEffect(() => {
    if (isOpen) {
      checkDriveStatus();
    }
  }, [isOpen]);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowOptions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const checkDriveStatus = async () => {
    try {
      const response = await teacherAPI.getGoogleDriveStatus();
      setDriveStatus({ connected: response.data?.connected, loading: false });
    } catch (error) {
      setDriveStatus({ connected: false, loading: false });
    }
  };

  const notifyExportInProgress = (fallbackType) => {
    if (onExportBackground) {
      onExportBackground(exportType || fallbackType);
    }
    setIsOpen(false);
    setShowOptions(false);
  };

  const handleExportPDF = async () => {
    // Synchronous guard to prevent duplicate exports from rapid clicks
    if (isExportingRef.current) {
      notifyExportInProgress('pdf');
      return;
    }
    isExportingRef.current = true;

    setIsExporting(true);
    setShowExportModal(true);
    setExportType('pdf');
    onExportStart?.('pdf');

    try {
      // Queue the async export (stores in R2, sends email when ready)
      console.log('[Export] Starting async PDF export for:', contentId);
      const queueResponse = await teacherAPI.exportContentPDFAsync(contentId, {
        includeAnswers: options.includeAnswers,
        includeTeacherNotes: options.includeTeacherNotes,
        paperSize: options.paperSize,
        colorScheme: options.colorScheme,
      });
      console.log('[Export] Queue response:', queueResponse);

      if (!queueResponse.success) {
        throw new Error(queueResponse.error || 'Failed to queue export');
      }

      const exportId = queueResponse.data?.exportId;
      console.log('[Export] Export ID:', exportId);

      // Poll for completion (auto-download when ready)
      const maxAttempts = 60; // Poll for up to 5 minutes (60 * 5s)
      let attempts = 0;

      while (attempts < maxAttempts) {
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds

        try {
          const statusResponse = await teacherAPI.getDownload(exportId);
          const exportData = statusResponse.data;
          console.log('[Export] Poll attempt', attempts, '- Status:', exportData?.status);

          if (exportData?.status === 'COMPLETED' && exportData?.downloadUrl) {
            console.log('[Export] Export completed! Downloading from:', exportData.downloadUrl);
            // Auto-download the file (blob-based for mobile compatibility)
            const filename = exportData.filename || `${contentTitle} - Orbit Learn.pdf`;
            const downloadResult = await downloadFile(exportData.downloadUrl, filename);

            setIsOpen(false);

            onDownloadComplete?.({
              exportId: exportData?.id || exportId,
              fileName: filename,
              fileType: 'PDF',
              emailSent: exportData.emailSent,
              downloadUrl: exportData.downloadUrl,
              fallbackNeeded: downloadResult.fallbackNeeded,
            });
            return;
          } else if (exportData?.status === 'FAILED') {
            throw new Error(exportData.errorMessage || 'Export failed');
          }
          // Still processing, continue polling
        } catch (pollError) {
          console.error('Poll error:', pollError);
          // Continue polling unless it's a definitive failure
        }
      }

      // Timed out - user will get email notification
      alert('Your PDF is still being generated. You can keep working. We\'ll save it in Downloads and email you when it\'s ready.');
    } catch (error) {
      console.error('PDF export error:', error);
      if (error.message?.includes('already in progress')) {
        alert('A download is already in progress for this content. Check Downloads.');
      } else {
        alert('Failed to download PDF. Please try again.');
      }
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportType(null);
      setShowExportModal(false);
      onExportEnd?.();
    }
  };

  const handleExportPPTX = async () => {
    // Synchronous guard to prevent duplicate exports from rapid clicks
    if (isExportingRef.current) {
      notifyExportInProgress('pptx');
      return;
    }
    isExportingRef.current = true;

    if (onBeforePptxExport) {
      try {
        const canProceed = await onBeforePptxExport();
        if (canProceed === false) {
          isExportingRef.current = false;
          return;
        }
      } catch (err) {
        console.error('PPTX export preflight failed:', err);
        isExportingRef.current = false;
        return;
      }
    }

    setIsExporting(true);
    setShowExportModal(true);
    setExportType('pptx');
    onExportStart?.('pptx');

    try {
      // Queue the async export (stores in R2, sends email when ready)
      console.log('[Export] Starting async PPTX export for:', contentId);
      const queueResponse = await teacherAPI.exportContentPPTXAsync(contentId, {
        theme: options.theme,
        slideStyle: options.slideStyle,
        includeAnswers: options.includeAnswers,
        includeTeacherNotes: options.includeTeacherNotes,
        includeInfographic: options.includeInfographic,
      });
      console.log('[Export] Queue response:', queueResponse);

      if (!queueResponse.success) {
        throw new Error(queueResponse.error || 'Failed to queue export');
      }

      const exportId = queueResponse.data?.exportId;
      console.log('[Export] Export ID:', exportId);

      // Poll for completion (auto-download when ready)
      const maxAttempts = 60; // Poll for up to 5 minutes (60 * 5s)
      let attempts = 0;

      const pollForCompletion = async () => {
        while (attempts < maxAttempts) {
          attempts++;
          await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds

          try {
            const statusResponse = await teacherAPI.getDownload(exportId);
            const exportData = statusResponse.data;
            console.log('[Export] Poll attempt', attempts, '- Status:', exportData?.status);

            if (exportData?.status === 'COMPLETED' && exportData?.downloadUrl) {
              console.log('[Export] Export completed! Downloading from:', exportData.downloadUrl);
              // Auto-download the file (blob-based for mobile compatibility)
              const filename = exportData.filename || `${contentTitle} - Orbit Learn.pptx`;
              const downloadResult = await downloadFile(exportData.downloadUrl, filename);

              setIsOpen(false);

              onDownloadComplete?.({
                exportId: exportData?.id || exportId,
                fileName: filename,
                fileType: 'PowerPoint',
                emailSent: exportData.emailSent,
                downloadUrl: exportData.downloadUrl,
                fallbackNeeded: downloadResult.fallbackNeeded,
              });
              return true;
            } else if (exportData?.status === 'FAILED') {
              throw new Error(exportData.errorMessage || 'Export failed');
            }
            // Still processing, continue polling
          } catch (pollError) {
            console.error('Poll error:', pollError);
            // Continue polling unless it's a definitive failure
          }
        }
        return false;
      };

      const downloadedSuccessfully = await pollForCompletion();

      if (!downloadedSuccessfully) {
        // Timed out - user will get email notification
        alert('Your PowerPoint is still being generated. You can keep working. We\'ll save it in Downloads and email you when it\'s ready.');
      }
    } catch (error) {
      console.error('PPTX export error:', error);
      if (error.message?.includes('already in progress')) {
        alert('A download is already in progress for this content. Check Downloads.');
      } else {
        alert('Failed to download PowerPoint. Please try again.');
      }
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportType(null);
      setShowExportModal(false);
      onExportEnd?.();
    }
  };

  const handleConnectDrive = async () => {
    try {
      const response = await teacherAPI.getGoogleDriveAuthUrl();
      const authUrl = response.data?.authUrl;

      if (authUrl) {
        // Open OAuth popup
        const width = 600;
        const height = 700;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;

        const popup = window.open(
          authUrl,
          'google-drive-auth',
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Listen for OAuth callback
        const handleMessage = async (event) => {
          if (event.data?.type === 'google-drive-callback' && event.data?.code) {
            window.removeEventListener('message', handleMessage);
            popup?.close();

            try {
              await teacherAPI.connectGoogleDrive(event.data.code);
              setDriveStatus({ connected: true, loading: false });
            } catch (error) {
              console.error('Failed to connect Google Drive:', error);
              alert('Failed to connect Google Drive. Please try again.');
            }
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (error) {
      console.error('Failed to get auth URL:', error);
      alert('Failed to connect to Google Drive. Please try again.');
    }
  };

  const handleSaveToDrive = async () => {
    if (isExportingRef.current) {
      notifyExportInProgress('drive');
      return;
    }

    // Synchronous guard to prevent duplicate exports from rapid clicks
    isExportingRef.current = true;

    setIsExporting(true);
    setShowExportModal(true);
    setExportType('drive');
    onExportStart?.('drive');

    try {
      let connected = driveStatus.connected;

      if (!connected) {
        const authResponse = await teacherAPI.getGoogleDriveAuthUrl();
        const authUrl = authResponse.data?.authUrl;

        if (!authUrl) {
          throw new Error('Failed to start Google authorization');
        }

        connected = await new Promise((resolve, reject) => {
          const width = 600;
          const height = 700;
          const left = window.screenX + (window.outerWidth - width) / 2;
          const top = window.screenY + (window.outerHeight - height) / 2;

          const popup = window.open(
            authUrl,
            'google-drive-auth',
            `width=${width},height=${height},left=${left},top=${top}`
          );

          const handleMessage = async (event) => {
            if (event.data?.type !== 'google-drive-callback') return;
            window.removeEventListener('message', handleMessage);
            popup?.close();

            if (event.data?.error) {
              reject(new Error('Google authorization was denied.'));
              return;
            }

            if (!event.data?.code) {
              reject(new Error('Google authorization did not return a code.'));
              return;
            }

            try {
              await teacherAPI.connectGoogleDrive(event.data.code);
              setDriveStatus({ connected: true, loading: false });
              resolve(true);
            } catch (error) {
              reject(error);
            }
          };

          window.addEventListener('message', handleMessage);
        });
      }

      if (!connected) {
        throw new Error('Google account is not connected.');
      }

      const response = await teacherAPI.saveToGoogleSlides(contentId, options);

      if (response.success) {
        if (response.data?.webViewLink) {
          window.open(response.data.webViewLink, '_blank');
        }
        alert('Your Google Slides deck is ready in a new tab.');
      }

      setIsOpen(false);
    } catch (error) {
      console.error('Google Slides export error:', error);
      alert(error.message || 'Failed to create Google Slides. Please try again.');
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
      setExportType(null);
      setShowExportModal(false);
      onExportEnd?.();
    }
  };

  const handleContinueInBackground = () => {
    setShowExportModal(false);
    if (exportType) {
      onExportBackground?.(exportType);
    } else {
      onExportBackground?.();
    }
  };

  return (
    <div className="export-menu-container" ref={menuRef}>
      <button
        className="export-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isExporting ? (
          <>
            <span className="spinner" />
            Preparing...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7,10 12,15 17,10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download & Share
          </>
        )}
      </button>

      {isOpen && (
        <>
          {/* Mobile backdrop - clickable to close */}
          <div
            className="export-backdrop"
            onClick={() => {
              setIsOpen(false);
              setShowOptions(false);
            }}
          />
          <div className="export-dropdown">
          <div className="export-dropdown-header">
            <span>Choose a download format</span>
            <button
              className="options-toggle"
              onClick={() => setShowOptions(!showOptions)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>

          {showOptions && (
            <div className="export-options">
              {/* Common options */}
              <label className="export-option">
                <input
                  type="checkbox"
                  checked={options.includeAnswers}
                  onChange={(e) => setOptions({ ...options, includeAnswers: e.target.checked })}
                />
                <span>Include Answers</span>
              </label>
              <label className="export-option">
                <input
                  type="checkbox"
                  checked={options.includeTeacherNotes}
                  onChange={(e) => setOptions({ ...options, includeTeacherNotes: e.target.checked })}
                />
                <span>Include Teacher Notes</span>
              </label>

              {/* PDF-specific options */}
              <div className="export-options-section">
                <span className="export-options-section-title">PDF Settings</span>
                <div className="export-option-select">
                  <span>Paper Size:</span>
                  <select
                    value={options.paperSize}
                    onChange={(e) => setOptions({ ...options, paperSize: e.target.value })}
                  >
                    <option value="letter">Letter</option>
                    <option value="a4">A4</option>
                  </select>
                </div>
                <div className="export-option-select">
                  <span>Color:</span>
                  <select
                    value={options.colorScheme}
                    onChange={(e) => setOptions({ ...options, colorScheme: e.target.value })}
                  >
                    <option value="color">Color</option>
                    <option value="grayscale">Grayscale</option>
                  </select>
                </div>
                {/* Quiz-specific: separate answer key option */}
                {contentType === 'QUIZ' && options.includeAnswers && (
                  <label className="export-option">
                    <input
                      type="checkbox"
                      checked={options.separateAnswerKey}
                      onChange={(e) => setOptions({ ...options, separateAnswerKey: e.target.checked })}
                    />
                    <span>Separate Answer Key Page</span>
                  </label>
                )}
              </div>

              {/* PPTX-specific options */}
              {canExportPptx && (
                <div className="export-options-section">
                  <span className="export-options-section-title">PowerPoint Settings</span>
                  <div className="export-option-select">
                    <span>Theme:</span>
                    <select
                      value={options.theme}
                      onChange={(e) => setOptions({ ...options, theme: e.target.value })}
                    >
                      <option value="professional">Professional</option>
                      <option value="colorful">Colorful</option>
                    </select>
                  </div>
                  <div className="export-option-select">
                    <span>Slide Style:</span>
                    <select
                      value={options.slideStyle}
                      onChange={(e) => setOptions({ ...options, slideStyle: e.target.value })}
                    >
                      <option value="focused">Focused (More slides)</option>
                      <option value="dense">Dense (Fewer slides)</option>
                    </select>
                  </div>
                  <label className="export-option">
                    <input
                      type="checkbox"
                      checked={options.includeInfographic}
                      onChange={(e) => setOptions({ ...options, includeInfographic: e.target.checked })}
                    />
                    <span>Include Visual Summary</span>
                  </label>
                </div>
              )}
            </div>
          )}

          <div className="export-actions">
            <button
              className="export-action-button pdf"
              onClick={handleExportPDF}
            >
              {isExporting && exportType === 'pdf' ? (
                <span className="spinner" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10,9 9,9 8,9" />
                </svg>
              )}
              <span>Download PDF</span>
            </button>

            {/* PowerPoint button */}
            {canExportPptx && (
              <button
                className="export-action-button pptx"
                onClick={handleExportPPTX}
              >
                {isExporting && exportType === 'pptx' ? (
                  <span className="spinner" />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="14" rx="2" />
                    <path d="M3 8h18" />
                    <path d="M8 21h8" />
                    <path d="M12 17v4" />
                    <circle cx="9" cy="12" r="1.5" fill="currentColor" />
                    <rect x="12" y="11" width="5" height="2" rx="0.5" fill="currentColor" />
                  </svg>
                )}
                <span>Download PowerPoint</span>
              </button>
            )}

            <button
              className="export-action-button drive"
              onClick={handleSaveToDrive}
            >
              {isExporting && exportType === 'drive' ? (
                <span className="spinner" />
              ) : driveStatus.loading ? (
                <span className="spinner small" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L4.5 14h7l-1 8 8.5-12h-7l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
              <span>
                {driveStatus.connected ? 'Open Google Slides' : 'Connect Google for Slides'}
              </span>
              {driveStatus.connected && (
                <span className="drive-connected-badge">Connected</span>
              )}
            </button>
          </div>
        </div>
        </>
      )}

      {/* Export Loading Modal */}
      <ExportLoadingModal
        isOpen={isExporting && showExportModal}
        exportType={exportType}
        contentTitle={contentTitle}
        onContinueInBackground={handleContinueInBackground}
      />
    </div>
  );
}
