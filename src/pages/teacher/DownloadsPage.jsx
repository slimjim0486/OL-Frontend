import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';
import {
  Bot,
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
  PenTool,
  Calendar,
} from 'lucide-react';

// Export status configurations
const STATUS_CONFIG = {
  QUEUED: {
    label: 'Queued',
    icon: Clock,
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-600',
    borderClass: 'border-gray-200',
  },
  PROCESSING: {
    label: 'In progress',
    icon: Loader2,
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-600',
    borderClass: 'border-gray-200',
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
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const primaryCreatePath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryCreateState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the most useful artifact.' }
    : undefined;
  const PrimaryCreateIcon = TEACHER_AGENT_ENABLED ? Bot : Calendar;
  const primaryCreateLabel = TEACHER_AGENT_ENABLED ? 'Ask Ollie' : 'Plan My Week';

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
      } else {
        setError(response.error || 'Failed to load downloads');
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-start gap-3">
            <div className="p-2 sm:p-2.5 bg-teacher-chalk/10 rounded-xl flex-shrink-0">
              <Download className="w-5 h-5 sm:w-6 sm:h-6 text-teacher-chalk" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-teacher-ink">
                Exports & Downloads
              </h1>
              <p className="text-sm sm:text-base text-teacher-inkLight mt-0.5">
                Classroom-ready files, edit links, and email backups
              </p>
            </div>
          </div>

          <button
            onClick={loadDownloads}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-teacher-ink bg-white border border-teacher-inkLight/20 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh exports</span>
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
            <p className="text-teacher-inkLight">Loading exports...</p>
          </div>
        ) : downloads.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-teacher-inkLight/10 p-12 text-center">
            <div className="w-16 h-16 bg-teacher-chalk/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-teacher-chalk" />
            </div>
            <h3 className="text-lg font-semibold text-teacher-ink mb-2">No exports yet</h3>
            <p className="text-teacher-inkLight max-w-md mx-auto mb-6">
              Exported lessons, decks, and handouts show up here with download links, edit links, and email backup once they are ready.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => navigate(buildPath(primaryCreatePath), primaryCreateState ? { state: primaryCreateState } : undefined)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-teacher-chalk text-white rounded-xl hover:bg-teacher-chalk/90 transition-colors font-semibold shadow-sm"
              >
                <PrimaryCreateIcon className="w-5 h-5" />
                {primaryCreateLabel}
              </button>
              <button
                onClick={() => navigate(buildPath('/teacher/content'))}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-teacher-inkLight/20 text-teacher-ink rounded-xl hover:bg-gray-50 transition-colors font-semibold shadow-sm"
              >
                <PenTool className="w-5 h-5" />
                Open My Content
              </button>
            </div>
          </div>
        ) : (
          /* Downloads List */
          <>
            <div className="bg-teacher-paper border border-teacher-inkLight/10 rounded-2xl p-4 sm:p-5 mb-4 sm:mb-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-teacher-inkLight">
                    Export workflow
                  </h2>
                  <p className="text-sm text-teacher-ink mt-1">
                    Ready files stay here even after download, so teachers can re-open, re-download, or jump back into the original lesson.
                  </p>
                </div>
                <button
                  onClick={() => navigate(buildPath(primaryCreatePath), primaryCreateState ? { state: primaryCreateState } : undefined)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-teacher-inkLight/20 text-sm font-semibold text-teacher-ink hover:bg-gray-50 transition-colors"
                >
                  <PrimaryCreateIcon className="w-4 h-4" />
                  {TEACHER_AGENT_ENABLED ? 'Create another resource' : 'Build another week'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-teacher-inkLight/10 overflow-hidden">
              <div className="divide-y divide-teacher-inkLight/10">
                <AnimatePresence>
                  {downloads.map((download) => {
                    const isInProgress = download.status === 'QUEUED' || download.status === 'PROCESSING';
                    return (
                    <motion.div
                      key={download.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`p-4 sm:p-5 transition-colors ${isInProgress ? 'bg-gray-50/80' : 'hover:bg-gray-50'}`}
                    >
                      {/* Mobile-first card layout */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                        {/* File Info */}
                        <div className="flex-1 min-w-0">
                          {/* Badges row */}
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <FormatBadge format={download.format} />
                            <StatusBadge status={download.status} />
                            {download.status === 'COMPLETED' && download.emailSent && (
                              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-gray-500">
                                <Mail className="w-3 h-3" />
                                Email sent
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h3 className="font-semibold text-teacher-ink text-base sm:text-lg leading-tight mb-2">
                            {download.contentTitle}
                          </h3>

                          {/* Metadata - simplified for mobile */}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-teacher-inkLight">
                            <span className="font-medium">{formatFileSize(download.fileSize)}</span>
                            <span className="hidden sm:inline">•</span>
                            <span className="text-teacher-inkLight/80">
                              {new Date(download.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                            {download.status === 'COMPLETED' && (
                              <span className="text-green-600 font-medium flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                <span className="hidden sm:inline">Ready to use</span>
                              </span>
                            )}
                            {download.emailSent && (
                              <span className="text-teacher-inkLight/80 flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                Email backup
                              </span>
                            )}
                          </div>

                          {download.status === 'FAILED' && download.errorMessage && (
                            <p className="mt-2 text-xs sm:text-sm text-red-600 bg-red-50 px-2 py-1 rounded">
                              {download.errorMessage}
                            </p>
                          )}
                        </div>

                        {/* Actions - responsive layout */}
                        <div className="flex items-center gap-2 mt-2 sm:mt-0 sm:flex-shrink-0">
                          {download.status === 'COMPLETED' && download.downloadUrl && (
                            <>
                              <a
                                href={download.downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-teacher-chalk text-white rounded-xl hover:bg-teacher-chalk/90 transition-colors font-semibold text-sm shadow-sm"
                              >
                                <Download className="w-4 h-4" />
                                <span>Download file</span>
                              </a>

                              {download.contentId && (
                                <button
                                  onClick={() => navigate(getTeacherContentDetailPath(buildPath, {
                                    id: download.contentId,
                                    contentType: download.contentType,
                                  }))}
                                  className="flex items-center justify-center gap-2 px-3 py-2.5 text-teacher-ink bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium"
                                  title="Open original content"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                  <span className="hidden sm:inline">Open original</span>
                                </button>
                              )}

                              {download.editUrl && (
                                <a
                                  href={download.editUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-center gap-2 px-3 py-2.5 text-teacher-ink bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium"
                                  title="Open editable deck"
                                >
                                  <Edit3 className="w-4 h-4" />
                                  <span className="sm:hidden">Edit deck</span>
                                </a>
                              )}
                            </>
                          )}

                          {(download.status === 'QUEUED' || download.status === 'PROCESSING') && (
                            <div className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 text-gray-600 bg-gray-100 rounded-xl text-sm font-medium">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Preparing your file</span>
                            </div>
                          )}

                          {download.status === 'FAILED' && download.contentId && (
                            <button
                              onClick={() => navigate(getTeacherContentDetailPath(buildPath, {
                                id: download.contentId,
                                contentType: download.contentType,
                              }))}
                              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 text-teacher-ink bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Open original</span>
                            </button>
                          )}

                          <button
                            onClick={() => setDeleteModal({ open: true, download })}
                            className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-teacher-inkLight">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} exports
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
                Delete Export?
              </h3>

              <p className="text-center text-teacher-inkLight mb-6">
                This will permanently delete "{deleteModal.download?.contentTitle}" from your exports.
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
