'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { sound } from '@/lib/sound';
import { stopSpeech, registerAudioElement } from '@/lib/speech';
import {
  evaluateShadowingAttempt,
  ShadowingEvaluation,
  AcousticStats,
} from '@/lib/shadowing-engine';

interface UseShadowingRecorderOptions {
  targetText: string;
  accent: 'en-US' | 'en-GB' | 'en-AU';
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

    const step = Math.max(1, Math.floor(ch.length / 4000));
    let peak = 0;
    let sumSq = 0;
    let voiced = 0;
    let total = 0;
    for (let i = 0; i < ch.length; i += step) {
      const s = Math.abs(ch[i]);
      if (s > peak) peak = s;
      sumSq += s * s;
      total++;
      if (s >= 0.015) voiced++;
    }
    try {
      ctx.close();
    } catch {}
    return {
      peakRms: peak,
      avgRms: total > 0 ? Math.sqrt(sumSq / total) : 0,
      voicedFrames: voiced,
      totalFrames: Math.max(1, total),
      durationSec: Math.max(durationSec, decoded.duration || durationSec),
    };
  } catch {
    return defaultStats;
  }
}

export function useShadowingRecorder({
  targetText,
  accent,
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
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRecordingRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const latestSessionTranscriptRef = useRef('');
  const transcriptRef = useRef('');
  const recordStartMsRef = useRef(0);
  const targetTextRef = useRef(targetText);

  useEffect(() => {
    targetTextRef.current = targetText;
  }, [targetText]);

  // Pre-initialize SpeechRecognition on mount / accent change so .start() runs SYNCHRONOUSLY on click (Safari requirement)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = accent === 'en-AU' ? 'en-US' : accent;

    rec.onresult = (event: any) => {
      // Iterate from index 0 cleanly for maximum Safari WebKit + Chrome compatibility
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
        setMicStatusNote(
          "Brauzer diktofoni o'chiq (Safari → Settings → Siri & Dictation). Ovozingiz baribir yozib olinmoqda va tinglash mumkin."
        );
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
      if (isRecordingRef.current && recognitionRef.current === rec) {
        try {
          rec.lang = 'en-US';
          rec.start();
        } catch {}
      }
    };

    recognitionRef.current = rec;
    return () => {
      try {
        rec.stop();
      } catch {}
    };
  }, [accent]);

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

    // Reset state cleanly before synchronous gesture work
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    latestSessionTranscriptRef.current = '';
    lastBlobRef.current = null;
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

    isRecordingRef.current = true;

    // 1. CRITICAL FOR SAFARI & MOBILE: Call SpeechRecognition.start() SYNCHRONOUSLY inside user click (BEFORE any await!)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = accent === 'en-AU' ? 'en-US' : accent;
        recognitionRef.current.start();
      } catch {}
    }

    if (!navigator?.mediaDevices?.getUserMedia) {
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
      // Keep STT alive if browser already granted SpeechRecognition even when MediaRecorder failed
      if (!recognitionRef.current) {
        isRecordingRef.current = false;
        setIsRecording(false);
        setMicStatusNote(
          "Mikrofonga ruxsat berilmadi. Brauzer manzil satridagi mikrofon belgisidan ruxsat bering."
        );
      } else {
        setIsRecording(true);
      }
    }
  };

  const stopRecordingAndAnalyze = () => {
    sound.playClick();
    const durationSec = Math.max(0.5, (Date.now() - (recordStartMsRef.current || Date.now())) / 1000);

    setIsRecording(false);
    stopHardwareStreams();

    setTimeout(async () => {
      const spoken = [
        accumulatedTranscriptRef.current,
        latestSessionTranscriptRef.current,
      ]
        .filter(Boolean)
        .join(' ')
        .trim() || transcriptRef.current;

      const acoustic = await analyzeBlobAcoustics(lastBlobRef.current, durationSec);
      const result = evaluateShadowingAttempt(targetTextRef.current, spoken, acoustic);
      setSpeechAnalysis(result);

      if (!result.acousticOnly && result.similarityScore >= 78 && onHighAccuracyWin) {
        onHighAccuracyWin(result.similarityScore);
      } else if (result.silenceDetected) {
        sound.playError();
      } else if (result.acousticOnly) {
        sound.playSuccess();
      }
    }, 650);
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
