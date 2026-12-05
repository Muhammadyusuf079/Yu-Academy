'use client';

import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Award,
  Clock,
  Calculator,
  BookOpen,
  Flag,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Sparkles,
  HelpCircle,
  Home,
  Check,
  Printer,
  Brain,
  Filter,
  ArrowLeft,
  Layers,
  Search,
  Headphones,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DesmosModal from '@/components/DesmosModal';
import FormulaSheetModal from '@/components/FormulaSheetModal';
import DictionaryModal from '@/components/DictionaryModal';
import CertificateModal from '@/components/CertificateModal';
import {
  getAll6200MockTestPackages,
  getPlanBalancedTestCatalog,
  getPlanBalancedSeparatedDatabases,
  getQuestionsForPackage,
  MockTestPackage,
} from '@/data/mock-test-catalog';
import { Question } from '@/types';
import { sound } from '@/lib/sound';
import { speakTextWithGender, stopSpeech } from '@/lib/speech';
import { useGamification } from '@/lib/xp-store';
import { useAuth } from '@/lib/auth-store';
import { useLanguage } from '@/lib/i18n';

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'flagged';

function TestsPageContent() {
  const { tx } = useLanguage();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { activePlan, quota, testsUsedCount, canTakeTest, recordTestUsage, addXP } = useGamification();
  const allPackages = useMemo(() => getAll6200MockTestPackages(), []);
  const planPackages = useMemo(() => getPlanBalancedTestCatalog(activePlan), [activePlan]);
  const separatedDBs = useMemo(() => getPlanBalancedSeparatedDatabases(activePlan), [activePlan]);

  const [selectedPackageId, setSelectedPackageId] = useState<string>('sat-math-pkg-1');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number | string>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [gridInInput, setGridInInput] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(35 * 60);
  const [timerVisible, setTimerVisible] = useState<boolean>(true);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showMatrix, setShowMatrix] = useState<boolean>(false);
  const [showPackageCatalog, setShowPackageCatalog] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [aiExpanded, setAiExpanded] = useState<Record<number, boolean>>({});

  // 5,000+ Catalog Filter & Pagination States
  const [catalogCategory, setCatalogCategory] = useState<string>('all');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogPage, setCatalogPage] = useState<number>(1);
  const CATALOG_PAGE_SIZE = 12;

  // Modals & Audio state
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [earned3000Bonus, setEarned3000Bonus] = useState(false);
  const [testQuotaError, setTestQuotaError] = useState<string | null>(null);
  const submitRef = useRef<() => void>(() => {});

  // Stop any playing audio on unmount or when global speech stops
  useEffect(() => {
    const onStopped = () => setIsAudioPlaying(false);
    window.addEventListener('yu_speech_stopped', onStopped);
    return () => {
      window.removeEventListener('yu_speech_stopped', onStopped);
      stopSpeech();
    };
  }, []);

  // Stop audio whenever user switches question
  useEffect(() => {
    stopSpeech();
    setIsAudioPlaying(false);
  }, [currentIdx, selectedPackageId]);

  // Handle URL parameters for direct exam routing
  useEffect(() => {
    const examParam = searchParams.get('exam');
    const pkgParam = searchParams.get('pkg');
    const catalogParam = searchParams.get('catalog');

    if (catalogParam === '1' || catalogParam === 'true') {
      setShowPackageCatalog(true);
    }

    if (pkgParam) {
      handleSwitchPackage(pkgParam);
    } else if (examParam) {
      if (examParam === 'ielts_reading' || examParam === 'ielts') {
        handleSwitchPackage('ielts-reading-pkg-1');
        setCatalogCategory('ielts_reading');
      } else if (examParam === 'ielts_listening') {
        handleSwitchPackage('ielts-listening-pkg-1');
        setCatalogCategory('ielts_listening');
      } else if (examParam === 'ielts_writing') {
        handleSwitchPackage('ielts-writing-pkg-1');
        setCatalogCategory('ielts_writing');
      } else if (examParam === 'sat_rw') {
        handleSwitchPackage('sat-rw-pkg-1');
        setCatalogCategory('sat_rw');
      } else if (examParam === 'sat_math') {
        handleSwitchPackage('sat-math-pkg-1');
        setCatalogCategory('sat_math');
      } else if (examParam === 'cefr') {
        handleSwitchPackage('cefr-multilevel-pkg-1');
        setCatalogCategory('cefr');
      } else if (examParam === 'toefl') {
        handleSwitchPackage('toefl-ibt-pkg-1');
        setCatalogCategory('toefl');
      }
    }
  }, [searchParams]);

  const currentPkg = useMemo(() => {
    return allPackages.find(p => p.id === selectedPackageId) || allPackages[0];
  }, [allPackages, selectedPackageId]);

  // Derive questions pool dynamically for the selected mock package
  const questions: Question[] = useMemo(() => {
    return getQuestionsForPackage(currentPkg);
  }, [currentPkg]);

  const currentQ = questions[currentIdx] || questions[0];

  // Timer countdown (uses ref so handleSubmit always reads fresh userAnswers)
  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const ensureTestQuota = (): boolean => {
    if (canTakeTest(currentPkg.id)) {
      recordTestUsage(currentPkg.id);
      setTestQuotaError(null);
      return true;
    }
    sound.playError();
    setTestQuotaError(
      tx(
        `Sizning "${activePlan.toUpperCase()}" tarifingiz test limiti tugadi (${quota.maxTests.toLocaleString()} ta test). Plus (1,500), Pro (4,000) yoki Premium (Cheksiz) tarifini faollashtiring!`,
        `Лимит тестов тарифа "${activePlan.toUpperCase()}" исчерпан (${quota.maxTests.toLocaleString()}). Перейдите на Plus (1,500), Pro (4,000) или Premium (Безлимит)!`,
        `Your "${activePlan.toUpperCase()}" plan test quota is reached (${quota.maxTests.toLocaleString()} tests). Upgrade to Plus (1,500), Pro (4,000), or Premium (Unlimited)!`
      )
    );
    return false;
  };

  const handleSelectOption = (optIdx: number) => {
    if (isSubmitted) return;
    if (!ensureTestQuota()) return;
    sound.playClick();
    setUserAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const handleGridInSubmit = (val: string) => {
    if (isSubmitted) return;
    if (!ensureTestQuota()) return;
    setGridInInput(val);
    setUserAnswers((prev) => ({ ...prev, [currentIdx]: val.trim() }));
  };

  const toggleFlag = () => {
    sound.playClick();
    setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
  };

  const handleSubmit = () => {
    if (!ensureTestQuota()) return;
    stopSpeech();
    setIsAudioPlaying(false);
    sound.playSuccess();
    setIsSubmitted(true);

    const qualifies3000 = scoreData.wrong <= 3;
    setEarned3000Bonus(qualifies3000);
    if (qualifies3000) {
      addXP(350, `🏆 GRANDMASTER BONUS (≤ 3 xato): +350 XP!`);
    } else {
      addXP(80, "Rasmiy 2026 Mock Test yakunlandi!");
    }

    try {
      confetti({ particleCount: qualifies3000 ? 180 : 120, spread: 95, origin: { y: 0.55 } });
    } catch {}

    // Report test completion to server telemetry for Admin analytics
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'increment_test',
        count: scoreData.total,
        exam: currentPkg.exam,
        category: currentPkg.category,
        title: currentPkg.title,
        studentName: user?.name || 'Mehmon O‘quvchi',
        studentEmail: user?.email || 'guest@yuacademy.uz',
        scoreDisplay: scoreData.scoreDisplayLabel,
        percentage: scoreData.percentage,
        wrong: scoreData.wrong,
        bonus3000: qualifies3000,
      }),
    }).catch(() => {});

    // Save test result to localStorage for dynamic account analytics
    if (typeof window !== 'undefined') {
      try {
        const historyItem = {
          id: 'test-' + Date.now(),
          testId: currentPkg.id,
          title: currentPkg.title,
          exam: currentPkg.exam,
          scoreDisplay: scoreData.scoreDisplayLabel,
          scaledScore: scoreData.scaledScore,
          percentage: scoreData.percentage,
          correct: scoreData.correct,
          total: scoreData.total,
          wrong: scoreData.wrong,
          bonus3000: qualifies3000,
          date: new Date().toLocaleDateString('uz-UZ'),
          timestamp: Date.now(),
        };
        const prev = JSON.parse(localStorage.getItem('yu_test_history') || '[]');
        prev.unshift(historyItem);
        localStorage.setItem('yu_test_history', JSON.stringify(prev.slice(0, 50)));
        window.dispatchEvent(new CustomEvent('yu_test_history_updated', { detail: prev }));
      } catch {}
    }
  };
  submitRef.current = handleSubmit;

  const handleSwitchPackage = (pkgId: string) => {
    stopSpeech();
    setIsAudioPlaying(false);
    sound.playClick();
    const pkg = allPackages.find(p => p.id === pkgId);
    if (pkg) {
      if (!canTakeTest(pkg.id)) {
        sound.playError();
        setTestQuotaError(
          tx(
            `Sizning "${activePlan.toUpperCase()}" tarifingiz test limiti tugadi (${quota.maxTests.toLocaleString()} ta test). Davom etish uchun tarifingizni oshiring!`,
            `Лимит тестов (${quota.maxTests.toLocaleString()}) исчерпан. Повысьте тариф!`,
            `Test limit (${quota.maxTests.toLocaleString()}) reached on "${activePlan.toUpperCase()}". Please upgrade your plan!`
          )
        );
        return;
      }
      setTestQuotaError(null);
      setSelectedPackageId(pkgId);
      setCurrentIdx(0);
      setUserAnswers({});
      setFlagged({});
      setGridInInput('');
      setIsSubmitted(false);
      setShowMatrix(false);
      setShowPackageCatalog(false);
      setReviewFilter('all');
      setAiExpanded({});
      setEarned3000Bonus(false);
      setTimeLeft(pkg.timeMinutes * 60);
    }
  };

  const handleRandomHardTest = () => {
    stopSpeech();
    sound.playClick();
    // Stay strictly inside the active certificate database within the plan's unlocked quota
    const sameCertPool = planPackages.filter(p => p.category === currentPkg.category);
    const randomPkg = sameCertPool[Math.floor(Math.random() * sameCertPool.length)] || planPackages[0] || allPackages[0];
    handleSwitchPackage(randomPkg.id);
  };

  // Filter proportionally distributed per-plan tests catalog
  const filteredCatalog = useMemo(() => {
    let list = planPackages;

    if (catalogCategory === 'sat_math') {
      list = separatedDBs.sat_math;
    } else if (catalogCategory === 'sat_rw') {
      list = separatedDBs.sat_rw;
    } else if (catalogCategory === 'ielts_reading') {
      list = separatedDBs.ielts_reading;
    } else if (catalogCategory === 'ielts_listening') {
      list = separatedDBs.ielts_listening;
    } else if (catalogCategory === 'ielts_writing') {
      list = separatedDBs.ielts_writing;
    } else if (catalogCategory === 'cefr') {
      list = separatedDBs.cefr;
    } else if (catalogCategory === 'toefl') {
      list = separatedDBs.toefl;
    } else if (catalogCategory === 'hard_module') {
      list = list.filter(p => p.difficulty === 'Hard Module 2' || p.difficulty === 'Extreme' || p.difficulty === 'TOEFL 110+');
    }

    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase().trim();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        `#${p.testNumber}`.includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    }

    return list;
  }, [planPackages, separatedDBs, catalogCategory, catalogSearch]);

  const totalCatalogPages = Math.max(1, Math.ceil(filteredCatalog.length / CATALOG_PAGE_SIZE));
  const currentCatalogPageItems = useMemo(() => {
    const start = (catalogPage - 1) * CATALOG_PAGE_SIZE;
    return filteredCatalog.slice(start, start + CATALOG_PAGE_SIZE);
  }, [filteredCatalog, catalogPage]);

  // Score Calculation
  const scoreData = useMemo(() => {
    let correct = 0;
    questions.forEach((q, idx) => {
      const userAns = userAnswers[idx];
      if (q.options && q.options.length > 0 && typeof q.correctIndex === 'number') {
        if (userAns === q.correctIndex) correct++;
      } else if (q.correctAnswer) {
        if (String(userAns).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) {
          correct++;
        }
      }
    });

    const total = questions.length;
    const percentage = Math.round((correct / total) * 100);

    const scaledScore =
      currentPkg.exam === 'SAT'
        ? Math.round(200 + (correct / total) * 600)
        : currentPkg.exam === 'CEFR'
        ? Math.round((correct / total) * 75)
        : currentPkg.exam === 'TOEFL'
        ? Math.round((correct / total) * 120)
        : Math.min(9.0, Math.round((4.0 + (correct / total) * 5.0) * 2) / 2);

    const percentileRank =
      percentage >= 95
        ? '99th Percentile (Top 1%)'
        : percentage >= 85
        ? '94th Percentile (Top 6%)'
        : percentage >= 75
        ? '86th Percentile (Top 14%)'
        : percentage >= 60
        ? '72nd Percentile (Top 28%)'
        : '50th Percentile';

    const cefrGrade =
      percentage >= 85 ? 'C2' : percentage >= 70 ? 'C1' : percentage >= 55 ? 'B2' : 'B1';

    const scoreDisplayLabel =
      currentPkg.exam === 'SAT'
        ? `${scaledScore} / 800`
        : currentPkg.exam === 'CEFR'
        ? `${cefrGrade} • ${scaledScore} / 75`
        : currentPkg.exam === 'TOEFL'
        ? `${scaledScore} / 120`
        : `Band ${scaledScore.toFixed(1)} / 9.0`;

    return {
      correct,
      total,
      wrong: total - correct,
      percentage,
      scaledScore,
      percentileRank,
      examTitleLabel: currentPkg.title,
      scoreDisplayLabel,
    };
  }, [questions, userAnswers, currentPkg]);

  // Filtered review list
  const reviewQuestions = useMemo(() => {
    return questions
      .map((q, idx) => {
        const uAns = userAnswers[idx];
        const isCorrect =
          typeof q.correctIndex === 'number'
            ? uAns === q.correctIndex
            : String(uAns).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
        const isFlag = !!flagged[idx];
        return { q, idx, uAns, isCorrect, isFlag };
      })
      .filter(({ isCorrect, isFlag }) => {
        if (reviewFilter === 'wrong') return !isCorrect;
        if (reviewFilter === 'correct') return isCorrect;
        if (reviewFilter === 'flagged') return isFlag;
        return true;
      });
  }, [questions, userAnswers, flagged, reviewFilter]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <DesmosModal isOpen={desmosOpen} onClose={() => setDesmosOpen(false)} />
      <FormulaSheetModal isOpen={formulaOpen} onClose={() => setFormulaOpen(false)} />
      <DictionaryModal isOpen={dictOpen} onClose={() => setDictOpen(false)} />
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        examTitle={scoreData.examTitleLabel}
        scoreDisplay={scoreData.scoreDisplayLabel}
        percentile={scoreData.percentileRank}
        initialCandidateName={user?.name}
      />

      {/* Bluebook Simulator Header with Clear Exit Button */}
      <div className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-2.5 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          
          {/* Left: Exit to Home/IELTS & Package Title */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <Link
              href={currentPkg.exam === 'IELTS' ? '/ielts' : '/sat'}
              onClick={() => {
                stopSpeech();
                setIsAudioPlaying(false);
                sound.playClick();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
              title={currentPkg.exam === 'IELTS' ? tx('IELTS Hubga qaytish (Chiqish)', 'Вернуться в IELTS Хаб', 'Back to IELTS Hub') : tx('SAT Mock Hubga qaytish (Chiqish)', 'Вернуться в SAT Хаб', 'Back to SAT Hub')}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tx('Chiqish', 'Выйти', 'Exit')}</span>
            </Link>

            {/* Quick Exam Mode Switcher (SAT vs IELTS) */}
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => {
                  sound.playClick();
                  handleSwitchPackage('sat-math-pkg-1');
                  setCatalogCategory('sat_math');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  currentPkg.exam === 'SAT'
                    ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🎯 SAT</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  handleSwitchPackage('ielts-reading-pkg-1');
                  setCatalogCategory('ielts_reading');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  currentPkg.exam === 'IELTS'
                    ? 'bg-emerald-500 text-white font-black shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🎓 IELTS</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  handleSwitchPackage('cefr-multilevel-pkg-1');
                  setCatalogCategory('cefr');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  currentPkg.exam === 'CEFR'
                    ? 'bg-indigo-500 text-white font-black shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>📘 CEFR</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  handleSwitchPackage('toefl-ibt-pkg-1');
                  setCatalogCategory('toefl');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  currentPkg.exam === 'TOEFL'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🌎 TOEFL</span>
              </button>
            </div>

            <button
              onClick={() => { sound.playClick(); setShowPackageCatalog(!showPackageCatalog); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 transition-all cursor-pointer shadow-sm"
              title="6,200+ alohida testlar kutubxonasidan tanlash"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-500" />
              <span className="max-w-[140px] sm:max-w-xs truncate font-mono text-xs">#{currentPkg.testNumber} {currentPkg.title}</span>
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                {tx('6,200+ Test ▼', '6,200+ Тестов ▼', '6,200+ Tests ▼')}
              </span>
            </button>

            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
              {tx('Limit:', 'Лимит:', 'Quota:')} {testsUsedCount}/{Number.isFinite(quota.maxTests) ? quota.maxTests.toLocaleString() : '∞'}
            </span>
          </div>

          {/* Right: Timer & Tools & Matrix */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Timer */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
              <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {timerVisible ? formatTime(timeLeft) : '--:--'}
              </span>
              <button
                onClick={() => setTimerVisible(!timerVisible)}
                className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                title={timerVisible ? tx('Taymerni yashirish', 'Скрыть таймер', 'Hide timer') : tx("Taymerni ko'rsatish", 'Показать таймер', 'Show timer')}
              >
                {timerVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Desmos Tool for SAT */}
            {currentPkg.exam === 'SAT' && (
              <button
                onClick={() => { sound.playClick(); setDesmosOpen(true); }}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Desmos</span>
              </button>
            )}

            {/* Cambridge Audio Player for IELTS (Play / Stop Toggle) */}
            {currentPkg.exam === 'IELTS' && (
              <button
                onClick={() => {
                  sound.playClick();
                  if (isAudioPlaying) {
                    stopSpeech();
                    setIsAudioPlaying(false);
                  } else {
                    setIsAudioPlaying(true);
                    speakTextWithGender(
                      currentQ.stimulus ? currentQ.stimulus.substring(0, 600) : currentQ.question,
                      'female',
                      0.95,
                      undefined,
                      () => setIsAudioPlaying(false),
                      () => setIsAudioPlaying(false)
                    );
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-sm border ${
                  isAudioPlaying
                    ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                }`}
                title={isAudioPlaying ? tx("Audioni to'xtatish", 'Остановить аудио', 'Stop audio') : tx("Cambridge IELTS matnini tinglash", 'Прослушать аудио Cambridge IELTS', 'Listen to Cambridge IELTS audio')}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>{isAudioPlaying ? tx('⏹️ Audio To‘xtatish', '⏹️ Стоп аудио', '⏹️ Stop Audio') : '🔊 IELTS Audio'}</span>
              </button>
            )}

            {/* Questions Matrix Popover */}
            <button
              onClick={() => setShowMatrix(!showMatrix)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
            >
              {tx('Savol', 'Вопрос', 'Question')} {currentIdx + 1}/{questions.length}
            </button>
          </div>
        </div>
      </div>

      {/* Package Catalog Popover (5,000+ Mock Tests Library Browser) */}
      {showPackageCatalog && (
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-5 shadow-2xl animate-in slide-in-from-top-2 z-40 transition-colors">
          <div className="max-w-6xl mx-auto space-y-4">
            
            {/* Header with Title & Action Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    {tx('6,200+ Alohida Sertifikat Test Bazasi', 'База из 6,200+ отдельных тестов по сертификатам', '6,200+ Separated Certificate Test Library')}
                  </h4>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                    {filteredCatalog.length.toLocaleString()} {tx('ta mavjud test', 'тестов', 'tests')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {tx(
                    "Har bir sertifikat (SAT, IELTS, CEFR, TOEFL) alohida mustaqil bazaga ajratilgan • Tarifingiz limiti: ",
                    'Каждый сертификат (SAT, IELTS, CEFR, TOEFL) в отдельной базе • Лимит вашего тарифа: ',
                    'Every certificate (SAT, IELTS, CEFR, TOEFL) has its own isolated database • Plan limit: '
                  )}
                  <b>{testsUsedCount} / {Number.isFinite(quota.maxTests) ? quota.maxTests.toLocaleString() : tx('Cheksiz', 'Безлимит', 'Unlimited')}</b>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Random Hard Test Button */}
                <button
                  onClick={handleRandomHardTest}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs hover:brightness-110 flex items-center gap-1.5 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                  title={tx('Tasodifiy qiyin testni darhol boshlash', 'Запустить случайный сложный тест', 'Launch a random hard mock test')}
                >
                  <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                  <span>🎲 {tx('Tasodifiy Qiyin Test', 'Случайный сложный тест', 'Random Hard Test')}</span>
                </button>

                <button
                  onClick={() => setShowPackageCatalog(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                  title="Yopish"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              
              {/* Category Pills (Strictly Separated Certificate DBs, Balanced per Plan Quota) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                {[
                  { id: 'all', label: `🌐 ${tx('Barchasi', 'Все', 'All')} (${planPackages.length.toLocaleString()}${!quota.fullAccess ? ` / ${allPackages.length.toLocaleString()}` : ''})` },
                  { id: 'sat_math', label: `📐 SAT Math (${separatedDBs.sat_math.length.toLocaleString()})` },
                  { id: 'sat_rw', label: `📖 SAT R&W (${separatedDBs.sat_rw.length.toLocaleString()})` },
                  { id: 'ielts_reading', label: `🎓 IELTS Reading (${separatedDBs.ielts_reading.length.toLocaleString()})` },
                  { id: 'ielts_listening', label: `🎧 IELTS Listening (${separatedDBs.ielts_listening.length.toLocaleString()})` },
                  { id: 'ielts_writing', label: `✍️ IELTS Writing (${separatedDBs.ielts_writing.length.toLocaleString()})` },
                  { id: 'cefr', label: `📘 CEFR Multilevel (${separatedDBs.cefr.length.toLocaleString()})` },
                  { id: 'toefl', label: `🌎 TOEFL iBT (${separatedDBs.toefl.length.toLocaleString()})` },
                  { id: 'hard_module', label: '⚡ Hard / Extreme' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      sound.playClick();
                      setCatalogCategory(tab.id);
                      setCatalogPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                      catalogCategory === tab.id
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Field */}
              <div className="relative min-w-[240px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => {
                    setCatalogSearch(e.target.value);
                    setCatalogPage(1);
                  }}
                  placeholder="Test nomi, mavzu yoki #raqami..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

            </div>

            {/* Test Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {currentCatalogPageItems.map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => handleSwitchPackage(pkg.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between group hover:scale-[1.01] ${
                    selectedPackageId === pkg.id
                      ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500 text-cyan-950 dark:text-cyan-200 font-bold shadow-md shadow-cyan-500/10'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-1.5">
                      <span className="font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                        #{pkg.testNumber} • {pkg.badge}
                      </span>
                      <span className="font-mono text-slate-400">{pkg.timeMinutes} daqiqa</span>
                    </div>

                    <h5 className="text-xs font-bold line-clamp-2 text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                      {pkg.title}
                    </h5>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span>{pkg.questionsCount} ta savol</span>
                    <span className="text-amber-500 font-bold">★ {Number(pkg.rating).toFixed(1)} ({pkg.attempts.toLocaleString()})</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <span>
                Sahifa <b>{catalogPage}</b> / {totalCatalogPages} ({filteredCatalog.length.toLocaleString()} ta test)
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={catalogPage <= 1}
                  onClick={() => {
                    sound.playClick();
                    setCatalogPage(p => Math.max(1, p - 1));
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Oldingisi
                </button>
                <button
                  disabled={catalogPage >= totalCatalogPages}
                  onClick={() => {
                    sound.playClick();
                    setCatalogPage(p => Math.min(totalCatalogPages, p + 1));
                  }}
                  className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Keyingisi
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Question Matrix Popover */}
      {showMatrix && (
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 animate-in slide-in-from-top-2 shadow-lg">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-3 text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span>Savollar Matritsasi (1 - {questions.length})</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Belgilangan</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 🚩 Flag</span>
              </div>
            </div>
            <div className="grid grid-cols-8 sm:grid-cols-11 md:grid-cols-22 gap-1.5">
              {questions.map((_, i) => {
                const hasAnswer = userAnswers[i] !== undefined;
                const isFlag = flagged[i];
                const isCurrent = currentIdx === i;

                let cellClass = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
                if (hasAnswer) cellClass = 'bg-cyan-500 text-slate-950 font-bold border-cyan-400';
                if (isFlag) cellClass = 'bg-amber-500 text-slate-950 font-bold border-amber-400';
                if (isCurrent) cellClass += ' ring-2 ring-cyan-500 dark:ring-white';

                return (
                  <button
                    key={i}
                    onClick={() => {
                      sound.playClick();
                      setCurrentIdx(i);
                      setShowMatrix(false);
                    }}
                    className={`h-8 rounded-lg text-xs font-semibold border flex items-center justify-center transition-all ${cellClass}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {testQuotaError && (
        <div className="bg-rose-500/15 border-b border-rose-500/35 px-4 py-3 text-center text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-200 flex flex-wrap items-center justify-center gap-3">
          <span>🔒 {testQuotaError}</span>
          <Link
            href="/#yu-pricing-section"
            className="px-3 py-1 rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition-all text-xs font-black"
          >
            {tx("Tarifni oshirish →", "Повысить тариф →", "Upgrade Plan →")}
          </Link>
        </div>
      )}

      <main className="flex-1 flex flex-col">
        {/* Results Screen */}
        {isSubmitted ? (
          <div className="max-w-5xl mx-auto px-4 py-10 w-full animate-in fade-in duration-300">
            {/* Top Score Summary Banner */}
            <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center mb-10 shadow-2xl relative overflow-hidden">
              <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-4">
                <CheckCircle2 className="w-4 h-4" /> {tx('2026 Rasmiy Imtihon Muvaffaqiyatli Yakunlandi', 'Официальный экзамен успешно завершён', 'Official Exam Completed Successfully')}
              </span>

              <h2 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white mb-2 font-mono">
                {scoreData.scoreDisplayLabel}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                {scoreData.examTitleLabel} • {scoreData.percentileRank}
              </p>

              {/* +350 XP Grandmaster Bonus Banner */}
              {earned3000Bonus ? (
                <div className="max-w-xl mx-auto mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-emerald-500/20 border-2 border-amber-500/50 text-amber-800 dark:text-amber-200 font-black text-xs sm:text-sm shadow-lg">
                  🏆 {tx(
                    `TABRIKLAYMIZ! Siz ${scoreData.wrong} ta xato bilan (≤ 3 ta xato) testni yakunladingiz va +350 XP GRANDMASTER BONUS oldingiz!`,
                    `ПОЗДРАВЛЯЕМ! Вы завершили тест с ${scoreData.wrong} ошибками (≤ 3) и получили +350 XP GRANDMASTER BONUS!`,
                    `CONGRATULATIONS! You completed the exam with ${scoreData.wrong} errors (≤ 3) and unlocked the +350 XP GRANDMASTER BONUS!`
                  )}
                </div>
              ) : (
                <div className="max-w-xl mx-auto mb-6 p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-xs">
                  ⚡ {tx(
                    "Keyingi urinishda 3 tadan ko'p xato qilmasangiz (≤ 3 xato), darhol +350 XP bonus beriladi! (+80 XP qo'shildi)",
                    'Допустите ≤ 3 ошибок в следующей попытке и мгновенно получите +350 XP бонуса! (+80 XP начислено)',
                    'Keep mistakes to ≤ 3 on your next attempt to unlock an instant +350 XP bonus! (+80 XP awarded)'
                  )}
                </div>
              )}

              {/* 3 Metric Stat Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-lg mx-auto mb-8">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-mono block">
                    {scoreData.correct}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{tx("To'g'ri javob", 'Верно', 'Correct')}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 font-mono block">
                    {scoreData.wrong}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{tx('Xato javob', 'Ошибок', 'Incorrect')}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-2xl sm:text-3xl font-bold text-cyan-600 dark:text-cyan-400 font-mono block">
                    {scoreData.percentage}%
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{tx('Aniqlik', 'Точность', 'Accuracy')}</span>
                </div>
              </div>

              {/* Action Buttons: Certificate, Retake, Exit to Home */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    setCertModalOpen(true);
                  }}
                  className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-xl shadow-amber-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                >
                  <Award className="w-5 h-5" />
                  <span>{tx('Rasmiy Sertifikatni Olish (PDF)', 'Получить официальный сертификат (PDF)', 'Get Official Certificate (PDF)')}</span>
                </button>

                <button
                  onClick={() => handleSwitchPackage(selectedPackageId)}
                  className="px-5 py-3.5 rounded-xl font-bold text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{tx('Qayta Topshirish', 'Пройти заново', 'Retake Test')}</span>
                </button>

                <Link
                  href="/"
                  className="px-5 py-3.5 rounded-xl font-bold text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>{tx('Asosiy Sahifaga Qaytish', 'На главную', 'Back to Home')}</span>
                </Link>
              </div>
            </div>

            {/* Review Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {tx('Barcha Savollar & Batafsil Yechimlar', 'Все вопросы и подробные решения', 'All Questions & Explanations')} ({questions.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tx(
                    "Har bir savolning to'g'ri javobi va qadamma-qadam yechimi test yakunlangandan keyin ochildi",
                    'Правильные ответы и пошаговый разбор каждого задания открыты после завершения теста',
                    'Correct answers and step-by-step explanations unlocked after test completion'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                {[
                  { id: 'all', label: `${tx('Barchasi', 'Все', 'All')} (${questions.length})` },
                  { id: 'wrong', label: `${tx('Xatolar', 'Ошибки', 'Wrong')} (${scoreData.wrong})` },
                  { id: 'correct', label: `${tx("To'g'ri", 'Верно', 'Correct')} (${scoreData.correct})` },
                  { id: 'flagged', label: `🚩 ${tx('Belgilangan', 'Отмеченные', 'Flagged')}` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      sound.playClick();
                      setReviewFilter(f.id as ReviewFilter);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      reviewFilter === f.id
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Questions Review Detailed List (Every question + options + user answer + solution) */}
            <div className="space-y-5">
              {reviewQuestions.map(({ q, idx, uAns, isCorrect }) => {
                const hasOptions = Array.isArray(q.options) && q.options.length > 0;
                const correctLetter =
                  hasOptions && typeof q.correctIndex === 'number'
                    ? String.fromCharCode(65 + q.correctIndex)
                    : null;

                return (
                  <div
                    key={idx}
                    className={`p-5 sm:p-6 rounded-3xl border transition-all ${
                      isCorrect
                        ? 'bg-white dark:bg-slate-900/80 border-emerald-500/35'
                        : 'bg-white dark:bg-slate-900/80 border-rose-500/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-bold">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          Savol #{idx + 1}
                        </span>
                        <span className="text-slate-500">{q.section}</span>
                        {q.difficulty && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            {q.difficulty}
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full ${
                          isCorrect
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? '✓ To‘g‘ri javob' : uAns === undefined ? '○ Belgilanmagan' : '✗ Xato javob'}
                      </span>
                    </div>

                    {q.stimulus && (
                      <div className="mb-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                        {q.stimulus}
                      </div>
                    )}

                    <h4 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                      {q.question}
                    </h4>

                    {hasOptions ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                        {q.options!.map((opt: string, optIdx: number) => {
                          const isRightOpt = optIdx === q.correctIndex;
                          const isUserOpt = uAns === optIdx;
                          return (
                            <div
                              key={optIdx}
                              className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${
                                isRightOpt
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold'
                                  : isUserOpt
                                  ? 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200 font-bold'
                                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              <span className="font-mono font-black shrink-0">
                                {String.fromCharCode(65 + optIdx)})
                              </span>
                              <span className="flex-1">{String(opt)}</span>
                              {isRightOpt && <span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span>}
                              {isUserOpt && !isRightOpt && <span className="text-rose-600 dark:text-rose-400 shrink-0">Siz</span>}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="mb-4 flex flex-wrap gap-3 text-xs font-mono">
                        <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                          Sizning javobingiz: <b>{uAns !== undefined ? String(uAns) : '—'}</b>
                        </span>
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          To&apos;g&apos;ri javob: <b>{q.correctAnswer}</b>
                        </span>
                      </div>
                    )}

                    <div className="p-4 rounded-2xl bg-sky-50 dark:bg-cyan-950/30 border border-sky-200 dark:border-cyan-800/40 text-xs sm:text-sm text-slate-900 dark:text-slate-100 shadow-sm">
                      <span className="font-bold text-cyan-700 dark:text-cyan-300 block mb-1">
                        📘 Qadamma-qadam Yechim &amp; Tahlil {correctLetter ? `(To'g'ri javob: ${correctLetter})` : ''}:
                      </span>
                      <p className="leading-relaxed whitespace-pre-line font-medium">
                        {q.explanation || 'Ushbu savol uchun ilmiy tahlil: savol shartidagi asosiy kalit so‘zlar va formulalar asosida to‘g‘ri variant aniqlanadi.'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Active Examination Workspace (2-Column Interface) */
          <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Prominent Separated Certificate Databases Quick Strip (6,200+ Mock Tests) */}
            {!showPackageCatalog && (
              <div className="col-span-1 lg:col-span-12 rounded-2xl bg-gradient-to-r from-[#0E1E40] via-[#18315c] to-[#0E1E40] text-white px-4 py-3 shadow-md flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-400 text-slate-950 font-black">
                    {planPackages.length.toLocaleString()}{!quota.fullAccess ? ` / ${allPackages.length.toLocaleString()}` : '+'} {tx('Alohida Testlar', 'Отдельных тестов', 'Separated Tests')}
                  </span>
                  <span className="text-slate-200 font-semibold">
                    {tx(
                      `SAT (${(separatedDBs.sat_math.length + separatedDBs.sat_rw.length).toLocaleString()}) • IELTS (${(separatedDBs.ielts_reading.length + separatedDBs.ielts_listening.length + separatedDBs.ielts_writing.length).toLocaleString()}) • CEFR (${separatedDBs.cefr.length}) • TOEFL (${separatedDBs.toefl.length})`,
                      `SAT (${(separatedDBs.sat_math.length + separatedDBs.sat_rw.length).toLocaleString()}) • IELTS (${(separatedDBs.ielts_reading.length + separatedDBs.ielts_listening.length + separatedDBs.ielts_writing.length).toLocaleString()}) • CEFR (${separatedDBs.cefr.length}) • TOEFL (${separatedDBs.toefl.length})`,
                      `SAT (${(separatedDBs.sat_math.length + separatedDBs.sat_rw.length).toLocaleString()}) • IELTS (${(separatedDBs.ielts_reading.length + separatedDBs.ielts_listening.length + separatedDBs.ielts_writing.length).toLocaleString()}) • CEFR (${separatedDBs.cefr.length}) • TOEFL (${separatedDBs.toefl.length})`
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setShowPackageCatalog(true); }}
                  className="px-3.5 py-1.5 rounded-xl bg-white text-[#0E1E40] font-black text-xs hover:bg-cyan-300 transition-all cursor-pointer shrink-0"
                >
                  🗂️ {tx('6,200+ Testlarni Ochish / Tanlash', 'Открыть 6,200+ тестов', 'Browse All 6,200+ Tests')}
                </button>
              </div>
            )}

            {/* Permanent Question Count & Direct Clickable Navigator */}
            {(() => {
              const qCount = questions.length;
              const answeredCount = Object.keys(userAnswers).length;
              const flaggedCount = Object.values(flagged).filter(Boolean).length;
              const nextUnansweredIdx = questions.findIndex(
                (_, idx) => userAnswers[idx] === undefined || userAnswers[idx] === ''
              );
              const gridColsClass =
                qCount === 44
                  ? 'grid-cols-6 sm:grid-cols-11 xl:grid-cols-[repeat(22,minmax(0,1fr))]'
                  : qCount === 54
                  ? 'grid-cols-6 sm:grid-cols-9 xl:grid-cols-[repeat(18,minmax(0,1fr))]'
                  : qCount % 10 === 0 && qCount >= 20
                  ? 'grid-cols-5 sm:grid-cols-10 xl:grid-cols-[repeat(20,minmax(0,1fr))]'
                  : 'grid-cols-6 sm:grid-cols-10 md:grid-cols-12';

              return (
                <div className="col-span-1 lg:col-span-12 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 tabular-nums">
                        {tx('Jami:', 'Всего:', 'Total:')} {qCount}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 tabular-nums">
                        {tx('Bajarilgan:', 'Решено:', 'Answered:')} {answeredCount}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                        {tx('Qoldi:', 'Осталось:', 'Left:')} {Math.max(0, qCount - answeredCount)}
                      </span>
                      {flaggedCount > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 tabular-nums">
                          ⚑ {flaggedCount}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-cyan-600 inline-block" />
                        {tx('Joriy', 'Текущий', 'Current')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded bg-cyan-500/25 border border-cyan-500/60 inline-block" />
                        {tx('Belgilangan', 'Отвечен', 'Answered')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                        {tx('Bayroqcha', 'Флажок', 'Flagged')}
                      </span>
                      {nextUnansweredIdx !== -1 && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setCurrentIdx(nextUnansweredIdx);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500/15 hover:text-cyan-600 dark:hover:text-cyan-300 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold transition-colors cursor-pointer"
                        >
                          {tx("Bo'sh savolga →", 'К пропуску →', 'Next blank →')}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className={`grid ${gridColsClass} gap-1.5 max-h-36 overflow-y-auto p-0.5`}>
                    {questions.map((_, i) => {
                      const isAnswered = userAnswers[i] !== undefined && userAnswers[i] !== '';
                      const isCurrent = i === currentIdx;
                      const isFlagged = flagged[i];
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setCurrentIdx(i);
                          }}
                          aria-label={`${i + 1}-savolga o'tish`}
                          className={`w-full h-8 rounded-lg text-xs font-extrabold tabular-nums transition-all cursor-pointer relative flex items-center justify-center ${
                            isCurrent
                              ? 'bg-cyan-600 text-white ring-2 ring-cyan-400 ring-offset-1 dark:ring-offset-slate-900 shadow-sm z-10'
                              : isAnswered
                              ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/25'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {i + 1}
                          {isFlagged && (
                            <span className="w-2 h-2 rounded-full bg-amber-400 border border-white dark:border-slate-900 absolute -top-0.5 -right-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Left Column: Stimulus */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 h-full min-h-[440px] overflow-y-auto shadow-sm">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  {currentQ.section || 'Exam Section'}
                </span>
                <span className="font-mono text-slate-400">
                  {currentQ.module || `Savol ${currentIdx + 1} / ${questions.length}`}
                </span>
              </div>

              {currentQ.stimulus ? (
                <div className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                  {currentQ.stimulus}
                </div>
              ) : (
                <div className="text-sm text-slate-500 italic">
                  Ushbu savol mustaqil topshiriq hisoblanadi. O&apos;ng tomondagi topshiriqni o&apos;qib, to&apos;g&apos;ri variantni tanlang.
                </div>
              )}
            </div>

            {/* Right Column: Question & Multiple Choice */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl min-h-[440px]">
              <div>
                <div className="flex items-center justify-between mb-4 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Savol #{currentIdx + 1}
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-black">
                      🏆 ≤ 3 xato = +350 XP
                    </span>
                  </div>
                  
                  <button
                    onClick={toggleFlag}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      flagged[currentIdx]
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${flagged[currentIdx] ? 'fill-amber-400 text-amber-500' : ''}`} />
                    <span>{flagged[currentIdx] ? 'Belgilangan' : 'Mark for Review'}</span>
                  </button>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-6 leading-snug">
                  {currentQ.question}
                </h3>

                {Array.isArray(currentQ.options) && currentQ.options.length > 0 ? (
                  <div className="space-y-3 mb-8">
                    {currentQ.options.map((opt: any, optIdx: number) => {
                      const isChosen = userAnswers[currentIdx] === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectOption(optIdx)}
                          className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 ${
                            isChosen
                              ? 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-500 dark:border-cyan-400 text-slate-950 dark:text-white font-bold shadow-md shadow-cyan-500/10'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                              isChosen
                                ? 'bg-cyan-500 text-slate-950'
                                : 'bg-slate-200 dark:bg-slate-700/70 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="text-sm font-medium">{String(opt)}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mb-8 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <label className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block mb-2">
                      Javobingizni kiriting:
                    </label>
                    <input
                      type="text"
                      value={typeof userAnswers[currentIdx] === 'string' ? userAnswers[currentIdx] as string : gridInInput}
                      onChange={(e) => handleGridInSubmit(e.target.value)}
                      placeholder="Masalan: 8 yoki 4.75"
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-mono text-base focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                )}
              </div>

              {/* Navigation Footer */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    sound.playClick();
                    setCurrentIdx(Math.max(0, currentIdx - 1));
                  }}
                  disabled={currentIdx === 0}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-1.5 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {tx('Oldingisi', 'Назад', 'Previous')}
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setCurrentIdx(currentIdx + 1);
                    }}
                    className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-md shadow-cyan-500/20 flex items-center gap-1.5 transition-all"
                  >
                    {tx('Keyingisi', 'Далее', 'Next')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/30 flex items-center gap-1.5 transition-all"
                  >
                    <Check className="w-4 h-4" />
                    {tx('Imtihonni Yakunlash', 'Завершить экзамен', 'Submit Exam')}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function TestsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white font-mono text-sm">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span>Rasmiy Mock Imtihon Testi Yuklanmoqda...</span>
        </div>
      </div>
    }>
      <TestsPageContent />
    </Suspense>
  );
}
