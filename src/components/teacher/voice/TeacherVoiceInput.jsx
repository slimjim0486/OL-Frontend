import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, X, Copy, Check, AlertCircle, Loader2 } from 'lucide-react';
import { useVoiceRecorder } from '../../../hooks/useVoiceRecorder';
import { teacherTokenManager } from '../../../services/api/teacherAPI';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const TeacherVoiceInput = ({ isOpen, onClose, onTranscription }) => {
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [continuousMode, setContinuousMode] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleRecordingComplete = useCallback(async ({ blob, mimeType }) => {
    setIsTranscribing(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append('audio', blob, `recording.${mimeType.split('/')[1] || 'webm'}`);
      formData.append('contextType', 'CHAT_MESSAGE');
      formData.append('language', 'en');

      const token = teacherTokenManager.getAccessToken() || localStorage.getItem('teacher_auth_token');
      const tokenValue = typeof token === 'string' ? token.trim() : '';
      const headers = tokenValue && tokenValue !== 'null' && tokenValue !== 'undefined'
        ? { Authorization: `Bearer ${tokenValue}` }
        : {};

      const response = await fetch(`${API_BASE_URL}/api/voice/transcribe`, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.message || 'Transcription failed. Please try again.');
      }

      const payload = await response.json();
      const text = payload?.data?.text?.trim() || '';
      if (text) {
        setTranscription((prev) => (
          continuousMode && prev ? `${prev}\n${text}` : text
        ));
        onTranscription?.(text);
      }
    } catch (error) {
      setErrorMessage(error.message || 'Transcription failed.');
    } finally {
      setIsTranscribing(false);
    }
  }, [continuousMode, onTranscription]);

  const {
    isRecording,
    isProcessing,
    durationFormatted,
    remainingTimeFormatted,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    clearError,
  } = useVoiceRecorder({
    maxDurationMs: 30000,
    ageGroup: 'OLDER',
    onRecordingComplete: handleRecordingComplete,
  });

  useEffect(() => {
    if (!isOpen) {
      cancelRecording();
      clearError();
      setErrorMessage(null);
    }
  }, [isOpen, cancelRecording, clearError]);

  const handleCopy = async () => {
    if (!transcription.trim()) return;
    try {
      await navigator.clipboard.writeText(transcription);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch (error) {
      console.warn('Failed to copy transcription', error);
    }
  };

  const statusLabel = useMemo(() => {
    if (isProcessing || isTranscribing) return 'Transcribing...';
    if (isRecording) return 'Recording...';
    return 'Ready to record';
  }, [isProcessing, isRecording, isTranscribing]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 border border-gray-200"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Voice Dictation</h2>
              <p className="text-sm text-gray-500">Record a note and convert it to text.</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100"
              aria-label="Close voice modal"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isProcessing || isTranscribing}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  isRecording
                    ? 'bg-red-500 text-white border-red-500'
                    : 'bg-gray-900 text-white border-gray-900 hover:bg-gray-800'
                } disabled:opacity-50`}
              >
                {isRecording ? <Square size={16} /> : <Mic size={16} />}
                {isRecording ? 'Stop' : 'Record'}
              </button>

              <div className="text-sm text-gray-500">
                {isRecording ? durationFormatted : remainingTimeFormatted} max
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <input
                id="continuous-mode"
                type="checkbox"
                checked={continuousMode}
                onChange={(e) => setContinuousMode(e.target.checked)}
                className="rounded border-gray-300"
              />
              <label htmlFor="continuous-mode">Continuous dictation</label>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-500"
                animate={{ width: `${Math.min(100, Math.max(8, audioLevel * 100))}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-xs text-gray-500">{statusLabel}</span>
          </div>

          {(error || errorMessage) && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3 mb-4">
              <AlertCircle size={16} className="mt-0.5" />
              <span>{errorMessage || error}</span>
            </div>
          )}

          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">Transcription</label>
            <textarea
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              rows={6}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="Your transcription will appear here..."
            />
          </div>

          <div className="flex items-center justify-between mt-4">
            <button
              onClick={() => setTranscription('')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear text
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!transcription.trim()}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {copySuccess ? <Check size={16} /> : <Copy size={16} />}
                {copySuccess ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {isProcessing || isTranscribing ? <Loader2 size={16} className="animate-spin" /> : null}
                Done
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TeacherVoiceInput;
