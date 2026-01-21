import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Download, X, FolderDown } from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

/**
 * Toast notification shown after successful export download
 * Guides users to find their file and mentions the Downloads page
 */
const ExportSuccessToast = ({
  isVisible,
  onClose,
  exportType = 'pptx', // 'pdf' or 'pptx'
  duration = 8000
}) => {
  const { buildPath } = useLocalizedPath();

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const getFileType = () => {
    return exportType === 'pdf' ? 'PDF' : 'PowerPoint';
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="relative bg-white rounded-2xl shadow-xl border border-teacher-chalk/20 p-4 w-full sm:w-auto sm:max-w-md pointer-events-auto"
            style={{
              boxShadow: '0 10px 40px -10px rgba(45, 90, 74, 0.3), 0 4px 12px -2px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div className="flex items-start gap-3">
              {/* Success icon */}
              <div className="w-10 h-10 bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <Download className="w-3.5 h-3.5 text-teacher-chalk" />
                  <span className="text-xs font-semibold text-teacher-chalk uppercase tracking-wide">
                    Download Complete
                  </span>
                </div>
                <p className="text-sm font-medium text-teacher-ink mb-2">
                  Your {getFileType()} is ready!
                </p>
                <div className="flex items-start gap-1.5 text-xs text-teacher-inkLight">
                  <FolderDown className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>
                    Check your device's <strong className="text-teacher-ink">Downloads folder</strong>.
                    {' '}Also saved to your{' '}
                    <Link
                      to={buildPath('/teacher/downloads')}
                      className="text-teacher-chalk hover:text-teacher-chalkLight font-medium underline underline-offset-2"
                      onClick={onClose}
                    >
                      Downloads page
                    </Link>
                    .
                  </span>
                </div>
              </div>

              {/* Close button - larger tap target on mobile */}
              <button
                onClick={onClose}
                className="p-2 sm:p-1.5 -mr-1 hover:bg-teacher-chalk/10 rounded-full transition-colors flex-shrink-0"
                aria-label="Dismiss"
              >
                <X className="w-5 h-5 sm:w-4 sm:h-4 text-teacher-inkLight" />
              </button>
            </div>

            {/* Progress bar */}
            <motion.div
              className="absolute bottom-0 left-0 h-1 bg-teacher-chalk/30 rounded-b-2xl"
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: duration / 1000, ease: 'linear' }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ExportSuccessToast;
