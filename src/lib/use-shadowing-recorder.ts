'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { sound } from '@/lib/sound';
import { stopSpeech, registerAudioElement } from '@/lib/speech';
import type { TtsAccent } from '@/lib/tts-types';
import {
  evaluateShadowingAttempt,
  ShadowingEvaluation,
  AcousticStats,
} from '@/lib/shadowing-engine';

interface UseShadowingRecorderOptions {
  targetText: string;
  accent: TtsAccent;
  onAttemptCompleted?: (score: number) => void;
  onHighAccuracyWin?: (score: number) => void;
}

async function analyzeBlobAcoustics(
  blob: Blob | null,
  durationSec: number
): Promise<AcousticStats> {
  const fallbackHasAudio = Boolean(blob && blob.size > 2200 && durationSec >= 0.5);
  const defaultStats: AcousticStats = {
    peakRms: fallbackHasAudio ? 0.08 : 0.0,
    avgRms: fallbackHasAudio ? 0.035 : 0.0,
    voicedFrames: fallbackHasAudio ? 15 : 0,
    totalFrames: 30,
    durationSec,
    voicedDurationSec: fallbackHasAudio ? Math.max(0.5, durationSec * 0.85) : 0,
    voicedEnvelope: [],
  };

  if (!blob || blob.size < 1000 || typeof window === 'undefined') {
    return defaultStats;
  }

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return defaultStats;
    const ctx = new AudioCtx();
    const arrayBuf = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    const ch = decoded.getChannelData(0);
    const decodedDur = Math.max(durationSec, decoded.duration || durationSec);

    const frameCount = Math.min(120, Math.max(24, Math.floor(decodedDur * 18)));
    const samplesPerFrame = Math.max(1, Math.floor(ch.length / frameCount));
    const frameRms: number[] = [];

    let peak = 0;
    let sumSq = 0;
    let totalSamples = 0;

    for (let f = 0; f < frameCount; f++) {
      const start = f * samplesPerFrame;
      const end = f === frameCount - 1 ? ch.length : Math.min(ch.length, start + samplesPerFrame);
      let fSumSq = 0;
      const stride = Math.max(1, Math.floor((end - start) / 120));
      let count = 0;
      for (let i = start; i < end; i += stride) {
        const s = Math.abs(ch[i]);
        if (s > peak) peak = s;
        fSumSq += s * s;
        sumSq += s * s;
        count++;
        totalSamples++;
      }
      frameRms.push(count > 0 ? Math.sqrt(fSumSq / count) : 0);
    }

    const voicedThresh = Math.max(0.012, peak * 0.14);
    let voicedFrames = 0;
    let firstVoiced = -1;
    let lastVoiced = -1;
    for (let f = 0; f < frameRms.length; f++) {
      if (frameRms[f] >= voicedThresh) {
        voicedFrames++;
        if (firstVoiced === -1) firstVoiced = f;
        lastVoiced = f;
      }
    }

    const voicedEnvelope =
      firstVoiced !== -1 && lastVoiced >= firstVoiced
        ? frameRms.slice(firstVoiced, lastVoiced + 1)
        : [];
    const voicedDurationSec =
      firstVoiced !== -1
        ? ((lastVoiced - firstVoiced + 1) / Math.max(1, frameRms.length)) * decodedDur
        : 0;

    try {
      ctx.close();
    } catch {}

    return {
      peakRms: peak,
      avgRms: totalSamples > 0 ? Math.sqrt(sumSq / totalSamples) : 0,
      voicedFrames,
      totalFrames: Math.max(1, frameRms.length),
      durationSec: decodedDur,
      voicedDurationSec,
      voicedEnvelope,
    };
  } catch {
    return defaultStats;
  }
}

function getRecognitionLanguage(accent: TtsAccent): string {
  if (accent === 'uz-UZ') return 'uz-UZ';
  return accent === 'en-GB' ? 'en-GB' : 'en-US';
}

