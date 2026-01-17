import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Voice recording states
 */
export const VoiceState = {
  IDLE: 'idle',
  REQUESTING_PERMISSION: 'requesting_permission',
  RECORDING: 'recording',
  PROCESSING: 'processing',
  ERROR: 'error',
};

/**
 * Hook for voice recording with audio level visualization
 * Works on web and native platforms via MediaRecorder API
 *
 * @param {Object} options
 * @param {number} options.maxDurationMs - Maximum recording duration in milliseconds (default: 30000)
 * @param {string} options.ageGroup - 'YOUNG' or 'OLDER' (affects button size in components)
 * @param {function} options.onRecordingComplete - Callback when recording is complete
 * @param {function} options.onError - Callback when an error occurs
 */
export const useVoiceRecorder = ({
  maxDurationMs = 30000,
  ageGroup = 'OLDER',
  onRecordingComplete,
  onError,
} = {}) => {
  const [state, setState] = useState(VoiceState.IDLE);
  const [duration, setDuration] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);

  // Refs for cleanup
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const timeoutRef = useRef(null);
  const chunksRef = useRef([]);

  // Check if MediaRecorder is supported
  const isSupported = typeof MediaRecorder !== 'undefined';

  // Get preferred MIME type
  const getPreferredMimeType = useCallback(() => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
      'audio/wav',
    ];
    return types.find(type => MediaRecorder.isTypeSupported(type)) || 'audio/webm';
  }, []);

  // Clean up resources
  const cleanup = useCallback(() => {
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Clear intervals
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;

    // Stop audio context
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {
        // Ignore
      }
      audioContextRef.current = null;
    }

    // Stop stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Reset state
    chunksRef.current = [];
    setAudioLevel(0);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Update audio level visualization
  const updateAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate average level
    const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
    const normalizedLevel = Math.min(1, average / 128);
    setAudioLevel(normalizedLevel);

    // Continue animation if recording
    if (state === VoiceState.RECORDING) {
      animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
    }
  }, [state]);

  // Request microphone permission
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      setError('Voice recording is not supported in this browser');
      setHasPermission(false);
      return false;
    }

    try {
      setState(VoiceState.REQUESTING_PERMISSION);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });
      // Stop tracks immediately - we just wanted permission
      stream.getTracks().forEach(track => track.stop());
      setHasPermission(true);
      setState(VoiceState.IDLE);
      return true;
    } catch (err) {
      console.error('Microphone permission denied:', err);
      setHasPermission(false);
      setError('Microphone access denied. Please allow microphone access to use voice input.');
      setState(VoiceState.ERROR);
      onError?.(err);
      return false;
    }
  }, [isSupported, onError]);

  // Start recording
  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setError('Voice recording is not supported');
      return false;
    }

    try {
      setState(VoiceState.REQUESTING_PERMISSION);
      setError(null);
      setDuration(0);
      chunksRef.current = [];

      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      streamRef.current = stream;
      setHasPermission(true);

      // Set up audio context for visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);

      // Create media recorder
      const mimeType = getPreferredMimeType();
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        // Create blob from recorded chunks
        const mimeType = getPreferredMimeType();
        const blob = new Blob(chunksRef.current, { type: mimeType });

        // Convert to base64
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          onRecordingComplete?.({
            blob,
            base64,
            mimeType,
            duration,
          });
          cleanup();
          setState(VoiceState.IDLE);
        };
        reader.readAsDataURL(blob);
      };

      // Start recording
      mediaRecorderRef.current.start(100); // Collect data every 100ms
      setState(VoiceState.RECORDING);

      // Start duration timer
      const startTime = Date.now();
      durationIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        setDuration(elapsed);

        // Check max duration
        if (elapsed >= maxDurationMs) {
          stopRecording();
        }
      }, 100);

      // Set up max duration timeout as backup
      timeoutRef.current = setTimeout(() => {
        stopRecording();
      }, maxDurationMs + 500);

      // Start audio level updates
      updateAudioLevel();

      return true;
    } catch (err) {
      console.error('Failed to start recording:', err);
      cleanup();
      setState(VoiceState.ERROR);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone access denied. Please allow microphone access in your browser settings.');
        setHasPermission(false);
      } else if (err.name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else {
        setError('Failed to start recording. Please try again.');
      }

      onError?.(err);
      return false;
    }
  }, [isSupported, maxDurationMs, getPreferredMimeType, updateAudioLevel, cleanup, onRecordingComplete, onError, duration]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (state !== VoiceState.RECORDING || !mediaRecorderRef.current) {
      return;
    }

    setState(VoiceState.PROCESSING);

    // Clear interval
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Stop recording - this will trigger onstop
    if (mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, [state]);

  // Cancel recording (discard audio)
  const cancelRecording = useCallback(() => {
    cleanup();
    setState(VoiceState.IDLE);
    setDuration(0);
    setError(null);
  }, [cleanup]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
    if (state === VoiceState.ERROR) {
      setState(VoiceState.IDLE);
    }
  }, [state]);

  return {
    // State
    state,
    isRecording: state === VoiceState.RECORDING,
    isProcessing: state === VoiceState.PROCESSING,
    isIdle: state === VoiceState.IDLE,
    hasPermission,

    // Recording data
    duration,
    audioLevel,
    error,

    // Actions
    startRecording,
    stopRecording,
    cancelRecording,
    requestPermission,
    clearError,

    // Meta
    isSupported,
    maxDurationMs,
    ageGroup,

    // Derived
    durationFormatted: formatDuration(duration),
    remainingTime: Math.max(0, maxDurationMs - duration),
    remainingTimeFormatted: formatDuration(Math.max(0, maxDurationMs - duration)),
  };
};

/**
 * Format milliseconds to MM:SS
 */
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default useVoiceRecorder;
