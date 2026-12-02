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
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const isRecordingRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const transcriptRef = useRef('');
  const recordStartMsRef = useRef(0);
  const targetTextRef = useRef(targetText);
  const acousticRef = useRef<AcousticStats>({
    peakRms: 0,
    avgRms: 0,
    voicedFrames: 0,
    totalFrames: 0,
    durationSec: 0,
  });

  useEffect(() => {
    targetTextRef.current = targetText;
  }, [targetText]);

  const teardownRecordingHardware = useCallback(() => {
    isRecordingRef.current = false;

    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (meterRafRef.current !== null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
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
      recognitionRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
  }, []);

  const resetPhraseRecording = useCallback(() => {
    stopSpeech();
    teardownRecordingHardware();
    setIsRecording(false);
    setUserTranscript('');
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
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
  }, [teardownRecordingHardware, userAudioUrl]);

  useEffect(() => {
    return () => {
      teardownRecordingHardware();
      if (userAudioPlayerRef.current) {
        try {
          userAudioPlayerRef.current.pause();
        } catch {}
      }
    };
  }, [teardownRecordingHardware]);

  const launchSpeechRecognition = useCallback(
    (langCode: string, allowRetryFallback: boolean) => {
      if (typeof window === 'undefined' || !isRecordingRef.current) return;
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        // 'en-US' is universally enabled on macOS Safari & Chrome, avoiding silent en-AU/en-GB failures
        rec.lang = langCode;

        rec.onresult = (event: any) => {
          let finalizedDelta = '';
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const piece = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              finalizedDelta += piece + ' ';
            } else {
              interim += piece + ' ';
            }
          }
          if (finalizedDelta.trim()) {
            accumulatedTranscriptRef.current = (
              accumulatedTranscriptRef.current + ' ' + finalizedDelta
            ).trim();
          }
          const combined = (accumulatedTranscriptRef.current + ' ' + interim).trim();
          transcriptRef.current = combined;
          setUserTranscript(combined);
        };

        rec.onerror = (e: any) => {
          const code = e?.error || '';
          if (
            allowRetryFallback &&
            isRecordingRef.current &&
            (code === 'language-not-supported' || code === 'audio-capture')
          ) {
            setTimeout(() => {
              if (isRecordingRef.current) launchSpeechRecognition('en-US', false);
            }, 120);
            return;
          }
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            setMicStatusNote(
              "Brauzer diktofoni o'chiq (Safari → Settings → Siri & Dictation). Ovozingiz baribir yozib olinmoqda va tinglash mumkin."
            );
          }
        };

        rec.onend = () => {
          if (isRecordingRef.current && recognitionRef.current === rec) {
            setTimeout(() => {
              if (isRecordingRef.current) {
                launchSpeechRecognition('en-US', false);
              }
            }, 80);
          }
        };

        recognitionRef.current = rec;
        rec.start();
      } catch {}
    },
    []
  );

  const startRecording = async () => {
    sound.playClick();
    teardownRecordingHardware();

    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    acousticRef.current = {
      peakRms: 0,
      avgRms: 0,
      voicedFrames: 0,
      totalFrames: 0,
      durationSec: 0,
    };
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

    if (!navigator?.mediaDevices?.getUserMedia) {
      setMicStatusNote('Brauzeringizda mikrofon API topilmadi.');
      return;
    }

    try {
      // Acquire microphone stream FIRST so Safari/WebKit never collides with SpeechRecognition
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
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
          const url = URL.createObjectURL(audioBlob);
          setUserAudioUrl(url);
        }
      };

      mediaRecorder.start(150);

      // Attach live Web Audio AnalyserNode to measure real mic volume & voiced continuity
      try {
        const AudioCtx =
          window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);

          const data = new Float32Array(analyser.fftSize);
          let sumRms = 0;

          const sampleAudio = () => {
            if (!isRecordingRef.current) return;
            analyser.getFloatTimeDomainData(data);
            let sq = 0;
            for (let i = 0; i < data.length; i++) {
              sq += data[i] * data[i];
            }
            const rms = Math.sqrt(sq / data.length);
            const normalized = Math.min(100, Math.round(rms * 420));
            setMicLevel(normalized);

            const stats = acousticRef.current;
            stats.totalFrames++;
            sumRms += rms;
            stats.avgRms = sumRms / stats.totalFrames;
            if (rms > stats.peakRms) stats.peakRms = rms;
            if (rms >= 0.014) stats.voicedFrames++;

            meterRafRef.current = requestAnimationFrame(sampleAudio);
          };

          isRecordingRef.current = true;
          meterRafRef.current = requestAnimationFrame(sampleAudio);
        }
      } catch {
        isRecordingRef.current = true;
      }

      isRecordingRef.current = true;
      recordStartMsRef.current = Date.now();
      setIsRecording(true);

      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      // Start SpeechRecognition slightly after mic lock settles (prevents Safari CoreAudio conflict)
      const preferredSttLang = accent === 'en-AU' ? 'en-US' : accent;
      setTimeout(() => {
        if (isRecordingRef.current) {
          launchSpeechRecognition(preferredSttLang, true);
        }
      }, 100);
    } catch (err) {
      console.warn('Microphone access denied:', err);
      teardownRecordingHardware();
      setIsRecording(false);
      setMicStatusNote(
        "Mikrofonga ruxsat berilmadi. Brauzer manzil satridagi 🔒/mikrofon belgisidan ruxsat bering."
      );
    }
  };

  const stopRecordingAndAnalyze = () => {
    sound.playClick();
    const durationSec = Math.max(0.5, (Date.now() - (recordStartMsRef.current || Date.now())) / 1000);
    acousticRef.current.durationSec = durationSec;

    setIsRecording(false);
    teardownRecordingHardware();

    setTimeout(() => {
      const spoken = transcriptRef.current || accumulatedTranscriptRef.current || '';
      const result = evaluateShadowingAttempt(
        targetTextRef.current,
        spoken,
        acousticRef.current
      );
      setSpeechAnalysis(result);

      if (!result.acousticOnly && result.similarityScore >= 78 && onHighAccuracyWin) {
        onHighAccuracyWin(result.similarityScore);
      } else if (result.silenceDetected) {
        sound.playError();
      } else if (result.acousticOnly) {
        sound.playSuccess();
      }
    }, 550);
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
