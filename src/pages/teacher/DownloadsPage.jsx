import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import {
  Download,
  FileText,
  Presentation,
  Trash2,
  ExternalLink,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  RefreshCw,
  Mail,
  Edit3,
} from 'lucide-react';

// Export status configurations
const STATUS_CONFIG = {
  QUEUED: {
    label: 'Queued',
    icon: Clock,
    bgClass: 'bg-amber-100',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
  },
  PROCESSING: {
    label: 'Processing',
    icon: Loader2,
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    animate: true,
  },
  COMPLETED: {
    label: 'Ready',
    icon: CheckCircle,
    bgClass: 'bg-green-100',
    textClass: 'text-green-700',
    borderClass: 'border-green-200',
  },
  FAILED: {
    label: 'Failed',
    icon: XCircle,
    bgClass: 'bg-red-100',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
  },
  EXPIRED: {
    label: 'Expired',
    icon: Clock,
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-500',
    borderClass: 'border-gray-200',
  },
};

// Format configurations
const FORMAT_CONFIG = {
  PDF: {
    label: 'PDF',
    icon: FileText,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  PPTX: {
    label: 'PowerPoint',
    icon: Presentation,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
  },
};

// Helper to format file size
const formatFileSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Helper to format date
const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const DownloadsPage = () => {
  const { t } = useTranslation('teacher');

  // State
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({ open: false, download: null });
  const [deleting, setDeleting] = useState(false);

  // Load downloads
  const loadDownloads = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await teacherAPI.getDownloads(pagination.page, pagination.limit);

      if (response.success) {
        setDownloads(response.data?.exports || []);
        setPagination(prev => ({
          ...prev,
          total: response.data?.pagination?.total || 0,
          totalPages: response.data?.pagination?.totalPages || 0,
        }));
      }
    } catch (err) {
      setError(err.message || 'Failed to load downloads');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  // Initial load and polling for in-progress items
  useEffect(() => {
    loadDownloads();
  }, [loadDownloads]);

  // Auto-refresh if there are pending exports
  useEffect(() => {
    const hasPending = downloads.some(d =>
      d.status === 'QUEUED' || d.status === 'PROCESSING'
    );

    if (hasPending) {
      const interval = setInterval(loadDownloads, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [downloads, loadDownloads]);

  // Handle delete
  const handleDelete = async () => {
    if (!deleteModal.download) return;

    setDeleting(true);
    try {
      await teacherAPI.deleteDownload(deleteModal.download.id);
      setDownloads(prev => prev.filter(d => d.id !== deleteModal.download.id));
      setDeleteModal({ open: false, download: null });
    } catch (err) {
      alert(err.message || 'Failed to delete download');
    } finally {
      setDeleting(false);
    }
  };

  // Pagination handlers
  const goToPage = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  // Render status badge
  const StatusBadge = ({ status }) => {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.COMPLETED;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bgClass} ${config.textClass}`}>
        <Icon className={`w-3.5 h-3.5 ${config.animate ? 'animate-spin' : ''}`} />
        {config.label}
      </span>
    );
  };

  // Render format badge
  const FormatBadge = ({ format }) => {
    const config = FORMAT_CONFIG[format] || FORMAT_CONFIG.PDF;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${config.bgColor} ${config.color}`}>
        <Icon className="w-3.5 h-3.5" />
        {config.label}
      </span>
    );
  };

  return (
    <TeacherLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-teacher-ink flex items-center gap-3">
              <div className="p-2 bg-teacher-chalk/10 rounded-xl">
                <Download className="w-6 h-6 text-teacher-chalk" />
              </div>
              Downloads
            </h1>
            <p className="text-teacher-inkLight mt-1">
              Your exported lesson files and presentations
            </p>
          </div>

          <button
            onClick={loadDownloads}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-teacher-ink bg-white border border-teacher-inkLight/20 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && downloads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 text-teacher-chalk animate-spin mb-4" />
            <p className="text-teacher-inkLight">Loading downloads...</p>
          </div>
        ) : downloads.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-teacher-inkLight/10 p-12 text-center">
            <div className="w-16 h-16 bg-teacher-chalk/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-teacher-chalk" />
            </div>
            <h3 className="text-lg font-semibold text-teacher-ink mb-2">No downloads yet</h3>
            <p className="text-teacher-inkLight max-w-md mx-auto">
              When you export lessons to PDF or PowerPoint, they'll appear here.
              You'll also receive an email with the download link.
            </p>
          </div>
        ) : (
          /* Downloads List */
          <>
            <div className="bg-white rounded-2xl border border-teacher-inkLight/10 overflow-hidden">
              <div className="divide-y divide-teacher-inkLight/10">
                <AnimatePresence>
                  {downloads.map((download) => (
                    <motion.div
                      key={download.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4">
                        {/* File Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <FormatBadge format={download.format} />
                            <StatusBadge status={download.status} />
                            {download.status === 'COMPLETED' && download.emailSent && (
                              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                <Mail className="w-3 h-3" />
                                Email sent
                              </span>
                            )}
                          </div>

                          <h3 className="font-medium text-teacher-ink truncate">
                            {download.contentTitle}
                          </h3>

                          <div className="flex items-center gap-4 mt-1 text-sm text-teacher-inkLight">
                            <span>{formatFileSize(download.fileSize)}</span>
                            <span>•</span>
                            <span>{formatDate(download.createdAt)}</span>
                            {download.completedAt && download.createdAt !== download.completedAt && (
                              <>
                                <span>•</span>
                                <span className="text-green-600">
                                  Completed {formatDate(download.completedAt)}
                                </span>
                              </>
                            )}
                          </div>

                          {download.status === 'FAILED' && download.errorMessage && (
                            <p className="mt-2 text-sm text-red-600">
                              Error: {download.errorMessage}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {download.status === 'COMPLETED' && download.downloadUrl && (
                            <>
                              <a
                                href={download.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-teacher-chalk text-white rounded-lg hover:bg-teacher-chalk/90 transition-colors font-medium text-sm"
                              >
                                <Download className="w-4 h-4" />
                                Download
                              </a>

                              {download.editUrl && (
                                <a
                                  href={download.editUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 px-3 py-2 text-teacher-ink bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                                  title="Edit in Presenton"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </a>
                              )}
                            </>
                          )}

                          {(download.status === 'QUEUED' || download.status === 'PROCESSING') && (
                            <div className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg text-sm">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Processing...
                            </div>
                          )}

                          <button
                            onClick={() => setDeleteModal({ open: true, download })}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-teacher-inkLight">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} downloads
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => goToPage(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="p-2 rounded-lg border border-teacher-inkLight/20 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <span className="px-4 py-2 text-sm">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <button
                    onClick={() => goToPage(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className="p-2 rounded-lg border border-teacher-inkLight/20 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteModal.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => !deleting && setDeleteModal({ open: false, download: null })}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>

              <h3 className="text-lg font-semibold text-center text-teacher-ink mb-2">
                Delete Download?
              </h3>

              <p className="text-center text-teacher-inkLight mb-6">
                This will permanently delete "{deleteModal.download?.contentTitle}" from your downloads.
                This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal({ open: false, download: null })}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 text-teacher-ink bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </TeacherLayout>
  );
};

export default DownloadsPage;
