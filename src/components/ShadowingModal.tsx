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
  X,
  ListFilter,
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

interface ShadowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPhraseId?: number;
}

export default function ShadowingModal({
  isOpen,
  onClose,
  initialPhraseId = 2,
}: ShadowingModalProps) {
  const { tx } = useLanguage();
  const { activePlan, quota, shadowingUsedCount, canUseShadowing, recordShadowingUsage, addXP } = useGamification();
  const [quotaError, setQuotaError] = useState<string | null>(null);

  // Active Category & Phrase
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activePhraseId, setActivePhraseId] = useState<number>(initialPhraseId);
  const [showPhraseDrawer, setShowPhraseDrawer] = useState<boolean>(false);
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
    if (!isOpen) {
      setUzbekTranslation('');
      setTranslationError('');
      return;
    }
    let cancelled = false;
    setTranslationLoading(true);
    setTranslationError('');
    translateToUzbek(activePhrase.text)
      .then((translation) => { if (!cancelled) setUzbekTranslation(translation); })
      .catch((error) => { if (!cancelled) setTranslationError(error.message || 'Tarjima qilib bo‘lmadi.'); })
      .finally(() => { if (!cancelled) setTranslationLoading(false); });
    return () => { cancelled = true; };
  }, [isOpen, activePhrase.text]);

  const currentIdxInFiltered = useMemo(() => {
    return filteredPhrases.findIndex((p) => p.id === activePhrase.id);
  }, [filteredPhrases, activePhrase]);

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

  // Sync initialPhraseId when modal opens; immediately stop all audio/recording when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetPhraseRecording();
      setIsPlaying(false);
      setSpeakingWord(null);
      return;
    }
    if (initialPhraseId) {
      setActivePhraseId(initialPhraseId);
      resetPhraseRecording();
      setIsPlaying(false);
    }
  }, [isOpen, initialPhraseId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Preload Studio Neural Audio (full phrase + ALL clickable words) for 0ms instant click playback
  useEffect(() => {
    if (!isOpen || !activePhrase?.text) return;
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
  }, [isOpen, activePhrase.id, activePhrase.text, selectedAccent, voiceGender]);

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
    const token = ++playbackTokenRef.current;
    setIsPlaying(true);
    speakTextWithGender(uzbekTranslation, voiceGender, speechSpeed, undefined,
      () => { if (playbackTokenRef.current === token) setIsPlaying(false); },
      () => { if (playbackTokenRef.current === token) setIsPlaying(false); }, 'uz-UZ');
  };

  // Speak single word on click (preserving capitalization like "I")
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

  const handleClose = () => {
    stopSpeech();
    setIsPlaying(false);
    onClose();
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 transition-colors">
        
        {/* Modal Header Bar */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm text-lg">
              🎙️
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>Shadowing &amp; Accent Studio 2026</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                {tx('IELTS Speaking Band 8.5–9.0 & SAT Nutq Trenajyori (1,060+ Gap)', 'Тренажёр речи IELTS Band 8.5–9.0 и SAT (1,060+ фраз)', 'IELTS Speaking Band 8.5–9.0 & SAT Speech Studio (1,060+ Phrases)')}
                {' • '}
                <span className="font-mono">{tx('Limit:', 'Лимит:', 'Quota:')} {shadowingUsedCount}/{Number.isFinite(quota.maxShadowing) ? quota.maxShadowing : '∞'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick();
                setShowPhraseDrawer(!showPhraseDrawer);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
              title={tx("1,060+ ta gaplar ro'yxatini ochish", 'Открыть список 1,060+ фраз', 'Open 1,060+ phrases')}
            >
              <ListFilter className="w-3.5 h-3.5 text-slate-500" />
              <span>{showPhraseDrawer ? tx('Mashqqa qaytish', 'К тренировке', 'Back to Studio') : tx("Gaplar Ro'yxati (1,060+)", 'Список фраз (1,060+)', 'Phrase List (1,060+)')}</span>
            </button>

            <button
              onClick={handleClose}
              className="w-9 h-9 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all cursor-pointer font-bold"
              title={tx('Yopish', 'Закрыть', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Pills (Horizontal Scrollable) */}
        <div className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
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
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat.id);
                  resetPhraseStates();
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-slate-600 text-white shadow-md shadow-slate-600/25 ring-2 ring-slate-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{catLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">

          {showPhraseDrawer ? (
            /* Phrase Drawer View (Full clean list without any clipping) */
            <div className="space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  {tx('Jami mavjud gaplar:', 'Доступно фраз:', 'Available phrases:')} <b className="text-slate-600 dark:text-slate-400 font-mono text-sm">{filteredPhrases.length}</b>
                </span>
                <span>{tx("O'rganmoqchi bo'lgan gapni tanlang:", 'Выберите фразу для практики:', 'Choose a phrase to practice:')}</span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx("Gap yoki mavzu bo'yicha qidirish...", 'Поиск по фразе или теме...', 'Search phrases or topics...')}
                  className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500 shadow-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
                {filteredPhrases.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      setActivePhraseId(item.id);
                      resetPhraseStates();
                      setShowPhraseDrawer(false);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                      activePhrase.id === item.id
                        ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-500 shadow-md ring-2 ring-slate-500/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="font-mono font-black text-slate-600 dark:text-slate-400">
                        #{item.id} • {item.categoryLabel}
                      </span>
                      <span className="font-bold text-amber-600 text-[10px]">
                        {item.level}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-3 leading-relaxed">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Active Trainer View (Exact Replica of User Screenshot Image 2) */
            <>
              {/* Top Progress & Meta Bar */}
              <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 font-extrabold text-[11px] border border-slate-200 dark:border-slate-800/40">
                    {activePhrase.categoryLabel}
                  </span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">
                    {tx('Gap', 'Фраза', 'Phrase')} {currentIdxInFiltered + 1} / {filteredPhrases.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold text-[11px] border border-emerald-500/25">
                    ⏱️ {activePhrase.timing}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-[11px] border border-amber-500/30">
                    ⭐ {activePhrase.level}
                  </span>
                </div>
              </div>

              {/* Native Speaker Voice Config Bar */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                {/* Gender Toggle */}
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
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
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
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      👨 {tx('Erkak Spiker (Baritone)', 'Мужской голос', 'Male Voice')}
                    </button>
                  </div>
                </div>

                {/* Accent Selection */}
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
                            ? 'bg-slate-600 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {acc === 'uz-UZ' ? '🇺🇿 UZ Tarjima' : getTtsAccentLabel(acc)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Accent display label */}
              <div className="text-center">
                <span className="inline-block px-3.5 py-1 rounded-full bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 font-mono font-bold text-xs border border-slate-200 dark:border-slate-800/50 shadow-sm">
                  {getAccentDisplayLabel()}
                </span>
              </div>

              {/* Target Phrase Box (Big Quotes & Interactive Word Clicking) */}
              <div className="p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-slate-850 border-2 border-slate-100 dark:border-slate-950/60 text-center relative">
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
                        className={`inline-block px-1 py-0.5 rounded-md cursor-pointer transition-all hover:bg-slate-100 dark:hover:bg-slate-900/40 hover:text-slate-600 dark:hover:text-slate-300 ${
                          isSpeakingThis ? 'bg-slate-500 text-white ring-2 ring-slate-400' : ''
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
                    <button type="button" onClick={handlePlayUzbekTranslation} disabled={!uzbekTranslation && !isPlaying} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                      {isPlaying ? 'Ovozli o‘qishni to‘xtatish' : 'Tarjimani o‘zbekcha tinglash'}
                    </button>
                </div>

                <span className="text-[11px] font-medium text-slate-400 mt-2 block">
                  👆 {selectedAccent === 'uz-UZ' ? 'O‘zbekcha tarjimani tinglash uchun pastdagi tugmani bosing.' : tx("Har bir so'z ustiga bosing — uning alohida toza talaffuzini eshitasiz", 'Нажмите на любое слово — услышите его чистое произношение', 'Click any word to hear its exact studio pronunciation')}
                </span>
              </div>

              {/* Play Button & Speed Pills */}
              <div className="space-y-4 pt-1">
                <div className="flex justify-center">
                  <button
                    onClick={handleTogglePlay}
                    className={`px-8 py-3.5 rounded-2xl font-black text-sm sm:text-base flex items-center gap-2.5 transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer ${
                      voiceGender === 'female'
                        ? 'bg-slate-900 text-white shadow-slate-900/20'
                        : 'bg-slate-900 text-white shadow-slate-900/20'
                    }`}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    <span>
                      {isPlaying
                        ? tx("To'xtatish", 'Остановить', 'Stop')
                        : selectedAccent === 'uz-UZ' ? '🇺🇿 Tarjimani o‘zbekcha tinglash' : `${tx('Tinglash', 'Слушать', 'Listen')} ( ${voiceGender === 'female' ? tx('👩 Haqiqiy Qiz Ovozi', '👩 Женский голос', '👩 Female Voice') : tx('👨 Erkak Spiker', '👨 Мужской голос', '👨 Male Voice')} )`}
                    </span>
                  </button>
                </div>

                {/* Speed Pills */}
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
                          ? 'bg-slate-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dashed Recording Box */}
              <div className="p-5 sm:p-6 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-850/50 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>🎙️</span>
                    <span>{tx("Endi o'zingiz ovoz yozib takrorlang (Shadowing):", 'Теперь запишите своё повторение (Shadowing):', 'Now record yourself repeating (Shadowing):')}</span>
                  </h4>

                  {isRecording && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white font-mono font-bold text-xs animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-white" />
                      <span>{formatTimer(recordingSeconds)}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tx(
                    'Mikrofon tugmasini bosing va gapni xuddi native speaker kabi intonatsiya, tezlik va pauzalar bilan talaffuz qiling:',
                    'Нажмите кнопку микрофона и произнесите фразу с той же интонацией, темпом и паузами, что и диктор:',
                    'Press the microphone button and shadow the sentence matching intonation, pace, and pauses:'
                  )}
                </p>

                {quotaError && (
                  <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs font-bold text-rose-700 dark:text-rose-300 text-center">
                    🔒 {quotaError}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
                  {!isRecording ? (
                    <button
                      onClick={handleStartShadowingRecording}
                      className="px-6 py-3 rounded-2xl bg-slate-600 hover:bg-slate-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-slate-600/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Mic className="w-4 h-4" />
                      <span>{tx('Ovozni Yozishni Boshlash', 'Начать запись голоса', 'Start Recording')}</span>
                    </button>
                  ) : (
                    <button
                      onClick={stopRecordingAndAnalyze}
                      className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-rose-600/30 animate-pulse transition-all cursor-pointer"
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

                {/* Live Transcript + Audio Wave Meter while Recording */}
                {isRecording && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                        🎙️ {tx('Mikrofon faol — gapiring', 'Микрофон активен — говорите', 'Microphone active — speak')}
                      </p>
                      <div className="flex items-end gap-0.5 h-4" aria-hidden="true">
                        {[0.35, 0.65, 1, 0.85, 0.55, 0.9, 0.45, 0.75].map((mult, idx) => (
                          <span
                            key={idx}
                            className="w-1 rounded-full bg-slate-500 transition-all duration-75"
                            style={{ height: `${Math.max(20, Math.min(100, micLevel * mult))}%` }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 italic min-h-[20px] text-center">
                      {userTranscript ? `"${userTranscript}"` : tx('Ovoz to‘lqini yozilmoqda...', 'Идёт запись речи...', 'Recording audio waveform...')}
                    </p>
                  </div>
                )}

                {micStatusNote && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-800 dark:text-amber-300 text-center">
                    ⚠️ {micStatusNote}
                  </div>
                )}

                {/* YU AI Pronunciation & Speech Recognizer Result Card */}
                {speechAnalysis && (
                  <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-3">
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
                      <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-bold text-center">
                        ⚠️ {tx(
                          'Mikrofonda tovush eshitilmadi (0%). Iltimos, mikrofonga yaqinroq va balandroq gapiring.',
                          'Звук в микрофоне не обнаружен (0%). Пожалуйста, говорите громче и ближе к микрофону.',
                          'No audible speech detected (0%). Please speak louder and closer to your microphone.'
                        )}
                      </div>
                    )}

                    {/* 3 Metric Cards + Word-by-word green ✓ / red ✗ pills */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-center">
                      <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20">
                        <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono block">
                          {speechAnalysis.similarityScore}%
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          {tx("Spikerga o'xshashlik", 'Схожесть с диктором', 'Speaker Match')}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-500/20">
                        <span className="text-xl sm:text-2xl font-black text-sky-600 dark:text-sky-400 font-mono block">
                          {speechAnalysis.intonationScore}%
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          {tx('Intonatsiya & Ritm', 'Интонация и Ритм', 'Intonation & Rhythm')}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-slate-500/20">
                        <span className="text-xl sm:text-2xl font-black text-slate-600 dark:text-slate-400 font-mono block">
                          {speechAnalysis.fluencyScore}%
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-400">
                          {tx('Nutq Ravonligi', 'Беглость речи', 'Speech Fluency')}
                        </span>
                      </div>
                    </div>

                    {/* Word-by-word pills */}
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center justify-between text-xs flex-wrap gap-1">
                        <span className="font-extrabold text-slate-800 dark:text-slate-200">
                          📝 {tx("SO'ZMA-SO'Z ANIQLIK", 'ТОЧНОСТЬ ПО СЛОВАМ', 'WORD-BY-WORD ACCURACY')} ({speechAnalysis.correctWords}/{speechAnalysis.totalWords} {tx("TA TO'G'RI", 'ВЕРНО', 'CORRECT')}):
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {tx("✓ To'g'ri | ✗ Xato / Past talaffuz", '✓ Верно | ✗ Ошибка / Пропуск', '✓ Correct | ✗ Missed / Weak')}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {speechAnalysis.words.map((w, idx) => (
                          <button
                            key={idx}
                            onClick={() => speakSingleWord(w.original)}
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
            </>
          )}

        </div>

        {/* Modal Footer Navigation */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={handlePrevPhrase}
            disabled={currentIdxInFiltered <= 0}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              currentIdxInFiltered > 0
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-sm'
                : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{tx('Oldingi gap', 'Предыдущая', 'Previous')}</span>
          </button>

          <span className="font-mono text-xs font-bold text-slate-500">
            {tx('Gap', 'Фраза', 'Phrase')} {currentIdxInFiltered + 1} / {filteredPhrases.length}
          </span>

          <button
            onClick={handleNextPhrase}
            disabled={currentIdxInFiltered >= filteredPhrases.length - 1}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              currentIdxInFiltered < filteredPhrases.length - 1
                ? 'bg-slate-600 hover:bg-slate-500 text-white shadow-md cursor-pointer'
                : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
            }`}
          >
            <span>{tx('Keyingi gap', 'Следующая', 'Next')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
