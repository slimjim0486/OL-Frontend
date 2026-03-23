import { useEffect, useRef } from 'react';
import { teacherAPI } from '../../../services/api/teacherAPI';
import { useTeacherAuth } from '../../../context/TeacherAuthContext';
import { useDownloadNotificationContext } from './useDownloadNotifications';

const LAST_SEEN_KEY = 'orbit_teacher_last_seen_export';
const POLL_INTERVAL_MS = 15000;
const MAX_NOTIFICATIONS = 3;

const getExportTimestamp = (exportItem) => {
  const raw = exportItem.completedAt || exportItem.createdAt || 0;
  const timestamp = new Date(raw).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const TeacherDownloadNotifier = () => {
  const { notifyDownload } = useDownloadNotificationContext();
  const { teacher } = useTeacherAuth();
  const lastSeenRef = useRef(0);
  const initializedRef = useRef(false);
  const pollTimeoutRef = useRef(null);

  const updateLastSeen = (timestamp) => {
    if (!timestamp) return;
    lastSeenRef.current = Math.max(lastSeenRef.current, timestamp);
    sessionStorage.setItem(LAST_SEEN_KEY, String(lastSeenRef.current));
  };

  const fetchCompletedExports = async () => {
    try {
      const response = await teacherAPI.getDownloads(1, 25);
      if (!response.success) return;
      const exportList = response.data?.exports || response.data?.downloads || [];
      const completedExports = exportList.filter((exportItem) => (
        exportItem.status === 'COMPLETED' &&
        exportItem.downloadUrl &&
        exportItem.notificationEligible !== false
      ));

      const newestTimestamp = completedExports.reduce((max, item) => {
        return Math.max(max, getExportTimestamp(item));
      }, 0);

      if (!initializedRef.current) {
        const stored = Number(sessionStorage.getItem(LAST_SEEN_KEY) || 0);
        if (stored) {
          lastSeenRef.current = stored;
        } else {
          updateLastSeen(newestTimestamp);
          initializedRef.current = true;
          return;
        }
        initializedRef.current = true;
      }

      const lastSeen = lastSeenRef.current;
      const newExports = completedExports
        .filter((exportItem) => getExportTimestamp(exportItem) > lastSeen)
        .sort((a, b) => getExportTimestamp(a) - getExportTimestamp(b));

      if (!newExports.length) {
        updateLastSeen(newestTimestamp);
        return;
      }

      newExports.slice(0, MAX_NOTIFICATIONS).forEach((exportItem) => {
        const format = String(exportItem.format || '').toUpperCase();
        const fileType = format === 'PPTX' ? 'PowerPoint' : 'PDF';
        notifyDownload({
          exportId: exportItem.id,
          fileName: exportItem.filename || `${exportItem.contentTitle || 'Lesson'} - Orbit Learn.${format === 'PPTX' ? 'pptx' : 'pdf'}`,
          fileType,
          emailSent: exportItem.emailSent,
          downloadUrl: exportItem.downloadUrl,
        });
      });

      const latestNotified = newExports.reduce((max, item) => {
        return Math.max(max, getExportTimestamp(item));
      }, lastSeen);
      updateLastSeen(latestNotified);
    } catch (error) {
      console.error('Failed to poll downloads:', error);
    }
  };

  useEffect(() => {
    if (!teacher?.id) return;
    initializedRef.current = false;
    lastSeenRef.current = Number(sessionStorage.getItem(LAST_SEEN_KEY) || 0);

    let isActive = true;
    const poll = async () => {
      if (!isActive) return;
      await fetchCompletedExports();
      pollTimeoutRef.current = setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();

    return () => {
      isActive = false;
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, [teacher?.id]);

  return null;
};

export default TeacherDownloadNotifier;
