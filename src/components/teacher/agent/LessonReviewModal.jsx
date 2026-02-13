import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Upload,
  FileText,
  X,
  Loader2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

import { teacherAPI } from '../../../services/api/teacherAPI';
import { agentAPI } from '../../../services/api/agentAPI';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

function isAllowedType(file) {
  return !!file && ALLOWED_TYPES.has(file.type);
}

export default function LessonReviewModal({
  isOpen,
  onClose,
  sessionId,
  onComplete,
}) {
  const { t } = useTranslation('teacher');
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [teacherNotes, setTeacherNotes] = useState('');
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState(null);

  const fileLabel = useMemo(() => {
    if (!file) return '';
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return `${file.name} (${sizeMb} MB)`;
  }, [file]);

  const reset = useCallback(() => {
    setFile(null);
    setTeacherNotes('');
    setIsWorking(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleClose = useCallback((opts = {}) => {
    const force = Boolean(opts?.force);
    if (isWorking && !force) return;
    reset();
    onClose?.();
  }, [isWorking, reset, onClose]);

  const handleFileChange = (e) => {
    const next = e.target.files?.[0] || null;
    if (!next) return;
    if (!isAllowedType(next)) {
      setError('Please upload a PDF or PowerPoint file.');
      return;
    }
    if (next.size > 50 * 1024 * 1024) {
      setError('Files must be under 50MB.');
      return;
    }
    setError(null);
    setFile(next);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const next = e.dataTransfer.files?.[0] || null;
    if (!next) return;
    if (!isAllowedType(next)) {
      setError('Please drop a PDF or PowerPoint file.');
      return;
    }
    if (next.size > 50 * 1024 * 1024) {
      setError('Files must be under 50MB.');
      return;
    }
    setError(null);
    setFile(next);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRunReview = useCallback(async () => {
    if (!sessionId) {
      setError('No chat session found. Please try again.');
      return;
    }
    if (!file) return;

    setIsWorking(true);
    setError(null);

    try {
      const analysis = await teacherAPI.analyzeDocument(file);
      const payload = analysis?.data;
      const lessonText = String(payload?.extractedText || '').trim();
      if (!lessonText) {
        throw new Error('Could not extract text from this file. Try a different file or paste text instead.');
      }

      const reviewRes = await agentAPI.reviewLesson(sessionId, {
        filename: file.name,
        lessonText,
        title: payload?.suggestedTitle || undefined,
        subject: payload?.detectedSubject || undefined,
        gradeLevel: payload?.detectedGradeLevel || undefined,
        teacherNotes: teacherNotes?.trim() || undefined,
      });

      const data = reviewRes?.data ?? reviewRes;
      onComplete?.({
        sessionId,
        response: data,
      });

      handleClose({ force: true });
    } catch (err) {
      setError(err?.message || 'Failed to review lesson.');
    } finally {
      setIsWorking(false);
    }
  }, [sessionId, file, teacherNotes, onComplete, handleClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            initial={{ scale: 0.97, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.98, y: 10, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="relative w-full max-w-xl rounded-2xl bg-white border border-teacher-ink/10 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-teacher-ink/5 bg-gradient-to-br from-teacher-chalk/5 to-teacher-sage/5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-semibold text-teacher-ink">
                    {t('agent.reviewLesson.title', 'Review My Lesson')}
                  </div>
                  <div className="text-sm text-teacher-inkLight mt-1">
                    {t(
                      'agent.reviewLesson.subtitle',
                      'Upload a lesson file and I will return a rubric-style report: what is strong, what needs work, and high-impact next steps.'
                    )}
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  disabled={isWorking}
                  className="p-2 rounded-lg hover:bg-white/60 disabled:opacity-50"
                  aria-label={t('common.close', 'Close')}
                >
                  <X className="w-5 h-5 text-teacher-inkLight" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-5 py-4 space-y-4">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">{error}</div>
                </div>
              )}

              {!file ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-teacher-ink/20 rounded-2xl p-6 text-center cursor-pointer hover:border-teacher-chalk/40 hover:bg-teacher-chalk/5 transition-all"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,.pdf,.ppt,.pptx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-teacher-chalk/10 flex items-center justify-center">
                    <Upload className="w-6 h-6 text-teacher-chalk" />
                  </div>
                  <div className="text-sm font-semibold text-teacher-ink">
                    {t('agent.reviewLesson.drop', 'Drop your PDF/PPT here or click to browse')}
                  </div>
                  <div className="text-xs text-teacher-inkLight mt-1">
                    {t('agent.reviewLesson.hint', 'Up to 50MB. The report will be posted into this chat.')}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3 bg-teacher-paper rounded-2xl border border-teacher-ink/6">
                  <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-teacher-chalk" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-teacher-ink truncate">
                      {fileLabel}
                    </div>
                    <div className="text-xs text-teacher-inkLight">
                      {t('agent.reviewLesson.fileReady', 'Ready to review')}
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveFile}
                    disabled={isWorking}
                    className="p-2 rounded-lg hover:bg-white disabled:opacity-50"
                    aria-label={t('agent.reviewLesson.remove', 'Remove file')}
                  >
                    <X className="w-4 h-4 text-teacher-inkLight" />
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-teacher-ink mb-1">
                  {t('agent.reviewLesson.notesLabel', 'Optional context for better feedback')}
                </label>
                <textarea
                  value={teacherNotes}
                  onChange={(e) => setTeacherNotes(e.target.value)}
                  placeholder={t(
                    'agent.reviewLesson.notesPlaceholder',
                    'Examples: grade/subject if not obvious, time available, student groups, what you want to optimize (engagement, checks for understanding, differentiation, etc.)'
                  )}
                  className="w-full h-24 px-3 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink placeholder:text-teacher-inkLight/50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40 transition-all resize-none"
                  disabled={isWorking}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-teacher-ink/5 bg-white flex items-center justify-between gap-3">
              <button
                onClick={handleClose}
                disabled={isWorking}
                className="px-4 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm font-semibold text-teacher-ink hover:border-teacher-ink/15 hover:shadow-sm disabled:opacity-50"
              >
                {t('common.cancel', 'Cancel')}
              </button>

              <button
                onClick={handleRunReview}
                disabled={!file || isWorking}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white text-sm font-semibold shadow-sm hover:shadow-md hover:shadow-teacher-chalk/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isWorking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('agent.reviewLesson.working', 'Reviewing...')}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {t('agent.reviewLesson.run', 'Generate Rubric Review')}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
