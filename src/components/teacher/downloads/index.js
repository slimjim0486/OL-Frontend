/**
 * Download Notification Components
 *
 * Hybrid strategy for mobile download notifications:
 *
 * 1. First download → DownloadSuccessOverlay (full educational modal)
 * 2. Subsequent → DownloadToastBanner (persistent but subtle)
 * 3. Always → Email backup + Downloads page history
 *
 * Usage with the hook:
 *
 * ```jsx
 * import { useDownloadNotifications } from '@/components/teacher/downloads';
 *
 * const MyComponent = () => {
 *   const { notifyDownload, DownloadNotificationSystem } = useDownloadNotifications({
 *     teacherEmail: 'teacher@school.edu',
 *     onNavigateToDownloads: () => navigate('/teacher/downloads')
 *   });
 *
 *   const handleDownloadComplete = () => {
 *     notifyDownload({
 *       fileName: 'Lesson.pptx',
 *       fileType: 'PowerPoint',
 *       emailSent: true
 *     });
 *   };
 *
 *   return (
 *     <>
 *       <button onClick={handleDownloadComplete}>Download</button>
 *       <DownloadNotificationSystem />
 *     </>
 *   );
 * };
 * ```
 *
 * Or use the Provider for app-wide access:
 *
 * ```jsx
 * import { DownloadNotificationProvider, useDownloadNotificationContext } from '@/components/teacher/downloads';
 *
 * // In your layout:
 * <DownloadNotificationProvider teacherEmail={email} onNavigateToDownloads={navigate}>
 *   <App />
 * </DownloadNotificationProvider>
 *
 * // In any child component:
 * const { notifyDownload } = useDownloadNotificationContext();
 * ```
 */

// Main hook and provider
export {
  default as useDownloadNotifications,
  DownloadNotificationProvider,
  useDownloadNotificationContext
} from './useDownloadNotifications.jsx';

// Individual components (for custom implementations)
export { default as DownloadSuccessOverlay } from './DownloadSuccessOverlay';
export { default as DownloadToastBanner } from './DownloadToastBanner';
export { default as TeacherDownloadNotifier } from './TeacherDownloadNotifier';

// Legacy components (kept for backward compatibility)
export { default as DownloadSuccessModal } from './DownloadSuccessModal';
export { default as PersistentDownloadBanner } from './PersistentDownloadBanner';
export { default as DownloadsFAB } from './DownloadsFAB';