export function useShadowingRecorder({
  targetText,
  accent,
  onAttemptCompleted,
  onHighAccuracyWin,
}: UseShadowingRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [micStatusNote, setMicStatusNote] = useState<string | null>(null);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [speechAnalysis, setSpeechAnalysis] = useState<ShadowingEvaluation | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const lastBlobRef = useRef<Blob | null>(null);
  const blobResolveRef = useRef<(() => void) | null>(null);
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRecordingRef = useRef(false);
  const sttBlockedRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const latestSessionTranscriptRef = useRef('');
  const transcriptRef = useRef('');
  const recordStartMsRef = useRef(0);
  const targetTextRef = useRef(targetText);
  const accentRef = useRef(accent);

  useEffect(() => {
    targetTextRef.current = targetText;
  }, [targetText]);

  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  const startFreshRecognition = useCallback(() => {
    if (typeof window === 'undefined' || sttBlockedRef.current) return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {}
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = getRecognitionLanguage(accentRef.current);

    rec.onresult = (event: any) => {
      let currentSession = '';
      for (let i = 0; i < event.results.length; i++) {
        currentSession += (event.results[i][0]?.transcript || '') + ' ';
      }
      latestSessionTranscriptRef.current = currentSession.trim();
      const combined = [accumulatedTranscriptRef.current, latestSessionTranscriptRef.current]
        .filter(Boolean)
        .join(' ')
        .trim();
      transcriptRef.current = combined;
      setUserTranscript(combined);
    };

    rec.onerror = (e: any) => {
      const code = e?.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        sttBlockedRef.current = true;
      } else if (code === 'language-not-supported' && rec.lang !== 'en-US') {
        try {
          rec.lang = 'en-US';
        } catch {}
      }
    };

    rec.onend = () => {
      if (latestSessionTranscriptRef.current) {
        accumulatedTranscriptRef.current = [
          accumulatedTranscriptRef.current,
          latestSessionTranscriptRef.current,
        ]
          .filter(Boolean)
          .join(' ')
          .trim();
        latestSessionTranscriptRef.current = '';
      }
      if (isRecordingRef.current && !sttBlockedRef.current && recognitionRef.current === rec) {
        setTimeout(() => {
          if (isRecordingRef.current && !sttBlockedRef.current) {
            try {
              rec.lang = getRecognitionLanguage(accentRef.current);
              rec.start();
            } catch {}
          }
        }, 80);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {}
  }, []);

  const stopHardwareStreams = useCallback(() => {
    isRecordingRef.current = false;

    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (waveIntervalRef.current) {
      clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = null;
    }
    setMicLevel(0);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {}
      mediaStreamRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
  }, []);

  const resetPhraseRecording = useCallback(() => {
    stopSpeech();
    stopHardwareStreams();
    setIsRecording(false);
    setUserTranscript('');
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    latestSessionTranscriptRef.current = '';
    lastBlobRef.current = null;
    setMicStatusNote(null);
    setSpeechAnalysis(null);
    setIsPlayingUserAudio(false);
    if (userAudioPlayerRef.current) {
      userAudioPlayerRef.current.pause();
      userAudioPlayerRef.current.currentTime = 0;
    }
    if (userAudioUrl) {
      try {
        URL.revokeObjectURL(userAudioUrl);
      } catch {}
    }
    setUserAudioUrl(null);
  }, [stopHardwareStreams, userAudioUrl]);

  useEffect(() => {
    return () => {
      stopHardwareStreams();
      if (userAudioPlayerRef.current) {
        try {
          userAudioPlayerRef.current.pause();
        } catch {}
      }
    };
  }, [stopHardwareStreams]);

  const startRecording = async () => {
    sound.playClick();

    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    latestSessionTranscriptRef.current = '';
    lastBlobRef.current = null;
    sttBlockedRef.current = false;
    recordStartMsRef.current = Date.now();
    setUserTranscript('');
    setMicStatusNote(null);
    setSpeechAnalysis(null);
    if (userAudioUrl) {
      try {
        URL.revokeObjectURL(userAudioUrl);
      } catch {}
    }
    setUserAudioUrl(null);
    audioChunksRef.current = [];
    setRecordingSeconds(0);

    stopSpeech();

    stopHardwareStreams();
    isRecordingRef.current = true;

    // 1. CRITICAL FOR SAFARI & CHROME: Create & start fresh SpeechRecognition SYNCHRONOUSLY inside user click (BEFORE any await!)
    startFreshRecognition();

    if (!navigator?.mediaDevices?.getUserMedia) {
      setMicStatusNote('Bu brauzerda mikrofon yozuvi ishlamaydi. HTTPS manzilda Chrome yoki Safari orqali oching.');
      setIsRecording(true);
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
      return;
    }

    // 2. Capture MediaRecorder stream cleanly without competing Web Audio AudioContext
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!isRecordingRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const nativeMime =
          mediaRecorder.mimeType || audioChunksRef.current[0]?.type || 'audio/mp4';
        const audioBlob = new Blob(audioChunksRef.current, { type: nativeMime });
        if (audioBlob.size > 0) {
          lastBlobRef.current = audioBlob;
          const url = URL.createObjectURL(audioBlob);
          setUserAudioUrl(url);
        }
        if (blobResolveRef.current) {
          blobResolveRef.current();
          blobResolveRef.current = null;
        }
      };

      mediaRecorder.start(150);
      setIsRecording(true);

      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = setInterval(() => {
        setMicLevel((prev) => (prev > 65 ? 45 + Math.round(Math.random() * 25) : 65 + Math.round(Math.random() * 35)));
      }, 180);
    } catch (err) {
      console.warn('Microphone access error:', err);
      stopHardwareStreams();
      setIsRecording(false);
      setMicStatusNote(
        "Mikrofonga ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering va qayta urinib ko‘ring."
      );
    }
  };

  const stopRecordingAndAnalyze = () => {
    sound.playClick();
    const durationSec = Math.max(0.5, (Date.now() - (recordStartMsRef.current || Date.now())) / 1000);

    const waitForBlob = new Promise<void>((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        resolve();
        return;
      }
      blobResolveRef.current = resolve;
      setTimeout(() => {
        if (blobResolveRef.current) {
          blobResolveRef.current();
          blobResolveRef.current = null;
        }
      }, 750);
    });

    setIsRecording(false);
    stopHardwareStreams();

    Promise.all([
      waitForBlob,
      new Promise<void>((resolve) => setTimeout(resolve, 450)),
    ]).then(async () => {
      const spoken = [
        accumulatedTranscriptRef.current,
        latestSessionTranscriptRef.current,
      ]
        .filter(Boolean)
        .join(' ')
        .trim() || transcriptRef.current;

      let finalTranscript = spoken;
      if (!finalTranscript && lastBlobRef.current && lastBlobRef.current.size > 1000) {
        try {
          const form = new FormData();
          const mime = lastBlobRef.current.type || 'audio/webm';
          const extension = mime.includes('mp4') ? 'm4a' : mime.includes('wav') ? 'wav' : 'webm';
          form.append('audio', lastBlobRef.current, `shadowing.${extension}`);
          form.append('language', accentRef.current === 'uz-UZ' ? 'uz' : 'en');
          const response = await fetch('/api/speech/transcribe', { method: 'POST', body: form });
          const payload = await response.json().catch(() => ({}));
          if (response.ok && typeof payload.text === 'string') {
            finalTranscript = payload.text.trim();
            transcriptRef.current = finalTranscript;
            setUserTranscript(finalTranscript);
          } else if (payload.error) {
            setMicStatusNote(`Ovozni matnga aylantirib bo‘lmadi: ${payload.error}`);
          }
        } catch {
          setMicStatusNote('Ovozni matnga aylantirish vaqtincha ishlamadi. Qayta yozib ko‘ring.');
        }
      }

      const acoustic = await analyzeBlobAcoustics(lastBlobRef.current, durationSec);
      const result = evaluateShadowingAttempt(targetTextRef.current, finalTranscript, acoustic);
      setSpeechAnalysis(result);

      if (!result.silenceDetected) onAttemptCompleted?.(result.similarityScore);
      if (result.silenceDetected) {
        sound.playError();
      } else if (result.similarityScore >= 78 && onHighAccuracyWin) {
        onHighAccuracyWin(result.similarityScore);
      } else {
        sound.playSuccess();
      }
    });
  };

  const handlePlayUserAudio = () => {
    if (!userAudioUrl) return;
    sound.playClick();

    if (isPlayingUserAudio) {
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.pause();
        userAudioPlayerRef.current.currentTime = 0;
      }
      setIsPlayingUserAudio(false);
      return;
    }

    const audio = new Audio(userAudioUrl);
    registerAudioElement(audio);
    userAudioPlayerRef.current = audio;
    setIsPlayingUserAudio(true);

    audio.onended = () => setIsPlayingUserAudio(false);
    audio.onerror = () => setIsPlayingUserAudio(false);
    audio.play().catch(() => setIsPlayingUserAudio(false));
  };

  return {
    isRecording,
    recordingSeconds,
    micLevel,
    micStatusNote,
    userAudioUrl,
    isPlayingUserAudio,
    userTranscript,
    speechAnalysis,
    startRecording,
    stopRecordingAndAnalyze,
    handlePlayUserAudio,
    resetPhraseRecording,
  };
}
