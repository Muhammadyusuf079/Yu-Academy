'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, Sparkles, Volume2, BookA, GraduationCap, Globe, Lightbulb, Filter, Layers, CreditCard, RotateCw, Lock } from 'lucide-react';
import { getAll50000DictionaryWords, DICTIONARY_TOPICS, CefrLevel } from '@/data/dictionary-expanded-generator';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { useGamification } from '@/lib/xp-store';
import { speakTextWithGender, stopSpeech, preloadSpeechBatch } from '@/lib/speech';
import { ENGLISH_TTS_ACCENTS, getTtsAccentLabel } from '@/lib/tts-types';
import type { TtsAccent } from '@/lib/tts-types';
import { DictionaryEntry } from '@/types';

interface DictionaryModalProps {
  isOpen: boolean;
  onClose?: () => void;
  inline?: boolean;
}

export default function DictionaryModal({ isOpen, onClose, inline = false }: DictionaryModalProps) {
  const { tx } = useLanguage();
  const { activePlan, quota } = useGamification();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'cefr' | 'ielts' | 'sat' | 'math' | 'toefl'>('all');
  const [filterLevel, setFilterLevel] = useState<'all' | CefrLevel>('all');
  const [filterBand, setFilterBand] = useState<string>('all');
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [voiceAccent, setVoiceAccent] = useState<TtsAccent>('en-US');
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [viewMode, setViewMode] = useState<'list' | 'flashcard'>('list');
  const [listPage, setListPage] = useState<number>(1);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const WORDS_PER_PAGE = 40;

  useEffect(() => {
    if (!isOpen) {
      stopSpeech();
    }
    return () => {
      stopSpeech();
    };
  }, [isOpen]);

  const allDatabaseWords = useMemo(() => getAll50000DictionaryWords(), []);

  // Split plan quota equally across all 5 certificate categories so users get balanced access from EVERY category
  // without ever exceeding the tier cap (Free: 1,000×5=5,000 | Plus: 4,000×5=20,000 | Pro: 8,000×5=40,000 | Premium: All 50,500+)
  const planAccessiblePool = useMemo(() => {
    if (quota.fullAccess || !Number.isFinite(quota.maxWords)) {
      return allDatabaseWords;
    }
    const perCatLimit = Math.floor(quota.maxWords / 5);
    const taken: Record<string, number> = { cefr: 0, ielts: 0, sat: 0, math: 0, toefl: 0 };
    const balanced: DictionaryEntry[] = [];
    for (let i = 0; i < allDatabaseWords.length; i++) {
      const item = allDatabaseWords[i];
      const cat = (item.category || '').toLowerCase();
      if (cat in taken && taken[cat] < perCatLimit) {
        taken[cat]++;
        balanced.push(item);
      }
    }
    return balanced;
  }, [allDatabaseWords, quota.fullAccess, quota.maxWords]);

  const categoryCounts = useMemo(() => {
    const counts = { all: planAccessiblePool.length, cefr: 0, ielts: 0, sat: 0, math: 0, toefl: 0 };
    for (let i = 0; i < planAccessiblePool.length; i++) {
      const c = (planAccessiblePool[i].category || '').toLowerCase();
      if (c === 'cefr') counts.cefr++;
      else if (c === 'ielts') counts.ielts++;
      else if (c === 'sat') counts.sat++;
      else if (c === 'math') counts.math++;
      else if (c === 'toefl') counts.toefl++;
    }
    return counts;
  }, [planAccessiblePool]);

  const maxAllowedWords = planAccessiblePool.length;
  const perCategoryCapLabel = quota.fullAccess || !Number.isFinite(quota.maxWords) ? null : Math.floor(quota.maxWords / 5);

  // Filter & search strictly inside the balanced per-category tier pool so total words NEVER exceed plan limit
  const filteredWords = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = planAccessiblePool.filter((item: DictionaryEntry) => {
      if (q) {
        const matchText =
          item.word?.toLowerCase().includes(q) ||
          item.uz?.toLowerCase().includes(q) ||
          item.shortDef?.toLowerCase().includes(q) ||
          item.example?.toLowerCase().includes(q) ||
          (Array.isArray(item.synonyms) && item.synonyms.some((s) => s.toLowerCase().includes(q)));
        if (!matchText) return false;
      }

      if (filterCategory !== 'all') {
        const cat = (item.category || '').toLowerCase();
        if (cat !== filterCategory) return false;
      }

      if (filterLevel !== 'all' && item.level !== filterLevel) {
        return false;
      }

      if (filterBand !== 'all') {
        if (filterBand === '9.0' && item.ieltsBand !== '9.0') return false;
        if (filterBand === '8.0+' && item.ieltsBand !== '8.0' && item.ieltsBand !== '8.5' && item.ieltsBand !== '9.0') return false;
        if (filterBand === '7.0+' && item.ieltsBand !== '7.0' && item.ieltsBand !== '7.5' && item.ieltsBand !== '8.0' && item.ieltsBand !== '8.5' && item.ieltsBand !== '9.0') return false;
      }

      if (filterTopic !== 'all' && item.topic !== filterTopic) {
        return false;
      }

      return true;
    });

    if (q) {
      filtered.sort((a, b) => {
        const wa = (a.word || '').toLowerCase();
        const wb = (b.word || '').toLowerCase();
        const rankA = wa === q ? 0 : wa.startsWith(q) ? 1 : wa.includes(q) ? 2 : 3;
        const rankB = wb === q ? 0 : wb.startsWith(q) ? 1 : wb.includes(q) ? 2 : 3;
        return rankA - rankB;
      });
    }

    return filtered;
  }, [planAccessiblePool, searchQuery, filterCategory, filterLevel, filterBand, filterTopic]);

  // If narrowed filters return 0 during a search, check inside planAccessiblePool first, then full 50k DB
  const globalSearchFallbackCount = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q || filteredWords.length > 0) return 0;
    let count = 0;
    for (let i = 0; i < planAccessiblePool.length; i++) {
      const item = planAccessiblePool[i];
      if (
        item.word?.toLowerCase().includes(q) ||
        item.uz?.toLowerCase().includes(q) ||
        item.shortDef?.toLowerCase().includes(q)
      ) {
        count++;
      }
    }
    return count;
  }, [planAccessiblePool, searchQuery, filteredWords.length]);

  // Reset pagination when filters change
  useEffect(() => {
    setListPage(1);
    setCardIndex(0);
  }, [searchQuery, filterCategory, filterLevel, filterBand, filterTopic, activePlan]);

  const totalListPages = Math.max(1, Math.ceil(filteredWords.length / WORDS_PER_PAGE));
  const paginatedWords = useMemo(() => {
    const start = (listPage - 1) * WORDS_PER_PAGE;
    return filteredWords.slice(start, start + WORDS_PER_PAGE);
  }, [filteredWords, listPage]);

  // Debounced background batch preload so typing in Search stays 60fps while Listen clicks play at 0ms!
  useEffect(() => {
    if (!isOpen || filteredWords.length === 0) return;
    const timer = setTimeout(() => {
      const targetList =
        viewMode === 'flashcard'
          ? filteredWords.slice(Math.max(0, cardIndex - 1), cardIndex + 6)
          : paginatedWords.slice(0, 14);
      const wordsToWarm = targetList.map((w) => w.word).filter(Boolean);
      if (wordsToWarm.length > 0) {
        preloadSpeechBatch(wordsToWarm, voiceGender, voiceAccent);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [isOpen, viewMode, paginatedWords, cardIndex, filteredWords, voiceGender, voiceAccent]);

  const speakWord = (word: string) => {
    sound.playClick();
    speakTextWithGender(word, voiceGender, 0.92, undefined, undefined, undefined, voiceAccent);
  };

  const resetAllFilters = () => {
    sound.playClick();
    setSearchQuery('');
    setFilterCategory('all');
    setFilterLevel('all');
    setFilterBand('all');
    setFilterTopic('all');
  };

  const getLevelBadge = (level?: string, ieltsBand?: string) => {
    if (level === 'C2') {
      return (
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1 shadow-sm">
          <span>🏆 C2 Proficiency</span>
          {ieltsBand && <span>• Band {ieltsBand}</span>}
        </span>
      );
    }
    if (level === 'C1') {
      return (
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
          <span>⭐ C1 Advanced</span>
          {ieltsBand && <span>• Band {ieltsBand}</span>}
        </span>
      );
    }
    if (level === 'B2') {
      return (
        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
          <span>📘 B2 Vantage</span>
          {ieltsBand && <span>• Band {ieltsBand}</span>}
        </span>
      );
    }
    if (level === 'B1') {
      return (
        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
          📗 B1 Intermediate
        </span>
      );
    }
    if (level === 'A2') {
      return (
        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/30">
          📙 A2 Pre-Intermediate
        </span>
      );
    }
    return (
      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600/40">
        🎯 A1 Elementary
      </span>
    );
  };

  if (!isOpen) return null;

  const currentFlashcard = filteredWords[cardIndex] || filteredWords[0];

  return (
    <div
      className={
        inline
          ? 'w-full'
          : 'fixed inset-0 z-[9999] flex items-center justify-center p-2.5 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200'
      }
    >
      <div
        className={`relative w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 transition-colors ${
          inline ? 'min-h-[78vh] max-h-[84vh]' : 'max-w-4xl h-[90vh]'
        }`}
      >
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30 shadow-inner">
                <BookA className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                  <span>{tx("50,000+ Rasmiy Lug'at", "50,000+ Официальный словарь", "50,000+ Official Dictionary")}</span>
                  <span className="text-[10px] font-extrabold uppercase bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-500/30 whitespace-nowrap shrink-0 inline-flex items-center tracking-tight select-none">
                    CEFR • IELTS • SAT • TOEFL
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {perCategoryCapLabel
                    ? tx(
                        `50,500+ so'zlik bazadan tarifingiz bo'yicha ${maxAllowedWords.toLocaleString()} ta so'z (har 5 kategoriyadan ${perCategoryCapLabel.toLocaleString()} tadan)`,
                        `Из 50,500+ слов по тарифу открыто ${maxAllowedWords.toLocaleString()} (по ${perCategoryCapLabel.toLocaleString()} в каждой категории)`,
                        `${maxAllowedWords.toLocaleString()} of 50,500+ words unlocked (${perCategoryCapLabel.toLocaleString()} per each of 5 categories)`
                      )
                    : tx(
                        `Premium: To'liq ${allDatabaseWords.length.toLocaleString()} ta so'z barcha 5 kategoriyada 100% ochiq`,
                        `Premium: Полная база ${allDatabaseWords.length.toLocaleString()} слов открыта на 100%`,
                        `Premium: Full ${allDatabaseWords.length.toLocaleString()} words unlocked across all 5 categories`
                      )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Male & Female Voice Speaker Toggle */}
              <div className="flex items-center bg-slate-200/80 dark:bg-slate-800 rounded-lg p-0.5 text-xs">
                <button
                  onClick={() => { sound.playClick(); stopSpeech(); setVoiceGender('female'); }}
                  className={`px-2 py-1 rounded font-bold transition-all cursor-pointer ${
                    voiceGender === 'female' ? 'bg-pink-500 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title={tx('Qiz bola spiker', 'Женский диктор', 'Female speaker')}
                >
                  👩 {tx('Qiz', 'Жен', 'F')}
                </button>
                <button
                  onClick={() => { sound.playClick(); stopSpeech(); setVoiceGender('male'); }}
                  className={`px-2 py-1 rounded font-bold transition-all cursor-pointer ${
                    voiceGender === 'male' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title={tx('Erkak spiker', 'Мужской диктор', 'Male speaker')}
                >
                  👨 {tx('Erkak', 'Муж', 'M')}
                </button>
              </div>

              {/* View Mode Switcher (List vs Flashcards) */}
              <div className="flex items-center bg-slate-200/80 dark:bg-slate-800 rounded-lg p-0.5 text-xs">
                <button
                  onClick={() => { sound.playClick(); setViewMode('list'); }}
                  className={`px-2 py-1 rounded font-bold transition-all flex items-center gap-1 ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  title={tx("Ro'yxat ko'rinishi", "Список", "List view")}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tx("Ro'yxat", "Список", "List")}</span>
                </button>
                <button
                  onClick={() => { sound.playClick(); setViewMode('flashcard'); setIsFlipped(false); }}
                  className={`px-2 py-1 rounded font-bold transition-all flex items-center gap-1 ${
                    viewMode === 'flashcard'
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  title="Flashcard kartochka rejimi"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Flashcard</span>
                </button>
              </div>

              {/* Voice Accent Switcher */}
              <div className="flex items-center bg-slate-200/80 dark:bg-slate-800 rounded-lg p-0.5 text-xs">
                {ENGLISH_TTS_ACCENTS.map((acc) => (
                  <button
                    key={acc}
                    onClick={() => { sound.playClick(); stopSpeech(); setVoiceAccent(acc); }}
                    className={`px-2 py-1 rounded font-bold transition-all cursor-pointer ${
                      voiceAccent === acc ? 'bg-cyan-500 text-slate-950' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {getTtsAccentLabel(acc)}
                  </button>
                ))}
              </div>

              {!inline && onClose && (
                <button
                  onClick={() => { sound.playClick(); stopSpeech(); onClose(); }}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Yopish"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tx(
                "Inglizcha so'z, o'zbekcha tarjima yoki sinonimlarni qidiring...",
                "Ищите английское слово, перевод или синонимы...",
                "Search English word, translation, or synonyms..."
              )}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all shadow-sm"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Bar: Separated Certificates + CEFR + Band */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200 dark:border-slate-800">
            {/* Separated Certificate Tabs */}
            <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full">
              {[
                { id: 'all', label: `${tx('Barchasi', 'Все', 'All')} (${categoryCounts.all.toLocaleString()}${perCategoryCapLabel ? ` / ${allDatabaseWords.length.toLocaleString()}` : ''})`, activeClass: 'bg-cyan-500 text-slate-950' },
                { id: 'cefr', label: `📘 CEFR (${categoryCounts.cefr.toLocaleString()})`, activeClass: 'bg-indigo-500 text-white' },
                { id: 'ielts', label: `🇬🇧 IELTS (${categoryCounts.ielts.toLocaleString()})`, activeClass: 'bg-emerald-500 text-white' },
                { id: 'sat', label: `🎯 SAT R&W (${categoryCounts.sat.toLocaleString()})`, activeClass: 'bg-sky-500 text-white' },
                { id: 'math', label: `📐 SAT Math (${categoryCounts.math.toLocaleString()})`, activeClass: 'bg-blue-600 text-white' },
                { id: 'toefl', label: `🎓 TOEFL (${categoryCounts.toefl.toLocaleString()})`, activeClass: 'bg-amber-500 text-slate-950' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playClick();
                    setFilterCategory(tab.id as any);
                    if (tab.id !== 'ielts' && tab.id !== 'all') {
                      setFilterBand('all');
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCategory === tab.id ? tab.activeClass : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* CEFR Level Filters */}
            <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800 ml-auto flex-wrap">
              <span className="text-[11px] font-bold text-slate-500 px-1 hidden sm:inline">CEFR:</span>
              {(['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => { sound.playClick(); setFilterLevel(lvl); }}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all ${
                    filterLevel === lvl
                      ? lvl === 'C2'
                        ? 'bg-purple-600 text-white'
                        : lvl === 'C1'
                        ? 'bg-amber-500 text-slate-950 font-black'
                        : lvl === 'B2'
                        ? 'bg-cyan-500 text-slate-950 font-black'
                        : lvl === 'B1'
                        ? 'bg-emerald-500 text-white'
                        : lvl === 'A2'
                        ? 'bg-orange-500 text-white'
                        : lvl === 'A1'
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-700 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lvl === 'all' ? 'Barcha' : lvl}
                </button>
              ))}
            </div>

            {/* IELTS Band Filter */}
            <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-500 px-1 hidden sm:inline">IELTS:</span>
              {(['all', '7.0+', '8.0+', '9.0'] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => { sound.playClick(); setFilterBand(b); }}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all ${
                    filterBand === b
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {b === 'all' ? tx('Barcha', 'Все', 'All') : b}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Body: List Mode vs Flashcard Mode */}
        {viewMode === 'list' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredWords.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-3">
                <BookA className="w-12 h-12 mx-auto text-slate-500 opacity-60" />
                <p className="text-base font-bold text-slate-700 dark:text-slate-300">{tx("Hech qanday so'z topilmadi", "Слова не найдены", "No words found")}</p>
                <p className="text-xs text-slate-500">{tx("Qidiruv so'zini yoki filtrlarni o'zgartirib ko'ring", "Измените поисковый запрос или фильтры", "Try changing your search query or filters")}</p>
                <button
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:brightness-110 transition-all cursor-pointer"
                >
                  {globalSearchFallbackCount > 0
                    ? tx(
                        `Boshqa bo'limda ${globalSearchFallbackCount} ta so'z topildi — Filtrlarsiz ko'rsatish`,
                        `Найдено ${globalSearchFallbackCount} слов в другом разделе — Сбросить фильтры`,
                        `Found ${globalSearchFallbackCount} matches in other categories — Reset filters`
                      )
                    : tx("Barcha filtrlarni tozalash", "Сбросить все фильтры", "Reset all filters")}
                </button>
              </div>
            ) : (
              <>
              {paginatedWords.map((item, idx) => (
                <div
                  key={`${item.word}-${idx}`}
                  className="pt-3.5 first:pt-0 group hover:bg-slate-50 dark:hover:bg-slate-800/40 p-3 rounded-xl transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                        {item.word}
                      </span>
                      {item.pronunciation && (
                        <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                          {item.pronunciation}
                        </span>
                      )}
                      {item.partOfSpeech && (
                        <span className="text-[11px] italic text-slate-500">
                          ({item.partOfSpeech})
                        </span>
                      )}
                      {getLevelBadge(item.level, item.ieltsBand)}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => speakWord(item.word)}
                        className="p-1.5 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                        title="Ovoz chiqarib eshitish"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span className="text-[10px] hidden sm:inline">{tx("Tinglash", "Слушать", "Listen")}</span>
                      </button>
                    </div>
                  </div>

                  {/* Uzbek translation */}
                  <div className="text-sm font-semibold text-cyan-700 dark:text-cyan-300 mb-1">
                    🇺🇿 {item.uz}
                  </div>

                  {/* English Definition */}
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-1.5">
                    {item.shortDef}
                  </div>

                  {/* Example Sentence */}
                  {item.example && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 italic bg-slate-100 dark:bg-slate-950/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/80">
                      &quot;{item.example}&quot;
                    </div>
                  )}

                  {/* Synonyms */}
                  {item.synonyms && item.synonyms.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-400">{tx("Sinonimlar:", "Синонимы:", "Synonyms:")}</span>
                      {item.synonyms.map((syn, sIdx) => (
                        <span
                          key={sIdx}
                          onClick={() => setSearchQuery(syn)}
                          className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-600 dark:hover:text-cyan-300 cursor-pointer transition-colors"
                        >
                          {syn}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {totalListPages > 1 && (
                <div className="pt-4 pb-2 flex items-center justify-between gap-2 text-xs">
                  <button
                    onClick={() => { sound.playClick(); setListPage((p) => Math.max(1, p - 1)); }}
                    disabled={listPage <= 1}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    ← {tx('Oldingi', 'Назад', 'Prev')}
                  </button>
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                    {listPage} / {totalListPages.toLocaleString()} ({filteredWords.length.toLocaleString()} {tx("ta so'z", 'слов', 'words')})
                  </span>
                  <button
                    onClick={() => { sound.playClick(); setListPage((p) => Math.min(totalListPages, p + 1)); }}
                    disabled={listPage >= totalListPages}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {tx('Keyingi', 'Далее', 'Next')} →
                  </button>
                </div>
              )}
              </>
            )}
          </div>
        ) : (
          /* Flashcard View Mode */
          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-950/40">
            {filteredWords.length > 0 && currentFlashcard ? (
              <div className="w-full max-w-md flex flex-col items-center">
                
                {/* Progress bar */}
                <div className="w-full flex items-center justify-between text-xs font-bold text-slate-500 mb-3">
                  <span>Kartochka {cardIndex + 1} / {filteredWords.length}</span>
                  <span>{currentFlashcard.level || 'C1'} • Band {currentFlashcard.ieltsBand || '8.0'}</span>
                </div>

                {/* Flip Card Container */}
                <div
                  onClick={() => { sound.playClick(); setIsFlipped(!isFlipped); }}
                  className="w-full min-h-[280px] p-8 rounded-3xl bg-white dark:bg-slate-800 border-2 border-cyan-500/40 shadow-xl shadow-cyan-500/10 cursor-pointer flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-[1.02] relative group select-none"
                >
                  <span className="absolute top-4 right-4 text-xs text-slate-400 flex items-center gap-1">
                    <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                    {tx("Bosing", "Нажмите", "Tap")}
                  </span>

                  {!isFlipped ? (
                    <div>
                      {getLevelBadge(currentFlashcard.level, currentFlashcard.ieltsBand)}
                      <h4 className="text-3xl font-black text-slate-900 dark:text-white mt-4 mb-2 tracking-tight">
                        {currentFlashcard.word}
                      </h4>
                      {currentFlashcard.pronunciation && (
                        <p className="text-sm font-mono text-cyan-600 dark:text-cyan-400">
                          {currentFlashcard.pronunciation}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-6 font-medium">
                        {tx("(O'zbekcha ma'nosini ko'rish uchun bosing)", "(Нажмите, чтобы увидеть перевод)", "(Tap to reveal translation & meaning)")}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                        🇺🇿 {tx("O'zbekcha Tarjimasi", "Перевод", "Meaning & Translation")}
                      </span>
                      <h4 className="text-2xl font-black text-cyan-600 dark:text-cyan-400 mb-3">
                        {currentFlashcard.uz}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                        {currentFlashcard.shortDef}
                      </p>
                      {currentFlashcard.example && (
                        <p className="text-xs italic text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                          &quot;{currentFlashcard.example}&quot;
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Audio & Navigation buttons */}
                <div className="flex items-center gap-3 mt-6">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setCardIndex((prev) => (prev > 0 ? prev - 1 : filteredWords.length - 1));
                      setIsFlipped(false);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                  >
                    ← {tx("Oldingi", "Назад", "Prev")}
                  </button>

                  <button
                    onClick={() => speakWord(currentFlashcard.word)}
                    className="p-3 rounded-full bg-cyan-500 text-slate-950 font-bold hover:scale-110 active:scale-95 shadow-md shadow-cyan-500/30 transition-all"
                    title={tx("Talaffuzni tinglash", "Прослушать произношение", "Listen pronunciation")}
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setCardIndex((prev) => (prev < filteredWords.length - 1 ? prev + 1 : 0));
                      setIsFlipped(false);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                  >
                    {tx("Keyingi", "Далее", "Next")} →
                  </button>
                </div>

              </div>
            ) : (
              <p className="text-sm text-slate-400">{tx("Hech qanday so'z tanlanmagan", "Слово не выбрано", "No word selected")}</p>
            )}
          </div>
        )}

        {/* Footer info bar */}
        <div className="p-3 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {tx("Ko'rsatilyapti:", "Показано:", "Showing:")}{' '}
            <strong className="text-cyan-600 dark:text-cyan-400">{filteredWords.length.toLocaleString()}</strong> /{' '}
            <span>{maxAllowedWords.toLocaleString()}</span> {tx("ta so'z", "слов", "words")}
            {perCategoryCapLabel ? ` (${tx('jami', 'из', 'of')} ${allDatabaseWords.length.toLocaleString()})` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold">
            {!quota.fullAccess && <Lock className="w-3.5 h-3.5 text-amber-500" />}
            {activePlan === 'premium'
              ? tx("👑 Premium: To'liq 50,500+ baza ochiq", "👑 Premium: Полная база 50,500+ слов", "👑 Premium: Full 50,500+ dictionary unlocked")
              : activePlan === 'pro'
              ? tx("Pro limiti: 40,000 so'z (Premium — 50,000+)", "Лимит Pro: 40,000 слов (Premium — 50,000+)", "Pro limit: 40,000 words (Premium — 50,000+)")
              : activePlan === 'plus'
              ? tx("Plus limiti: 20,000 so'z (Pro — 40k, Premium — Full)", "Лимит Plus: 20,000 слов (Pro — 40k, Premium — Full)", "Plus limit: 20,000 words (Pro — 40k, Premium — Full)")
              : tx("Oddiy tarif limiti: 5,000 so'z (Plus — 20k, Pro — 40k, Premium — Full)", "Базовый лимит: 5,000 слов (Plus — 20k, Pro — 40k, Premium — Full)", "Free limit: 5,000 words (Plus 20k • Pro 40k • Premium Full)")}
          </span>
        </div>

      </div>
    </div>
  );
}
