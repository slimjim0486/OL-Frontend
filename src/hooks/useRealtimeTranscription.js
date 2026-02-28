import { useState, useCallback, useRef, useEffect } from 'react';
import { agentAPI } from '../services/api/agentAPI';

/**
 * Dictation states
 */
export const DictationState = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  LISTENING: 'listening',    // Connected, waiting for speech
  ACTIVE: 'active',          // Speech detected, transcribing
  FALLBACK: 'fallback',      // Recording for batch fallback
  PROCESSING: 'processing',  // Batch upload in progress
  ERROR: 'error',
};

const MAX_DURATION_MS = 120_000; // 2 minutes
const WEBRTC_TIMEOUT_MS = 5_000; // 5s to establish WebRTC or fall back

/**
 * Hook for real-time voice dictation via OpenAI Realtime API (WebRTC).
 * Falls back to batch transcription if WebRTC fails.
 *
 * @param {Object} options
 * @param {function} options.onTranscriptComplete - Called with final text when done
 * @param {function} options.onError - Called on error
 */
export const useRealtimeTranscription = ({ onTranscriptComplete, onError } = {}) => {
  const [state, setState] = useState(DictationState.IDLE);
  const [transcript, setTranscript] = useState('');        // Finalized segments
  const [partialTranscript, setPartialTranscript] = useState(''); // Streaming partial
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState(null);
  const [duration, setDuration] = useState(0);

  // Refs
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const maxDurationTimeoutRef = useRef(null);
  const webrtcTimeoutRef = useRef(null);
  const transcriptRef = useRef('');
  const partialRef = useRef('');
  const stateRef = useRef(DictationState.IDLE);
  const isFallbackRef = useRef(false);

  // Fallback recording refs
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const isSupported = typeof navigator !== 'undefined'
    && !!navigator.mediaDevices?.getUserMedia
    && typeof RTCPeerConnection !== 'undefined';

  // Keep stateRef in sync
  useEffect(() => { stateRef.current = state; }, [state]);

  // ----- Audio level visualization -----
  const updateAudioLevel = useCallback(() => {
    if (!analyserRef.current) return;
    const data = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(data);
    const avg = data.reduce((s, v) => s + v, 0) / data.length;
    setAudioLevel(Math.min(1, avg / 128));
    animFrameRef.current = requestAnimationFrame(updateAudioLevel);
  }, []);

  // ----- Cleanup -----
  const cleanup = useCallback(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = null;

    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
    durationIntervalRef.current = null;

    if (maxDurationTimeoutRef.current) clearTimeout(maxDurationTimeoutRef.current);
    maxDurationTimeoutRef.current = null;

    if (webrtcTimeoutRef.current) clearTimeout(webrtcTimeoutRef.current);
    webrtcTimeoutRef.current = null;

    // Close WebRTC
    if (pcRef.current) {
      try { pcRef.current.close(); } catch (_) {}
      pcRef.current = null;
    }

    // Stop media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch (_) {}
    }
    mediaRecorderRef.current = null;
    chunksRef.current = [];

    // Close audio context
    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch (_) {}
      audioContextRef.current = null;
      analyserRef.current = null;
    }

    // Stop mic stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }

    setAudioLevel(0);
    isFallbackRef.current = false;
  }, []);

  // Cleanup on unmount
  useEffect(() => cleanup, [cleanup]);

  // ----- Start audio level + duration tracking -----
  const startTracking = useCallback((stream) => {
    // Audio context for visualization
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    audioContextRef.current = ctx;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    analyserRef.current = analyser;
    updateAudioLevel();

    // Duration tracking
    const t0 = Date.now();
    durationIntervalRef.current = setInterval(() => {
      setDuration(Date.now() - t0);
    }, 200);

    // Max duration auto-stop
    maxDurationTimeoutRef.current = setTimeout(() => {
      finishDictation();
    }, MAX_DURATION_MS);
  }, [updateAudioLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Batch fallback -----
  const startFallbackRecording = useCallback((stream) => {
    isFallbackRef.current = true;
    setState(DictationState.FALLBACK);
    chunksRef.current = [];

    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/wav'];
    const mimeType = types.find(t => MediaRecorder.isTypeSupported(t)) || 'audio/webm';

    const recorder = new MediaRecorder(stream, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.start(250);
  }, []);

  // ----- WebRTC realtime connection -----
  const startRealtimeConnection = useCallback(async (stream) => {
    // Step 1: Get ephemeral client secret from our backend
    const { clientSecret } = await agentAPI.createVoiceSession();
    if (!clientSecret) throw new Error('No client secret returned');

    // Step 2: Set up RTCPeerConnection
    const pc = new RTCPeerConnection();
    pcRef.current = pc;

    // Add audio track
    const audioTrack = stream.getAudioTracks()[0];
    pc.addTrack(audioTrack, stream);

    // Data channel for receiving transcription events
    const dc = pc.createDataChannel('oai-events');

    dc.onopen = () => {
      // Clear the WebRTC timeout — we connected successfully
      if (webrtcTimeoutRef.current) {
        clearTimeout(webrtcTimeoutRef.current);
        webrtcTimeoutRef.current = null;
      }

      // Configure transcription session on the data channel
      dc.send(JSON.stringify({
        type: 'session.update',
        session: {
          audio: {
            input: {
              transcription: {
                model: 'gpt-4o-transcribe',
                language: 'en',
              },
              noise_reduction: {
                type: 'near_field',
              },
              turn_detection: {
                type: 'server_vad',
                threshold: 0.5,
                prefix_padding_ms: 300,
                silence_duration_ms: 800,
              },
            },
          },
        },
      }));

      setState(DictationState.LISTENING);
    };

    dc.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.type === 'conversation.item.input_audio_transcription.delta') {
          partialRef.current += (msg.delta || '');
          setPartialTranscript(partialRef.current);
          if (stateRef.current === DictationState.LISTENING) {
            setState(DictationState.ACTIVE);
          }
        } else if (msg.type === 'conversation.item.input_audio_transcription.completed') {
          const finalSegment = msg.transcript || '';
          if (finalSegment.trim()) {
            transcriptRef.current = transcriptRef.current
              ? transcriptRef.current + ' ' + finalSegment.trim()
              : finalSegment.trim();
            setTranscript(transcriptRef.current);
          }
          partialRef.current = '';
          setPartialTranscript('');
          if (stateRef.current === DictationState.ACTIVE) {
            setState(DictationState.LISTENING);
          }
        } else if (msg.type === 'input_audio_buffer.speech_started') {
          if (stateRef.current === DictationState.LISTENING) {
            setState(DictationState.ACTIVE);
          }
        } else if (msg.type === 'error') {
          console.error('Realtime API error:', msg.error);
        }
      } catch (_) {
        // Ignore parse errors
      }
    };

    dc.onerror = () => {
      if (stateRef.current === DictationState.CONNECTING) {
        startFallbackRecording(stream);
      }
    };

    // Step 3: Create SDP offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    // Wait for ICE gathering
    await new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') {
        resolve();
      } else {
        const check = () => {
          if (pc.iceGatheringState === 'complete') {
            pc.removeEventListener('icegatheringstatechange', check);
            resolve();
          }
        };
        pc.addEventListener('icegatheringstatechange', check);
        setTimeout(resolve, 3000);
      }
    });

    // Step 4: Send SDP offer directly to OpenAI using the ephemeral key
    const sdpResponse = await fetch('https://api.openai.com/v1/realtime', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${clientSecret}`,
        'Content-Type': 'application/sdp',
      },
      body: pc.localDescription.sdp,
    });

    if (!sdpResponse.ok) {
      throw new Error(`OpenAI SDP exchange failed: ${sdpResponse.status}`);
    }

    const sdpAnswer = await sdpResponse.text();
    await pc.setRemoteDescription({ type: 'answer', sdp: sdpAnswer });

  }, [startFallbackRecording]);

  // ----- Start dictation -----
  const startDictation = useCallback(async () => {
    if (!isSupported) {
      setError('Voice input is not supported in this browser');
      setState(DictationState.ERROR);
      return false;
    }

    try {
      setState(DictationState.CONNECTING);
      setError(null);
      setTranscript('');
      setPartialTranscript('');
      setDuration(0);
      transcriptRef.current = '';
      partialRef.current = '';

      // Get microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;

      // Start audio visualization and duration tracking
      startTracking(stream);

      // Set a timeout: if WebRTC doesn't connect in 5s, fallback to batch
      webrtcTimeoutRef.current = setTimeout(() => {
        if (stateRef.current === DictationState.CONNECTING) {
          console.warn('WebRTC timeout, falling back to batch recording');
          // Close the failed PC
          if (pcRef.current) {
            try { pcRef.current.close(); } catch (_) {}
            pcRef.current = null;
          }
          startFallbackRecording(stream);
        }
      }, WEBRTC_TIMEOUT_MS);

      // Try WebRTC, but gracefully fall back to batch recording on setup failure
      try {
        await startRealtimeConnection(stream);
        return true;
      } catch (connectionError) {
        console.warn('Realtime setup failed, falling back to batch recording:', connectionError);

        if (webrtcTimeoutRef.current) {
          clearTimeout(webrtcTimeoutRef.current);
          webrtcTimeoutRef.current = null;
        }

        if (stateRef.current === DictationState.CONNECTING) {
          if (pcRef.current) {
            try { pcRef.current.close(); } catch (_) {}
            pcRef.current = null;
          }
          startFallbackRecording(stream);
          return true;
        }

        throw connectionError;
      }
    } catch (err) {
      console.error('Dictation start failed:', err);
      cleanup();

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone access denied. Please allow microphone access.');
      } else if (err.name === 'NotFoundError') {
        setError('No microphone found.');
      } else {
        setError('Could not start voice input. Please try again.');
      }
      setState(DictationState.ERROR);
      onError?.(err);
      return false;
    }
  }, [isSupported, startTracking, startRealtimeConnection, startFallbackRecording, cleanup, onError]);

  // ----- Finish dictation (Done button) -----
  const finishDictation = useCallback(async () => {
    const currentState = stateRef.current;
    if (currentState === DictationState.IDLE || currentState === DictationState.ERROR) return;

    // If fallback mode, stop recording and upload for batch transcription
    if (isFallbackRef.current && mediaRecorderRef.current) {
      setState(DictationState.PROCESSING);

      // Stop recorder and wait for data
      const recorder = mediaRecorderRef.current;
      const mimeType = recorder.mimeType;

      await new Promise((resolve) => {
        recorder.onstop = resolve;
        if (recorder.state !== 'inactive') recorder.stop();
        else resolve();
      });

      const blob = new Blob(chunksRef.current, { type: mimeType });
      cleanup();

      if (blob.size < 1000) {
        // Too small, probably no speech
        setTranscript('');
        setState(DictationState.IDLE);
        onTranscriptComplete?.('');
        return;
      }

      try {
        const result = await agentAPI.transcribeVoiceBatch(blob, mimeType);
        const text = result.text?.trim() || '';
        setTranscript(text);
        setState(DictationState.IDLE);
        onTranscriptComplete?.(text);
      } catch (err) {
        console.error('Batch transcription failed:', err);
        setError('Transcription failed. Please try again or type.');
        setState(DictationState.ERROR);
        onError?.(err);
      }
      return;
    }

    // WebRTC mode — combine finalized + any remaining partial
    const finalText = [transcriptRef.current, partialRef.current.trim()]
      .filter(Boolean)
      .join(' ')
      .trim();

    cleanup();
    setTranscript(finalText);
    setPartialTranscript('');
    setState(DictationState.IDLE);
    onTranscriptComplete?.(finalText);
  }, [cleanup, onTranscriptComplete, onError]);

  // ----- Cancel dictation -----
  const cancelDictation = useCallback(() => {
    cleanup();
    setTranscript('');
    setPartialTranscript('');
    setDuration(0);
    setError(null);
    setState(DictationState.IDLE);
  }, [cleanup]);

  // ----- Clear error -----
  const clearError = useCallback(() => {
    setError(null);
    if (stateRef.current === DictationState.ERROR) {
      setState(DictationState.IDLE);
    }
  }, []);

  return {
    state,
    isDictating: state !== DictationState.IDLE,
    isConnecting: state === DictationState.CONNECTING,
    isListening: state === DictationState.LISTENING,
    isActive: state === DictationState.ACTIVE,
    isFallback: state === DictationState.FALLBACK,
    isProcessing: state === DictationState.PROCESSING,

    transcript,
    partialTranscript,
    audioLevel,
    duration,
    error,

    startDictation,
    finishDictation,
    cancelDictation,
    clearError,

    isSupported,
    durationFormatted: formatDuration(duration),
  };
};

function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export default useRealtimeTranscription;
