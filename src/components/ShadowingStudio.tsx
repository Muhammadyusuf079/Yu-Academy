'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Check,
  Award,
  ChevronLeft,
  ChevronRight,
  Search,
  Headphones,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { speakTextWithGender, stopSpeech, preloadSpeechAudio, registerAudioElement } from '@/lib/speech';
import { useGamification } from '@/lib/xp-store';
import confetti from 'canvas-confetti';
import {
  SHADOWING_CATEGORIES,
  SHADOWING_PHRASES_2026,
  ShadowingPhrase,
} from '@/data/shadowing-phrases-2026';

interface ShadowingStudioProps {
  onOpenModal?: () => void;
}

export default function ShadowingStudio({ onOpenModal }: ShadowingStudioProps = {}) {
  const { addXP } = useGamification();

  // Active Category & Phrase
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePhraseId, setActivePhraseId] = useState<number>(2); // Default to #2: Seldom do students realize...
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Voice & Playback Controls
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [selectedAccent, setSelectedAccent] = useState<'en-US' | 'en-GB' | 'en-AU'>('en-US');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  // Audio Recording & Evaluation States
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState<boolean>(false);
  const [userTranscript, setUserTranscript] = useState<string>('');

  const [speechAnalysis, setSpeechAnalysis] = useState<{
    similarityScore: number;
    intonationScore: number;
    fluencyScore: number;
    totalWords: number;
    correctWords: number;
    bandBadge: string;
    words: { original: string; clean: string; isCorrect: boolean }[];
  } | null>(null);

  // Pagination for Phrases list
  const [visibleCount, setVisibleCount] = useState<number>(20);

  // MediaRecorder & SpeechRecognition Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const transcriptRef = useRef<string>('');
  const accumulatedTranscriptRef = useRef<string>('');
  const isRecordingRef = useRef<boolean>(false);
  const recordStartMsRef = useRef<number>(0);

  // Filtered Phrases
  const filteredPhrases = useMemo(() => {
    let pool = SHADOWING_PHRASES_2026;
    if (selectedCategory !== 'all') {
      pool = pool.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      pool = pool.filter(
        (p) =>
          p.text.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
      );
    }
    return pool;
  }, [selectedCategory, searchQuery]);

  // Current active phrase
  const activePhrase = useMemo(() => {
    return (
      filteredPhrases.find((p) => p.id === activePhraseId) ||
      filteredPhrases[0] ||
      SHADOWING_PHRASES_2026[0]
    );
  }, [filteredPhrases, activePhraseId]);

  const currentIdxInFiltered = useMemo(() => {
    return filteredPhrases.findIndex((p) => p.id === activePhrase.id);
  }, [filteredPhrases, activePhrase]);

  // Preload Studio Neural Audio (both Female and Male) whenever active phrase or accent changes
  useEffect(() => {
    if (!activePhrase?.text) return;
    preloadSpeechAudio(activePhrase.text, voiceGender, selectedAccent);
    preloadSpeechAudio(activePhrase.text, voiceGender === 'female' ? 'male' : 'female', selectedAccent);
  }, [activePhrase.id, activePhrase.text, selectedAccent, voiceGender]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      stopSpeech();
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
          mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
        } catch {}
      }
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.pause();
      }
    };
  }, []);

  // Initialize Speech Recognition (continuous + accent-aware + auto-resume while recording)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = selectedAccent;

        recognition.onresult = (event: any) => {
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

        recognition.onend = () => {
          if (isRecordingRef.current) {
            try {
              recognition.start();
            } catch {}
          }
        };

        recognition.onerror = (e: any) => {
          if (e?.error !== 'no-speech' && e?.error !== 'aborted') {
            console.warn('Speech recognition status:', e?.error);
          }
        };

        recognitionRef.current = recognition;
        return () => {
          try { recognition.stop(); } catch {}
        };
      }
    }
  }, [selectedAccent]);

  // Voice Accent Label
  const getAccentDisplayLabel = () => {
    const isMale = voiceGender === 'male';
    if (isMale) {
      if (selectedAccent === 'en-US') return '🇺🇸 American Natural (Guy - Human Neural Male)';
      if (selectedAccent === 'en-AU') return '🇦🇺 Australian Accent (William - Human Neural Male)';
      return '🇬🇧 British Oxford (Ryan - Human BBC RP Male)';
    } else {
      if (selectedAccent === 'en-US') return '🇺🇸 American Expressive (Jenny - Human Neural Female)';
      if (selectedAccent === 'en-AU') return '🇦🇺 Australian Native (Natasha - Human Neural Female)';
      return '🇬🇧 British Oxford (Sonia - Human Oxford RP Female)';
    }
  };

  // Play Native Phrase with selected gender and speed
  const handleTogglePlay = () => {
    sound.playClick();
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakTextWithGender(
        activePhrase.text,
        voiceGender,
        speechSpeed,
        undefined,
        () => setIsPlaying(false),
        () => setIsPlaying(false),
        selectedAccent
      );
    }
  };

  // Speak single word on click
  const speakSingleWord = (word: string) => {
    if (!word) return;
    sound.playClick();
    setIsPlaying(false);
    setSpeakingWord(word);
    speakTextWithGender(
      word,
      voiceGender,
      0.9,
      undefined,
      () => setSpeakingWord(null),
      () => setSpeakingWord(null),
      selectedAccent
    );
  };

  // Start Real Microphone Recording
  const startRecording = async () => {
    sound.playClick();
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    isRecordingRef.current = true;
    recordStartMsRef.current = Date.now();
    setUserTranscript('');
    setSpeechAnalysis(null);
    if (userAudioUrl) {
      try { URL.revokeObjectURL(userAudioUrl); } catch {}
    }
    setUserAudioUrl(null);
    audioChunksRef.current = [];
    setRecordingSeconds(0);

    // Stop native speech if playing
    stopSpeech();
    setIsPlaying(false);
    setSpeakingWord(null);

    // Start speech recognition SYNCHRONOUSLY inside click gesture first (Safari/Chrome compatibility)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = selectedAccent;
        recognitionRef.current.start();
      } catch {}
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Use native container MIME type (audio/mp4 on Safari, audio/webm on Chrome)
        const nativeMime =
          mediaRecorder.mimeType ||
          audioChunksRef.current[0]?.type ||
          'audio/mp4';
        const audioBlob = new Blob(audioChunksRef.current, { type: nativeMime });
        const url = URL.createObjectURL(audioBlob);
        setUserAudioUrl(url);
      };

      mediaRecorder.start(150);
      setIsRecording(true);

      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.warn('Microphone error:', err);
      isRecordingRef.current = false;
      setIsRecording(false);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      alert("Mikrofonga ruxsat berilmadi. Iltimos, brauzerda mikrofon tugmasiga ruxsat bering.");
    }
  };

  // Stop Recording & Analyze Pronunciation
  const stopRecordingAndAnalyze = () => {
    sound.playClick();
    isRecordingRef.current = false;
    setIsRecording(false);

    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    // Wait briefly for final SpeechRecognition flush then evaluate real spoken transcript
    setTimeout(() => {
      evaluateSpokenWords(transcriptRef.current || accumulatedTranscriptRef.current || '');
    }, 650);
  };

  // Evaluate REAL pronunciation & fluency accuracy word by word (1-to-1 ordered token matching)
  const evaluateSpokenWords = (spoken: string) => {
    const targetWords = activePhrase.text.split(/\s+/).filter(Boolean);
    const spokenTokens = (spoken || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);

    let correctCount = 0;
    let lastMatchIdx = -1;
    let orderedMatches = 0;
    const usedTokenIndices = new Set<number>();

    const evaluatedWords = targetWords.map((original) => {
      const clean = original.toLowerCase().replace(/[^\w]/g, '');
      const matchIdx = spokenTokens.findIndex((tok, tIdx) => {
        if (usedTokenIndices.has(tIdx)) return false;
        if (tok === clean) return true;
        if (clean.length >= 4 && Math.abs(tok.length - clean.length) <= 1) {
          let dist = Math.abs(tok.length - clean.length);
          for (let i = 0; i < Math.min(tok.length, clean.length); i++) {
            if (tok[i] !== clean[i]) dist++;
          }
          return dist <= 1;
        }
        return false;
      });

      const isCorrect = matchIdx !== -1;
      if (isCorrect) {
        usedTokenIndices.add(matchIdx);
        correctCount++;
        if (matchIdx >= lastMatchIdx) {
          orderedMatches++;
          lastMatchIdx = matchIdx;
        }
      }
      return { original, clean, isCorrect };
    });

    const elapsedSec = Math.max(1, (Date.now() - (recordStartMsRef.current || Date.now())) / 1000);
    const expectedSec = Math.max(1.5, targetWords.length / 2.3);
    const paceRatio = Math.min(expectedSec, elapsedSec) / Math.max(expectedSec, elapsedSec);

    const similarityScore =
      spokenTokens.length === 0 || targetWords.length === 0
        ? 0
        : Math.round((correctCount / targetWords.length) * 100);

    const orderScore =
      targetWords.length > 0 && spokenTokens.length > 0
        ? Math.round((orderedMatches / targetWords.length) * 100)
        : 0;

    const intonationScore =
      spokenTokens.length === 0
        ? 0
        : Math.round(similarityScore * 0.7 + orderScore * 0.3);

    const fluencyScore =
      spokenTokens.length === 0
        ? 0
        : Math.min(100, Math.round(similarityScore * 0.65 + paceRatio * 100 * 0.35));

    let bandBadge = 'Qayta urinib ko‘ring (< Band 5.5)';
    if (similarityScore >= 90) bandBadge = 'IELTS Band 8.5–9.0 (Oliy Natija)';
    else if (similarityScore >= 78) bandBadge = 'IELTS Band 8.0 (Kuchli)';
    else if (similarityScore >= 62) bandBadge = 'IELTS Band 7.0–7.5 (Yaxshi)';
    else if (similarityScore >= 40) bandBadge = 'IELTS Band 6.0–6.5 (O‘rtacha)';

    setSpeechAnalysis({
      similarityScore,
      intonationScore,
      fluencyScore,
      totalWords: targetWords.length,
      correctWords: correctCount,
      bandBadge,
      words: evaluatedWords,
    });

    if (similarityScore >= 78) {
      sound.playSuccess();
      addXP(50, "Shadowing talaffuz mashqi muvaffaqiyatli bajarildi!");
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
      } catch {}
    } else if (similarityScore < 50) {
      sound.playError();
    }
  };

  // Play back user's recorded audio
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

    audio.onended = () => {
      setIsPlayingUserAudio(false);
    };
    audio.onerror = () => {
      setIsPlayingUserAudio(false);
    };

    audio.play().catch(() => {
      setIsPlayingUserAudio(false);
    });
  };

  // Navigate to previous / next phrase
  const handlePrevPhrase = () => {
    if (currentIdxInFiltered > 0) {
      sound.playClick();
      const prev = filteredPhrases[currentIdxInFiltered - 1];
      setActivePhraseId(prev.id);
      resetPhraseStates();
    }
  };

  const handleNextPhrase = () => {
    if (currentIdxInFiltered < filteredPhrases.length - 1) {
      sound.playClick();
      const next = filteredPhrases[currentIdxInFiltered + 1];
      setActivePhraseId(next.id);
      resetPhraseStates();
    }
  };

  const resetPhraseStates = () => {
    stopSpeech();
    setIsPlaying(false);
    setUserTranscript('');
    setSpeechAnalysis(null);
    setUserAudioUrl(null);
  };

  // Format seconds mm:ss
  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <section id="shadowing-studio" className="py-14 sm:py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold border border-cyan-500/25 mb-4 shadow-sm">
            <Headphones className="w-4 h-4 text-cyan-500" />
            <span>2026 Cambridge &amp; College Board Nutq Standarti</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Shadowing &amp; Accent Studio
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
            IELTS Speaking Band 8.5–9.0 va SAT Nutq Trenajyori: 200+ rasmiy akademik gaplar, 
            haqiqiy erkak va ayol native speaker ovozlari hamda real vaqtli so&apos;zma-so&apos;z tahlil.
          </p>
        </div>

        {/* Category Pills Navigation (Horizontal Scrollable) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none pt-1">
          {SHADOWING_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat.id);
                  resetPhraseStates();
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-105'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Interface (Trainer Studio + Phrase Browser) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* LEFT 7 COLS: The Interactive Shadowing Trainer (Exact Replica of User Screenshot) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 transition-all">

            {/* Top Bar: Category Tag + Progress + Time + Level */}
            <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-extrabold text-[11px] border border-indigo-200 dark:border-indigo-800/40">
                  {activePhrase.categoryLabel}
                </span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  Gap {currentIdxInFiltered + 1} / {filteredPhrases.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onOpenModal && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenModal();
                    }}
                    className="px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                    title="Alohida to'liq ekranda ochish"
                  >
                    <span>🎙️ Alohida Oyna</span>
                    <span>↗</span>
                  </button>
                )}
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-[11px] border border-emerald-500/25">
                  ⏱️ {activePhrase.timing}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-[11px] border border-amber-500/30">
                  ⭐ {activePhrase.level}
                </span>
              </div>
            </div>

            {/* Voice Gender & Accent Selection Bar */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              {/* Spiker Jinsi Toggle (Qiz bola / Erkak) */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Spiker:</span>
                <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
                  <button
                    onClick={() => {
                      sound.playClick();
                      stopSpeech();
                      setIsPlaying(false);
                      setVoiceGender('female');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                      voiceGender === 'female'
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    👩 Haqiqiy Qiz Ovozi
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      stopSpeech();
                      setIsPlaying(false);
                      setVoiceGender('male');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                      voiceGender === 'male'
                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    👨 Erkak Spiker (Baritone)
                  </button>
                </div>
              </div>

              {/* Accent Picker */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">Aksent:</span>
                <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  {(['en-US', 'en-GB', 'en-AU'] as const).map((acc) => (
                    <button
                      key={acc}
                      onClick={() => {
                        sound.playClick();
                        stopSpeech();
                        setIsPlaying(false);
                        setSelectedAccent(acc);
                      }}
                      className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-xs ${
                        selectedAccent === acc
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {acc === 'en-US' ? '🇺🇸 US' : acc === 'en-GB' ? '🇬🇧 UK' : '🇦🇺 AU'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Neural Voice Accent Badge (Exact from User Screenshot Image 2) */}
            <div className="text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono font-bold text-xs border border-indigo-200 dark:border-indigo-800/50 shadow-sm">
                {getAccentDisplayLabel()}
              </span>
            </div>

            {/* BIG QUOTE BOX: The Target Phrase with Interactive Word Clicking */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 dark:bg-slate-850 border-2 border-indigo-100 dark:border-indigo-950/60 text-center relative group">
              <p className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-relaxed font-sans">
                &ldquo;
                {activePhrase.text.split(' ').map((word, wIdx) => {
                  const cleanW = word.replace(/^[^\w']+|[^\w']+$/g, '');
                  const isSpeakingThis = speakingWord === cleanW;
                  return (
                    <span
                      key={wIdx}
                      onClick={() => speakSingleWord(cleanW)}
                      title="So'zni alohida tinglash (bosing)"
                      className={`inline-block px-1 py-0.5 rounded-md cursor-pointer transition-all hover:bg-indigo-100 dark:hover:bg-indigo-900/40 hover:text-indigo-600 dark:hover:text-indigo-300 ${
                        isSpeakingThis ? 'bg-indigo-500 text-white ring-2 ring-indigo-400' : ''
                      }`}
                    >
                      {word}{' '}
                    </span>
                  );
                })}
                &rdquo;
              </p>

              <span className="text-[11px] font-medium text-slate-400 mt-2 block">
                👆 Har bir so&apos;z ustiga bosing — uning alohida toza talaffuzini eshitasiz
              </span>
            </div>

            {/* LISTEN BUTTON & SPEED PILLS (Exact Match to User Screenshot) */}
            <div className="space-y-4 pt-1">
              <div className="flex justify-center">
                <button
                  onClick={handleTogglePlay}
                  className={`px-8 py-3.5 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2.5 transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer ${
                    voiceGender === 'female'
                      ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 text-white shadow-pink-500/25'
                      : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white shadow-indigo-600/30'
                  }`}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  <span>
                    {isPlaying
                      ? "To'xtatish"
                      : `Tinglash ( ${voiceGender === 'female' ? '👩 Haqiqiy Qiz Ovozi' : '👨 Erkak Spiker'} )`}
                  </span>
                </button>
              </div>

              {/* Nutq Tezligi Pills */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap text-xs pt-1">
                <span className="text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1 mr-1">
                  ⚡ <span>Nutq tezligi:</span>
                </span>
                {[
                  { speed: 0.5, label: '0.5x (Juda sekin)' },
                  { speed: 0.75, label: '0.75x (Sekin)' },
                  { speed: 1.0, label: '1.0x (Tabiiy)' },
                  { speed: 1.25, label: '1.25x (Tez)' },
                  { speed: 1.5, label: '1.5x (Maksimal)' },
                ].map((s) => (
                  <button
                    key={s.speed}
                    onClick={() => {
                      sound.playClick();
                      setSpeechSpeed(s.speed);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      Math.abs(speechSpeed - s.speed) < 0.05
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* DASHED DIVIDER SECTION: Real Microphone Voice Recording (Image 2 Replica) */}
            <div className="p-6 rounded-3xl border-2 border-dashed border-indigo-300 dark:border-indigo-800/60 bg-indigo-50/40 dark:bg-slate-850/50 space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>🎙️</span>
                  <span>Endi o&apos;zingiz ovoz yozib takrorlang (Shadowing):</span>
                </h4>

                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white font-mono font-bold text-xs animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    <span>{formatTimer(recordingSeconds)}</span>
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Mikrofon tugmasini bosing va gapni xuddi native speaker kabi intonatsiya, tezlik va pauzalar bilan talaffuz qiling:
              </p>

              {/* Action Buttons: Record + Listen My Voice */}
              <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Ovozni Yozishni Boshlash</span>
                  </button>
                ) : (
                  <button
                    onClick={stopRecordingAndAnalyze}
                    className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-rose-600/30 animate-pulse transition-all cursor-pointer"
                  >
                    <MicOff className="w-4 h-4" />
                    <span>⏹️ Yozishni To&apos;xtatish &amp; Tahlil</span>
                  </button>
                )}

                <button
                  onClick={handlePlayUserAudio}
                  disabled={!userAudioUrl}
                  className={`px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
                    userAudioUrl
                      ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-md hover:bg-slate-50 cursor-pointer'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-60'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isPlayingUserAudio ? "To'xtatish" : "▶️ O'z Ovozimni Eshitish"}</span>
                </button>
              </div>

              {isRecording && (
                <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-400/50 text-xs flex items-center gap-2.5 animate-in fade-in">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                  <span className="text-slate-700 dark:text-slate-200 font-medium">
                    {userTranscript ? `🎙️ "${userTranscript}"` : "🎙️ Mikrofon yoqildi — gapni aniq o'qing..."}
                  </span>
                </div>
              )}

              {/* YU AI PRONUNCIATION & SPEECH RECOGNIZER CARD (Image 2 Replica) */}
              {speechAnalysis && (
                <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500/40 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-3">
                  
                  {/* Result Header & IELTS Band Badge */}
                  <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h5 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-500" />
                        <span>YU AI Pronunciation &amp; Speech Recognizer</span>
                      </h5>
                      <span className="text-[11px] text-slate-500 block">
                        Haqiqiy mikrofon va so&apos;zlar aniqligi tahlili
                      </span>
                    </div>

                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs border border-emerald-500/30">
                      {speechAnalysis.bandBadge}
                    </span>
                  </div>

                  {/* 3 Metrics: Spikerga o'xshashlik, Intonatsiya & Ritm, Nutq Ravonligi */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20">
                      <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                        {speechAnalysis.similarityScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        Spikerga o&apos;xshashlik
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-500/20">
                      <span className="text-xl sm:text-2xl font-black text-sky-600 dark:text-sky-400 font-mono block">
                        {speechAnalysis.intonationScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        Intonatsiya &amp; Ritm
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-500/20">
                      <span className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono block">
                        {speechAnalysis.fluencyScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        Nutq Ravonligi
                      </span>
                    </div>
                  </div>

                  {/* So'zma-so'z aniqlik */}
                  <div className="pt-2 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-800 dark:text-slate-200">
                        📝 SO&apos;ZMA-SO&apos;Z ANIQLIK ({speechAnalysis.correctWords}/{speechAnalysis.totalWords} TA TO&apos;G&apos;RI):
                      </span>
                      <span className="text-[10px] text-slate-500">
                        ✓ To&apos;g&apos;ri | ✗ Xato / Qolib ketgan
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      👆 Istalgan so&apos;z ustiga bosing — uning to&apos;g&apos;ri talaffuzini xohlaganingizcha qayta-qayta eshitishingiz mumkin:
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {speechAnalysis.words.map((w, idx) => (
                        <button
                          key={idx}
                          onClick={() => speakSingleWord(w.clean)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm ${
                            w.isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-500/50 hover:bg-rose-100'
                          }`}
                        >
                          {w.isCorrect ? (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <span className="text-rose-600 shrink-0">✗</span>
                          )}
                          <span>{w.original}</span>
                          <Volume2 className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Siz aytgan gap xulosasi */}
                  {userTranscript && (
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                        🎙️ Siz aytgan gap (Mikrofon tahlili):
                      </span>
                      <p className="italic text-slate-600 dark:text-slate-400">
                        &ldquo;{userTranscript}&rdquo;
                      </p>
                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Bottom Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handlePrevPhrase}
                disabled={currentIdxInFiltered <= 0}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  currentIdxInFiltered > 0
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 cursor-pointer'
                    : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Oldingi gap</span>
              </button>

              <span className="font-mono text-xs font-bold text-slate-400">
                Gap {currentIdxInFiltered + 1} / {filteredPhrases.length}
              </span>

              <button
                onClick={handleNextPhrase}
                disabled={currentIdxInFiltered >= filteredPhrases.length - 1}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  currentIdxInFiltered < filteredPhrases.length - 1
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md cursor-pointer'
                    : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                }`}
              >
                <span>Keyingi gap</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* RIGHT 5 COLS: Sticky Phrase Browser List (Zero Empty Void) */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 lg:self-start flex flex-col space-y-3.5">
            
            {/* Search Input & Total Count Header */}
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="font-bold">
                Jami topildi: <b className="text-indigo-600 dark:text-indigo-400 font-mono text-sm">{filteredPhrases.length} ta</b> gap
              </span>
              <span className="text-[11px]">Istalgan gapni bosing</span>
            </div>

            {/* Quick Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Gap yoki mavzu bo'yicha qidirish..."
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
              />
            </div>

            {/* Scrollable Phrases List */}
            <div className="space-y-2.5 max-h-[660px] overflow-y-auto p-1.5 pt-2">
              {filteredPhrases.slice(0, visibleCount).map((item) => {
                const isSelected = activePhrase.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      setActivePhraseId(item.id);
                      resetPhraseStates();
                    }}
                    className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-500 shadow-md ring-2 ring-indigo-500/30'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-indigo-600 dark:text-indigo-400">
                          #{item.id}
                        </span>
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {item.categoryLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {item.timing}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 font-bold">
                          {item.level}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-relaxed">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Pagination Load More */}
            {filteredPhrases.length > visibleCount && (
              <button
                onClick={() => {
                  sound.playClick();
                  setVisibleCount((prev) => prev + 25);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-xs font-bold text-indigo-600 dark:text-indigo-400 transition-all cursor-pointer shadow-sm text-center"
              >
                Yana 25 ta gapni ko&apos;rsatish ({filteredPhrases.length - visibleCount} ta qoldi)
              </button>
            )}

            {/* Helpful Band 9 Shadowing Guide Card (Fills column cleanly) */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-sky-500/5 to-emerald-500/10 border border-indigo-500/20 text-xs space-y-2">
              <div className="font-black text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>Band 8.5–9.0 Shadowing Qoidasi</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                1) Avval spiker ovozini <b>1.0x</b> tezlikda tinglang. 2) Mikrofonda aniq urg&apos;u bilan takrorlang. 3) Qizil belgilangan xato so&apos;zlar ustiga bosib alohida mashq qiling.
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
