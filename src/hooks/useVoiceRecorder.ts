import { useCallback, useEffect, useRef, useState } from 'react';
import { blobToBase64, transcribeAudioClip } from '../services/aiApi';

interface UseVoiceRecorderOptions {
  context?: 'prospect' | 'rep';
  onTranscribed: (transcript: string, audioMeta?: { base64: string; mimeType: string }) => void;
}

export function useVoiceRecorder({ context = 'rep', onTranscribed }: UseVoiceRecorderOptions) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const onTranscribedRef = useRef(onTranscribed);
  onTranscribedRef.current = onTranscribed;

  useEffect(() => {
    if (!recording) {
      setElapsedSeconds(0);
      return;
    }
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone recording is not available in this browser. You can upload an audio file instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        const rawMime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: rawMime });
        chunksRef.current = [];

        if (blob.size < 200) {
          setError('Recording was too short. Speak for a moment and stop again.');
          return;
        }

        setTranscribing(true);
        try {
          const base64 = await blobToBase64(blob);
          const transcript = await transcribeAudioClip({
            audioBase64: base64,
            mimeType: rawMime,
            context,
          });
          onTranscribedRef.current(transcript, { base64, mimeType: rawMime });
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Transcription failed.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone permission was denied or no microphone was found. You can upload an audio file instead.');
      setRecording(false);
    }
  }, [context]);

  const transcribeUploadedFile = useCallback(
    async (file: File) => {
      setError(null);
      setTranscribing(true);
      try {
        const base64 = await blobToBase64(file);
        const mimeType = file.type || 'audio/mpeg';
        const transcript = await transcribeAudioClip({
          audioBase64: base64,
          mimeType,
          context,
        });
        onTranscribedRef.current(transcript, { base64, mimeType });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not transcribe audio file.');
      } finally {
        setTranscribing(false);
      }
    },
    [context]
  );

  return {
    recording,
    transcribing,
    elapsedSeconds,
    error,
    clearError: () => setError(null),
    startRecording,
    stopRecording,
    transcribeUploadedFile,
  };
}
