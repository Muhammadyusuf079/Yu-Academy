'use client';

import { getStoredUser } from '@/lib/auth-store';
import { savePracticeResult } from '@/lib/practice-history';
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
import { useLanguage } from '@/lib/i18n';
import { speakTextWithGender, stopSpeech, preloadSpeechAudio, preloadSpeechBatch } from '@/lib/speech';
import { useShadowingRecorder } from '@/lib/use-shadowing-recorder';
import { TTS_ACCENTS, getTtsAccentLabel } from '@/lib/tts-types';
import type { TtsAccent } from '@/lib/tts-types';
import { translateToUzbek } from '@/lib/translation';
import { useGamification, splitByQuotaAcrossCategories } from '@/lib/xp-store';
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
  const { tx } = useLanguage();
  const { activePlan, quota, shadowingUsedCount, canUseShadowing, recordShadowingUsage, addXP } = useGamification();
  const [quotaError, setQuotaError] = useState<string | null>(null);

  // Active Category & Phrase
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePhraseId, setActivePhraseId] = useState<number>(2); // Default to #2: Seldom do students realize...
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Voice & Playback Controls
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [selectedAccent, setSelectedAccent] = useState<TtsAccent>('en-US');
  const [uzbekTranslation, setUzbekTranslation] = useState('');
  const [translationLoading, setTranslationLoading] = useState(false);
  const [translationError, setTranslationError] = useState('');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const playbackTokenRef = useRef(0);

  // Pagination for Phrases list
  const [visibleCount, setVisibleCount] = useState<number>(20);

  // Balanced per-plan phrase pool across all 8 Shadowing categories (200 Free | 400 Plus | 700 Pro | 1,060 Full Premium)
  const planAllowedPhrases = useMemo(() => {
    return splitByQuotaAcrossCategories(SHADOWING_PHRASES_2026, (p) => p.category, quota.maxShadowing);
  }, [quota.maxShadowing]);

  // Filtered Phrases
  const filteredPhrases = useMemo(() => {
    let pool = planAllowedPhrases;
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
  }, [planAllowedPhrases, selectedCategory, searchQuery]);

  // Current active phrase
  const activePhrase = useMemo(() => {
    return (
      filteredPhrases.find((p) => p.id === activePhraseId) ||
      filteredPhrases[0] ||
      SHADOWING_PHRASES_2026[0]
    );
  }, [filteredPhrases, activePhraseId]);

  useEffect(() => {
    let cancelled = false;
    setUzbekTranslation('');
    setTranslationLoading(true);
    setTranslationError('');
    translateToUzbek(activePhrase.text)
      .then((translation) => { if (!cancelled) setUzbekTranslation(translation); })
      .catch((error) => { if (!cancelled) setTranslationError(error.message || 'Tarjima qilib bo‘lmadi.'); })
      .finally(() => { if (!cancelled) setTranslationLoading(false); });
    return () => { cancelled = true; };
  }, [activePhrase.text]);

  const currentIdxInFiltered = useMemo(() => {
    return filteredPhrases.findIndex((p) => p.id === activePhrase.id);
  }, [filteredPhrases, activePhrase]);

  // Shared Safari/Chrome Microphone & Pronunciation Recorder Hook
  const {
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
  } = useShadowingRecorder({
    targetText: selectedAccent === 'uz-UZ' && uzbekTranslation ? uzbekTranslation : activePhrase.text,
    accent: selectedAccent,
    onAttemptCompleted: (score) => {
      savePracticeResult('shadowing', {
        id: crypto.randomUUID(), phraseText: activePhrase.text, score,
        category: activePhrase.categoryLabel, level: activePhrase.level,
        date: new Date().toLocaleDateString('uz-UZ'),
      });
      if (getStoredUser()?.verified) {
        void fetch('/api/analytics', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'shadowing_done' }),
        }).catch(() => {});
      }
    },
    onHighAccuracyWin: () => {
      sound.playSuccess();
      addXP(15, "Shadowing talaffuz mashqi muvaffaqiyatli bajarildi!");
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
      } catch {}
    },
  });

  // Preload Studio Neural Audio for full phrase + ALL clickable words in one fast batch (0ms word click latency)
  useEffect(() => {
    if (!activePhrase?.text) return;
    if (selectedAccent !== 'uz-UZ') preloadSpeechAudio(activePhrase.text, voiceGender, selectedAccent);
    const wordsToPreload = Array.from(
      new Set(
        activePhrase.text
          .split(/\s+/)
          .map((w) => w.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, ''))
          .filter(Boolean)
      )
    );
    if (selectedAccent !== 'uz-UZ') preloadSpeechBatch([activePhrase.text, ...wordsToPreload], voiceGender, selectedAccent);
  }, [activePhrase.id, activePhrase.text, selectedAccent, voiceGender]);

  // Cleanup native speech on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Voice Accent Label
  const getAccentDisplayLabel = () => {
    const isMale = voiceGender === 'male';
    if (isMale) {
      if (selectedAccent === 'en-US') return '🇺🇸 American Natural (Guy - Human Neural Male)';
      if (selectedAccent === 'uz-UZ') return '🇺🇿 O‘zbekcha tarjima (Sardor ovozi)';
      if (selectedAccent === 'en-AU') return '🇦🇺 Australian Accent (William - Human Neural Male)';
      return '🇬🇧 British Oxford (Ryan - Human BBC RP Male)';
    } else {
      if (selectedAccent === 'en-US') return '🇺🇸 American Expressive (Jenny - Human Neural Female)';
      if (selectedAccent === 'uz-UZ') return '🇺🇿 O‘zbekcha tarjima (Madina ovozi)';
      if (selectedAccent === 'en-AU') return '🇦🇺 Australian Native (Natasha - Human Neural Female)';
      return '🇬🇧 British Oxford (Sonia - Human Oxford RP Female)';
    }
  };

  const ensureShadowingQuota = (): boolean => {
    if (canUseShadowing(activePhrase.id)) {
      recordShadowingUsage(activePhrase.id);
      setQuotaError(null);
      return true;
    }
    sound.playError();
    const limitVal = quota.maxShadowing;
    setQuotaError(
      tx(
        `Sizning "${activePlan.toUpperCase()}" tarifingiz limiti tugadi (${limitVal} ta shadowing). Plus (400), Pro (700) yoki Premium (Cheksiz) tarifini faollashtiring!`,
        `Лимит тарифа "${activePlan.toUpperCase()}" исчерпан (${limitVal} фраз Shadowing). Перейдите на Plus (400), Pro (700) или Premium (Безлимит)!`,
        `Your "${activePlan.toUpperCase()}" plan limit reached (${limitVal} shadowing phrases). Upgrade to Plus (400), Pro (700), or Premium (Unlimited)!`
      )
    );
    return false;
  };

  // Play Native Phrase with selected gender and speed
  const handleTogglePlay = async () => {
    sound.playClick();
    if (isPlaying) {
      playbackTokenRef.current++;
      stopSpeech();
      setIsPlaying(false);
    } else {
      if (!ensureShadowingQuota()) return;
      const playbackToken = ++playbackTokenRef.current;
      setIsPlaying(true);
      let textToRead = activePhrase.text;
      if (selectedAccent === 'uz-UZ') {
        try {
          textToRead = uzbekTranslation || await translateToUzbek(activePhrase.text);
          setUzbekTranslation(textToRead);
        } catch (error) {
          setTranslationError(error instanceof Error ? error.message : 'Tarjima qilib bo‘lmadi.');
          setIsPlaying(false);
          return;
        }
      }
      if (playbackToken !== playbackTokenRef.current) return;
      speakTextWithGender(
        textToRead,
        voiceGender,
        speechSpeed,
        undefined,
        () => setIsPlaying(false),
        () => setIsPlaying(false),
        selectedAccent
      );
    }
  };

  const handleStartShadowingRecording = () => {
    if (selectedAccent === 'uz-UZ' && !uzbekTranslation) {
      setTranslationError('Avval o‘zbekcha tarjima tayyor bo‘lishini kuting.');
      return;
    }
    if (!ensureShadowingQuota()) return;
    startRecording();
  };

  const handlePlayUzbekTranslation = () => {
    if (isPlaying) {
      playbackTokenRef.current++;
      stopSpeech();
      setIsPlaying(false);
      return;
    }
    if (!uzbekTranslation) return;
    sound.playClick();
    const playbackToken = ++playbackTokenRef.current;
    setIsPlaying(true);
    speakTextWithGender(
      uzbekTranslation,
      voiceGender,
      speechSpeed,
      undefined,
      () => { if (playbackTokenRef.current === playbackToken) setIsPlaying(false); },
      () => { if (playbackTokenRef.current === playbackToken) setIsPlaying(false); },
      'uz-UZ'
    );
  };

  // Speak single word on click (preserving original casing like "I" for natural Studio Neural voice)
  const speakSingleWord = (word: string) => {
    const cleaned = (word || '').replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
    if (!cleaned) return;
    sound.playClick();
    setIsPlaying(false);
    setSpeakingWord(cleaned);
    const readWord = async () => {
      let textToRead = cleaned;
      if (selectedAccent === 'uz-UZ') {
        try { textToRead = await translateToUzbek(cleaned); }
        catch { setSpeakingWord(null); return; }
      }
      speakTextWithGender(
      textToRead,
      voiceGender,
      0.92,
      undefined,
      () => setSpeakingWord(null),
      () => setSpeakingWord(null),
      selectedAccent
    );
    };
    void readWord();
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
    setIsPlaying(false);
    setQuotaError(null);
    resetPhraseRecording();
  };

  // Format seconds mm:ss
  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <section id="shadowing-studio" className="yu-learning-section">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-bold border border-teal-500/25 mb-4 shadow-sm">
            <Headphones className="w-4 h-4 text-teal-500" />
            <span>{tx('2026 Cambridge & College Board Nutq Standarti', 'Стандарт речи Cambridge & College Board 2026', '2026 Cambridge & College Board Speech Standard')}</span>
          </div>

          <h2 className="yu-learning-heading">
            Shadowing &amp; Accent Studio
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
            {tx(
              "IELTS Speaking Band 8.5–9.0 va SAT Nutq Trenajyori: 1,060+ rasmiy akademik gaplar, haqiqiy erkak va ayol native speaker ovozlari hamda real vaqtli so'zma-so'z tahlil.",
              'Тренажёр речи IELTS Speaking Band 8.5–9.0 и SAT: 1,060+ академических фраз, голоса носителей языка и пословный разбор в реальном времени.',
              'IELTS Speaking Band 8.5–9.0 & SAT Speech Studio: 1,060+ official academic phrases, authentic female and male neural voices, and real-time word-by-word analysis.'
            )}
          </p>
        </div>

        {/* Category Pills Navigation (Horizontal Scrollable) */}
        <div className="flex flex-wrap items-center gap-2 py-1">
          {SHADOWING_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const catLabel =
              cat.id === 'all'
                ? tx('Barchasi (1,060+)', 'Все (1,060+)', 'All (1,060+)')
                : cat.id === 'ielts_tech'
                ? tx('Texnologiya & AI', 'Технологии и ИИ', 'Technology & AI')
                : cat.id === 'ielts_edu'
                ? tx("Ta'lim & Grantlar", 'Образование и Гранты', 'Education & Grants')
                : cat.id === 'ielts_env'
                ? tx('Ekologiya & Iqlim', 'Экология и Климат', 'Ecology & Climate')
                : cat.id === 'ielts_soc'
                ? tx('Jamiyat & Nutq', 'Общество и Речь', 'Society & Speech')
                : cat.id === 'ielts_econ'
                ? tx('Iqtisodiyot & Biznes', 'Экономика и Бизнес', 'Economics & Business')
                : cat.id === 'sat_vocab'
                ? 'SAT Critical Reading'
                : cat.id === 'ielts_speaking'
                ? 'IELTS Speaking Band 9.0'
                : tx('Fan & Biotibbiyot', 'Наука и Биомедицина', 'Science & Biomedicine');
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat.id);
                  resetPhraseStates();
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{catLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Interface (Trainer Studio + Phrase Browser) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* LEFT 7 COLS: The Interactive Shadowing Trainer (Exact Replica of User Screenshot) */}
          <div className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-sm space-y-6 transition-all">

            {/* Top Bar: Category Tag + Progress + Time + Level */}
            <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 font-extrabold text-[11px] border border-teal-200 dark:border-teal-800/40">
                  {activePhrase.categoryLabel}
                </span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  {tx('Gap', 'Фраза', 'Phrase')} {currentIdxInFiltered + 1} / {filteredPhrases.length}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[11px] font-bold border border-slate-200 dark:border-slate-700">
                  {tx('Limit:', 'Лимит:', 'Quota:')} {shadowingUsedCount}/{Number.isFinite(quota.maxShadowing) ? quota.maxShadowing : '∞'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {onOpenModal && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onOpenModal();
                    }}
                    className="px-3 py-1 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-600/20 transition-all cursor-pointer"
                    title={tx("Alohida to'liq ekranda ochish", 'Открыть в отдельном окне', 'Open in full window')}
                  >
                    <span>🎙️ {tx('Alohida Oyna', 'Отдельное окно', 'Pop-out Studio')}</span>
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
              {/* Spiker Jinsi Toggle */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">{tx('Spiker:', 'Диктор:', 'Speaker:')}</span>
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
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    👩 {tx('Haqiqiy Qiz Ovozi', 'Женский голос', 'Female Voice')}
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
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    👨 {tx('Erkak Spiker (Baritone)', 'Мужской голос', 'Male Voice')}
                  </button>
                </div>
              </div>

              {/* Accent Picker */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">{tx('Aksent:', 'Акцент:', 'Accent:')}</span>
                <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  {TTS_ACCENTS.map((acc) => (
                    <button
                      key={acc}
                      onClick={() => {
                        sound.playClick();
                        stopSpeech();
                        setIsPlaying(false);
                        playbackTokenRef.current++;
                        setSelectedAccent(acc);
                      }}
                      className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer text-xs ${
                        selectedAccent === acc
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {acc === 'uz-UZ' ? '🇺🇿 UZ Tarjima' : getTtsAccentLabel(acc)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Neural Voice Accent Badge (Exact from User Screenshot Image 2) */}
            <div className="text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-mono font-bold text-xs border border-teal-200 dark:border-teal-800/50 shadow-sm">
                {getAccentDisplayLabel()}
              </span>
            </div>

            {/* BIG QUOTE BOX: The Target Phrase with Interactive Word Clicking */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 dark:bg-slate-850 border-2 border-slate-200 dark:border-slate-800 text-center relative group">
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
                      className={`inline-block px-1 py-0.5 rounded-md cursor-pointer transition-all hover:bg-teal-100 dark:hover:bg-teal-900/40 hover:text-teal-600 dark:hover:text-teal-300 ${
                        isSpeakingThis ? 'bg-teal-700 text-white ring-2 ring-teal-500' : ''
                      }`}
                    >
                      {word}{' '}
                    </span>
                  );
                })}
                &rdquo;
              </p>

              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-left dark:border-emerald-900 dark:bg-emerald-950/30" aria-live="polite">
                <div className="mb-1 text-xs font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">🇺🇿 O‘zbekcha tarjima</div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{translationLoading ? 'Tarjima tayyorlanmoqda…' : uzbekTranslation || translationError || 'Tarjima hozircha mavjud emas.'}</p>
                <button type="button" onClick={handlePlayUzbekTranslation} disabled={!uzbekTranslation && !isPlaying} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400">
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  {isPlaying ? 'Ovozli o‘qishni to‘xtatish' : 'Tarjimani o‘zbekcha tinglash'}
                </button>
              </div>

              <span className="text-[11px] font-medium text-slate-400 mt-2 block">
                👆 {selectedAccent === 'uz-UZ' ? 'O‘zbekcha tarjimani tinglash uchun pastdagi tugmani bosing.' : tx("Har bir so'z ustiga bosing — uning alohida toza talaffuzini eshitasiz", 'Нажмите на любое слово — услышите его чистое произношение', 'Click any word to hear its isolated studio pronunciation')}
              </span>
            </div>

            {/* LISTEN BUTTON & SPEED PILLS */}
            <div className="space-y-4 pt-1">
              <div className="flex justify-center">
                <button
                  onClick={handleTogglePlay}
                  className="px-8 py-3.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm sm:text-base flex items-center gap-2.5 transition-colors shadow-sm active:scale-[0.98] cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  <span>
                    {isPlaying
                      ? tx("To'xtatish", 'Остановить', 'Stop')
                      : selectedAccent === 'uz-UZ' ? '🇺🇿 Tarjimani o‘zbekcha tinglash' : `${tx('Tinglash', 'Слушать', 'Listen')} ( ${voiceGender === 'female' ? tx('👩 Haqiqiy Qiz Ovozi', '👩 Женский голос', '👩 Female Voice') : tx('👨 Erkak Spiker', '👨 Мужской голос', '👨 Male Voice')} )`}
                  </span>
                </button>
              </div>

              {/* Nutq Tezligi Pills */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap text-xs pt-1">
                <span className="text-slate-500 dark:text-slate-400 font-extrabold flex items-center gap-1 mr-1">
                  ⚡ <span>{tx('Nutq tezligi:', 'Скорость речи:', 'Speech rate:')}</span>
                </span>
                {[
                  { speed: 0.5, label: tx('0.5x (Juda sekin)', '0.5x (Очень медл.)', '0.5x (Very Slow)') },
                  { speed: 0.75, label: tx('0.75x (Sekin)', '0.75x (Медленно)', '0.75x (Slow)') },
                  { speed: 1.0, label: tx('1.0x (Tabiiy)', '1.0x (Обычная)', '1.0x (Natural)') },
                  { speed: 1.25, label: tx('1.25x (Tez)', '1.25x (Быстро)', '1.25x (Fast)') },
                  { speed: 1.5, label: tx('1.5x (Maksimal)', '1.5x (Максимум)', '1.5x (Max)') },
                ].map((s) => (
                  <button
                    key={s.speed}
                    onClick={() => {
                      sound.playClick();
                      setSpeechSpeed(s.speed);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      Math.abs(speechSpeed - s.speed) < 0.05
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* DASHED DIVIDER SECTION: Real Microphone Voice Recording */}
            <div className="p-6 rounded-3xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850/50 space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>🎙️</span>
                  <span>{tx("Endi o'zingiz ovoz yozib takrorlang (Shadowing):", 'Теперь запишите своё повторение (Shadowing):', 'Now record yourself repeating (Shadowing):')}</span>
                </h4>

                {isRecording && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500 text-white font-mono font-bold text-xs animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    <span>{formatTimer(recordingSeconds)}</span>
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {tx(
                  'Mikrofon tugmasini bosing va gapni xuddi native speaker kabi intonatsiya, tezlik va pauzalar bilan talaffuz qiling:',
                  'Нажмите кнопку микрофона и произнесите фразу с той же интонацией, темпом и паузами, что и диктор:',
                  'Press the microphone button and shadow the sentence matching the speaker’s intonation, pace, and pauses:'
                )}
              </p>

              {quotaError && (
                <div className="p-3 rounded-2xl bg-teal-500/15 border border-teal-500/35 text-xs font-bold text-teal-700 dark:text-teal-300 text-center">
                  🔒 {quotaError}
                </div>
              )}

              {/* Action Buttons: Record + Listen My Voice */}
              <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
                {!isRecording ? (
                  <button
                    onClick={handleStartShadowingRecording}
                    className="px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors active:scale-[0.98] cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>{tx('Ovozni Yozishni Boshlash', 'Начать запись голоса', 'Start Recording')}</span>
                  </button>
                ) : (
                  <button
                    onClick={stopRecordingAndAnalyze}
                    className="px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                  >
                    <MicOff className="w-4 h-4" />
                    <span>⏹️ {tx("Yozishni To'xtatish & Tahlil", 'Остановить и Проанализировать', 'Stop & Analyze')}</span>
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
                  <span>{isPlayingUserAudio ? tx("To'xtatish", 'Остановить', 'Stop') : `▶️ ${tx("O'z Ovozimni Eshitish", 'Прослушать свою запись', 'Play My Recording')}`}</span>
                </button>
              </div>

              {isRecording && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-teal-400/50 text-xs space-y-2.5 animate-in fade-in">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-teal-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-ping shrink-0" />
                      <span>🎙️ {tx("Mikrofon faol — gapni aniq o'qing", 'Микрофон активен — читайте чётко', 'Microphone active — speak clearly')}</span>
                    </div>
                    <div className="flex items-end gap-0.5 h-4" aria-hidden="true">
                      {[0.35, 0.65, 1, 0.85, 0.55, 0.9, 0.45, 0.75].map((mult, idx) => (
                        <span
                          key={idx}
                          className="w-1 rounded-full bg-teal-500 transition-all duration-75"
                          style={{ height: `${Math.max(20, Math.min(100, micLevel * mult))}%` }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 font-medium italic">
                    {userTranscript ? `"${userTranscript}"` : tx('Ovoz to‘lqini yozilmoqda — gapirishni boshlang...', 'Идёт запись речи — начинайте говорить...', 'Recording audio waveform — begin speaking...')}
                  </p>
                </div>
              )}

              {micStatusNote && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-800 dark:text-amber-300 text-center">
                  ⚠️ {micStatusNote}
                </div>
              )}

              {/* YU AI PRONUNCIATION & SPEECH RECOGNIZER CARD */}
              {speechAnalysis && (
                <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-3">

                  {/* Result Header & IELTS Band Badge */}
                  <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h5 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-500" />
                        <span>YU AI Pronunciation &amp; Speech Recognizer</span>
                      </h5>
                      <span className="text-[11px] text-slate-500 block">
                        {tx("Haqiqiy mikrofon va so'zlar aniqligi tahlili", 'Анализ микрофона и точности по словам', 'Real microphone & word accuracy analysis')}
                      </span>
                    </div>

                    <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs border border-emerald-500/30">
                      {speechAnalysis.bandBadge}
                    </span>
                  </div>

                  {speechAnalysis.sttUnavailable && !speechAnalysis.silenceDetected && (
                    <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-900 dark:text-sky-200 font-medium">
                      🎧 {tx(
                        "Ovozingiz haqiqiy mikrofon to'lqini (PCM Akustik Tahlil) bo'yicha so'zma-so'z tekshirildi. Aniqroq matn transkriptsiyasi uchun Chrome yoki Safari → Settings → Siri & Dictation yoqilgan bo'lishi tavsiya etiladi.",
                        'Ваш голос проверен по реальной звуковой волне (PCM Акустический анализ). Для точной текстовой транскрипции используйте Chrome или включите Siri & Диктовку в Safari.',
                        'Your audio was verified word-by-word via live PCM acoustic waveform analysis. For live speech-to-text transcripts, use Chrome or enable Siri & Dictation in Safari.'
                      )}
                    </div>
                  )}

                  {speechAnalysis.silenceDetected && (
                    <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-700 dark:text-teal-300 font-bold text-center">
                      ⚠️ {tx(
                        "Mikrofonda tovush eshitilmadi (0%). Iltimos, mikrofonga yaqinroq va balandroq gapiring.",
                        'Звук в микрофоне не обнаружен (0%). Пожалуйста, говорите громче и ближе к микрофону.',
                        'No audible speech detected (0%). Please speak louder and closer to your microphone.'
                      )}
                    </div>
                  )}

                  {/* 3 Metrics + Word-by-Word Green ✓ / Red ✗ Analysis */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-center">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono block">
                        {speechAnalysis.similarityScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        {tx("Spikerga o'xshashlik", 'Схожесть с диктором', 'Speaker Match')}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono block">
                        {speechAnalysis.intonationScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        {tx('Intonatsiya & Ritm', 'Интонация и Ритм', 'Intonation & Rhythm')}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/30 border border-teal-500/20">
                      <span className="text-xl sm:text-2xl font-black text-teal-600 dark:text-teal-400 font-mono block">
                        {speechAnalysis.fluencyScore}%
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        {tx('Nutq Ravonligi', 'Беглость речи', 'Speech Fluency')}
                      </span>
                    </div>
                  </div>

                  {/* So'zma-so'z aniqlik */}
                  <div className="pt-2 space-y-2">
                    <div className="flex items-center justify-between text-xs flex-wrap gap-1">
                      <span className="font-extrabold text-slate-800 dark:text-slate-200">
                        📝 {tx("SO'ZMA-SO'Z ANIQLIK", 'ТОЧНОСТЬ ПО СЛОВАМ', 'WORD-BY-WORD ACCURACY')} ({speechAnalysis.correctWords}/{speechAnalysis.totalWords} {tx("TA TO'G'RI", 'ВЕРНО', 'CORRECT')}):
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {tx("✓ To'g'ri | ✗ Xato / Past talaffuz", '✓ Верно | ✗ Ошибка / Пропуск', '✓ Correct | ✗ Missed / Weak')}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      👆 {tx("Istalgan so'z ustiga bosing — uning to'g'ri talaffuzini xohlaganingizcha qayta-qayta eshitishingiz mumkin:", 'Нажмите на любое слово, чтобы прослушать правильное произношение:', 'Click any word pill to hear its exact studio pronunciation again:')}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {speechAnalysis.words.map((w, idx) => (
                        <button
                          key={idx}
                          onClick={() => speakSingleWord(w.original)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm ${
                            w.isCorrect
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-100'
                          }`}
                        >
                          {w.isCorrect ? (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400 shrink-0">✗</span>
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
                        🎙️ {tx('Siz aytgan gap (Mikrofon tahlili):', 'Что вы сказали (Распознано):', 'Recognized Speech:')}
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
                <span>{tx('Oldingi gap', 'Предыдущая', 'Previous')}</span>
              </button>

              <span className="font-mono text-xs font-bold text-slate-400">
                {tx('Gap', 'Фраза', 'Phrase')} {currentIdxInFiltered + 1} / {filteredPhrases.length}
              </span>

              <button
                onClick={handleNextPhrase}
                disabled={currentIdxInFiltered >= filteredPhrases.length - 1}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  currentIdxInFiltered < filteredPhrases.length - 1
                    ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-md cursor-pointer'
                    : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                }`}
              >
                <span>{tx('Keyingi gap', 'Следующая', 'Next')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* RIGHT 5 COLS: Sticky Phrase Browser List */}
          <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-20 lg:self-start flex flex-col space-y-3.5">

            {/* Search Input & Total Count Header */}
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="font-bold">
                {tx('Jami topildi:', 'Всего найдено:', 'Found:')} <b className="text-teal-600 dark:text-teal-400 font-mono text-sm">{filteredPhrases.length}</b> {tx('ta gap', 'фраз', 'phrases')}
              </span>
              <span className="text-[11px]">{tx('Istalgan gapni bosing', 'Нажмите любую фразу', 'Click any phrase')}</span>
            </div>

            {/* Quick Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tx("Gap yoki mavzu bo'yicha qidirish...", 'Поиск по фразе или теме...', 'Search phrases or topics...')}
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm"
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
                        ? 'bg-slate-100 dark:bg-slate-800 border-slate-400 dark:border-slate-600 shadow-sm ring-1 ring-slate-400/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-teal-600 dark:text-teal-400">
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
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-xs font-bold text-teal-600 dark:text-teal-400 transition-all cursor-pointer shadow-sm text-center"
              >
                {tx("Yana 25 ta gapni ko'rsatish", 'Показать ещё 25 фраз', 'Load 25 more phrases')} ({filteredPhrases.length - visibleCount} {tx('ta qoldi', 'осталось', 'left')})
              </button>
            )}

            {/* Helpful Band 9 Shadowing Guide Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
              <div className="font-black text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>{tx('Band 8.5–9.0 Shadowing Qoidasi', 'Правило Shadowing Band 8.5–9.0', 'Band 8.5–9.0 Shadowing Method')}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {tx(
                  "1) Avval spiker ovozini 1.0x tezlikda tinglang. 2) Mikrofonda aniq urg'u bilan takrorlang. 3) Qizil belgilangan xato so'zlar ustiga bosib alohida mashq qiling.",
                  '1) Прослушайте диктора на скорости 1.0x. 2) Повторите в микрофон с чётким ударением. 3) Нажмите на слова с красным маркером, чтобы отработать их отдельно.',
                  '1) Listen at 1.0x speed. 2) Record yourself matching stress and rhythm. 3) Click any red-marked word to rehearse it individually.'
                )}
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
