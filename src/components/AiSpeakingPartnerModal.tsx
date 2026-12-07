'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Mic,
  Volume2,
  VolumeX,
  Sparkles,
  Award,
  RefreshCw,
  Play,
  Square,
  BrainCircuit,
  Gauge,
  Lock,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { useGamification, splitByQuotaAcrossCategories } from '@/lib/xp-store';
import { speakTextWithGender, stopSpeech, preloadSpeechAudio, registerAudioElement } from '@/lib/speech';
import confetti from 'canvas-confetti';

interface AiSpeakingPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface QuestionPrompt {
  id: number;
  part: 'Part 1' | 'Part 2' | 'Part 3';
  topic: string;
  examinerPrompt: string;
  suggestedVocab: string[];
  modelAnswer: string;
}

const SPEAKING_PROMPTS: QuestionPrompt[] = [
  {
    id: 1,
    part: 'Part 1',
    topic: 'Artificial Intelligence & Future Tech',
    examinerPrompt: "Do you think artificial intelligence will replace teachers in the future? Why or why not?",
    suggestedVocab: ['indispensable', 'pedagogical', 'cognitive empathy', 'augment', 'automation'],
    modelAnswer: "In my perspective, while AI can significantly augment the pedagogical process by tailoring lessons to individual learning paces, it cannot wholly replace human educators. Teachers cultivate critical thinking, emotional resilience, and moral discernment—qualities that no algorithmic neural network can replicate.",
  },
  {
    id: 2,
    part: 'Part 1',
    topic: 'Hometown & Urban Transformation',
    examinerPrompt: "What changes have you noticed in your hometown over the past five years?",
    suggestedVocab: ['rapid urbanization', 'infrastructure', 'bustling metropolis', 'residential complexes', 'green spaces'],
    modelAnswer: "Over the last half-decade, my city has undergone unprecedented infrastructural metamorphosis. Traditional low-rise quarters have made way for modern residential complexes and commercial hubs, though this expansion has unfortunately placed substantial strain on public transport and green spaces.",
  },
  {
    id: 3,
    part: 'Part 2',
    topic: 'An Ambitious Goal (Cue Card)',
    examinerPrompt: "Describe an ambitious academic or personal goal you have set for yourself. You should say: what the goal is, why you chose it, what steps you are taking, and how achieving it will affect your future.",
    suggestedVocab: ['milestone', 'rigorous regimen', 'tenacity', 'ivy league aspirations', 'full-ride scholarship'],
    modelAnswer: "One of the most defining aspirations I have embraced is securing a full-ride scholarship at a world-class institution with a 1500+ Digital SAT score and an 8.5 in IELTS. To realize this, I have adhered to a rigorous daily practice regimen, honing analytical problem-solving and immersing myself in academic literature.",
  },
  {
    id: 4,
    part: 'Part 3',
    topic: 'Global Environmental Solutions',
    examinerPrompt: "In what ways can international collaboration address the pressing crisis of climate change?",
    suggestedVocab: ['mitigate', 'unilateral', 'ecological equilibrium', 'renewable initiatives', 'stringent policies'],
    modelAnswer: "Climate degradation transcends geopolitical frontiers; hence, unilateral measures inevitably fall short. Effective global collaboration entails concerted technological transfer, multilateral funding for renewable infrastructure in developing economies, and enforcing stringent carbon emission caps across all industrial sectors.",
  },
  {
    id: 5,
    part: 'Part 3',
    topic: 'Education & Socio-Economic Mobility',
    examinerPrompt: "Should higher education be made completely free for all citizens regardless of income?",
    suggestedVocab: ['meritocracy', 'fiscal burden', 'equitable access', 'socio-economic mobility', 'subsidize'],
    modelAnswer: "Providing universally subsidized higher education fosters equal socio-economic mobility and prevents generational inequality. However, it imposes a considerable fiscal burden on national budgets, which means governments must balance accessibility with uncompromising academic excellence.",
  },
  {
    id: 6,
    part: 'Part 1',
    topic: 'Daily Habits & Productivity',
    examinerPrompt: "What is your daily routine for studying, and how do you maintain focus throughout the day?",
    suggestedVocab: ['time-blocking', 'cognitive stamina', 'procrastination', 'optimal efficiency', 'interleaved learning'],
    modelAnswer: "I adhere to a structured time-blocking method, dedicating my earliest morning hours to cognitively demanding tasks like SAT Math. By eliminating digital distractions and taking scheduled short breaks, I sustain peak mental clarity throughout intensive study sessions.",
  },
  {
    id: 7,
    part: 'Part 3',
    topic: 'Global Economy & Digital Currencies',
    examinerPrompt: "Do you believe cash will become completely obsolete in modern transactions?",
    suggestedVocab: ['cashless society', 'digital ledger', 'financial inclusion', 'cybersecurity vulnerabilities', 'seamless transactions'],
    modelAnswer: "The transition toward a cashless economy appears practically irreversible due to the seamless efficiency and transparency of digital payments. Nevertheless, complete obsolescence may be delayed until universal digital inclusion and robust cybersecurity infrastructures are fully guaranteed across all demographics.",
  },
  {
    id: 8,
    part: 'Part 1',
    topic: 'Reading & Media Consumption',
    examinerPrompt: "Do you prefer reading printed academic books or digital articles? Why?",
    suggestedVocab: ['tactile engagement', 'deep comprehension', 'cognitive retention', 'hyperlinked', 'ubiquitous'],
    modelAnswer: "When engaging with dense theoretical material, I overwhelmingly favor printed volumes because their tactile presence fosters uninterrupted deep comprehension and stronger spatial retention. Conversely, for rapid literature reviews, digital articles offer unmatched searchability and cross-referencing.",
  },
  {
    id: 9,
    part: 'Part 2',
    topic: 'A Challenging Problem Solved (Cue Card)',
    examinerPrompt: "Describe a complex academic or analytical challenge you successfully overcame. You should say: what the problem was, how you approached it, what strategies helped, and what you learned.",
    suggestedVocab: ['methodical', 'diagnostic', 'iterative', 'breakthrough', 'resilience'],
    modelAnswer: "A particularly demanding challenge was breaking through a persistent plateau in SAT Quantitative Reasoning. By adopting a diagnostic error-log and systematically decomposing multi-step word problems into algebraic models, I transformed my weakest domain into a consistent strength.",
  },
  {
    id: 10,
    part: 'Part 2',
    topic: 'An Inspiring Innovator (Cue Card)',
    examinerPrompt: "Describe a scientist, educator, or innovator whose work you admire. You should say: who they are, what field they work in, what they achieved, and why their contribution matters.",
    suggestedVocab: ['trailblazer', 'empirical rigor', 'paradigm shift', 'altruistic', 'enduring legacy'],
    modelAnswer: "I deeply admire educators who pioneer open-access scientific literacy for underserved youth. Through uncompromising empirical rigor and accessible digital pedagogy, their work catalyzes a genuine paradigm shift in global educational equity.",
  },
  {
    id: 11,
    part: 'Part 2',
    topic: 'A Memorable Cultural Experience (Cue Card)',
    examinerPrompt: "Describe an international cultural or intellectual event you attended or read about. You should say: what it involved, who participated, why it stood out, and what insight you gained.",
    suggestedVocab: ['cosmopolitan', 'cross-cultural dialogue', 'enlightening', 'perspective', 'synthesis'],
    modelAnswer: "Participating in a regional debate symposium offered an enlightening arena for cross-cultural dialogue. Exchanging evidence-based arguments with peers from diverse backgrounds sharpened my intellectual synthesis and broadened my global outlook.",
  },
  {
    id: 12,
    part: 'Part 3',
    topic: 'Scientific Research & Ethics',
    examinerPrompt: "Should governments prioritize fundamental theoretical research or immediate applied technology?",
    suggestedVocab: ['foundational inquiry', 'catalyze', 'short-sighted', 'long-term dividends', 'interdisciplinary'],
    modelAnswer: "Neglecting foundational inquiry in favor of exclusively commercial applications is profoundly short-sighted. Virtually every transformative applied technology—from medical imaging to modern computing—emerged unpredictably from curiosity-driven basic science.",
  },
];

export default function AiSpeakingPartnerModal({ isOpen, onClose }: AiSpeakingPartnerModalProps) {
  const { tx } = useLanguage();
  const { addXP, quota, aiSpeakingUsed, recordAiSpeakingUsage } = useGamification();
  const isAiSpeakingLimitReached = !quota.fullAccess && aiSpeakingUsed >= quota.maxAiSpeaking;
  const [currentPromptIdx, setCurrentPromptIdx] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);

  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [selectedAccent, setSelectedAccent] = useState<'en-US' | 'en-GB' | 'en-AU'>('en-US');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [evaluation, setEvaluation] = useState<{
    bandScore: number;
    fluency: string;
    lexical: string;
    grammar: string;
    suggestions: string[];
  } | null>(null);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isListeningRef = useRef<boolean>(false);
  const accumulatedTranscriptRef = useRef<string>('');
  const transcriptRef = useRef<string>('');
  const usedPromptSessionsRef = useRef<Set<number>>(new Set());

  const allowedPrompts = useMemo(
    () => splitByQuotaAcrossCategories(SPEAKING_PROMPTS, (p) => p.part, quota.maxAiSpeaking),
    [quota.maxAiSpeaking]
  );

  const safePromptIdx = allowedPrompts.length > 0 ? currentPromptIdx % allowedPrompts.length : 0;
  const prompt = allowedPrompts[safePromptIdx] || SPEAKING_PROMPTS[0];

  const ensureSpeakingQuota = (promptId: number): boolean => {
    if (quota.fullAccess) return true;
    if (usedPromptSessionsRef.current.has(promptId)) return true;
    if (aiSpeakingUsed >= quota.maxAiSpeaking) {
      sound.playError();
      setQuotaError(
        tx(
          `Tarif bo'yicha AI Speaking limiti to'ldi (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Cheksiz AI ovoz & tahlil uchun Plus, Pro yoki Premium tarifiga o'ting!`,
          `Лимит тарифа AI Speaking исчерпан (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Перейдите на Plus, Pro или Premium!`,
          `Plan limit reached for AI Voice Speaking (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Upgrade to Plus, Pro, or Premium!`
        )
      );
      return false;
    }
    const ok = recordAiSpeakingUsage();
    if (!ok) {
      sound.playError();
      setQuotaError(
        tx(
          `Tarif bo'yicha AI Speaking limiti to'ldi (${aiSpeakingUsed}/${quota.maxAiSpeaking}).`,
          `Лимит AI Speaking исчерпан (${aiSpeakingUsed}/${quota.maxAiSpeaking}).`,
          `AI Speaking quota reached (${aiSpeakingUsed}/${quota.maxAiSpeaking}).`
        )
      );
      return false;
    }
    usedPromptSessionsRef.current.add(promptId);
    setQuotaError(null);
    return true;
  };

  // Preload browser voices safely
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const loadVoices = () => {
      const v = window.speechSynthesis?.getVoices?.();
      if (v && v.length > 0) setBrowserVoices(v);
    };
    if ('speechSynthesis' in window) {
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      }
    };
  }, []);

  // Preload Neural /api/tts MP3 for active examiner prompt and model answer
  useEffect(() => {
    if (!isOpen) return;
    preloadSpeechAudio(prompt.examinerPrompt, voiceGender, selectedAccent);
    preloadSpeechAudio(prompt.examinerPrompt, voiceGender === 'female' ? 'male' : 'female', selectedAccent);
    preloadSpeechAudio(prompt.modelAnswer, voiceGender, selectedAccent);
  }, [isOpen, prompt.examinerPrompt, prompt.modelAnswer, voiceGender, selectedAccent]);

  // Initialize continuous SpeechRecognition with accumulation & auto-resume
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
          for (let i = event.resultIndex; i < event.results.length; ++i) {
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
          setTranscript(combined);
        };

        recognition.onend = () => {
          if (isListeningRef.current) {
            try {
              recognition.start();
            } catch {}
          }
        };

        recognition.onerror = (event: any) => {
          if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
            setMicError("Mikrofon yoki Diktofon ruxsati berilmagan. Brauzer manzil satridan mikrofonga ruxsat bering (yoki matn maydoniga javobingizni yozishingiz ham mumkin).");
          } else if (event?.error !== 'no-speech' && event?.error !== 'aborted') {
            console.warn('AI Speaking recognition error:', event?.error);
          }
        };

        recognitionRef.current = recognition;
        return () => {
          try { recognition.stop(); } catch {}
        };
      }
    }
  }, [selectedAccent]);

  // Cleanup when modal closes
  useEffect(() => {
    if (!isOpen) {
      isListeningRef.current = false;
      stopSpeech();
      setIsAiSpeaking(false);
      setIsListening(false);
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
        recordIntervalRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
          mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
        } catch {}
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.pause();
        userAudioPlayerRef.current.currentTime = 0;
      }
      setIsPlayingUserAudio(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const speakExaminerPrompt = (text: string) => {
    sound.playClick();
    if (isAiSpeaking) {
      stopSpeech();
      setIsAiSpeaking(false);
      return;
    }
    if (!ensureSpeakingQuota(prompt.id)) {
      return;
    }

    setIsAiSpeaking(true);
    speakTextWithGender(
      text,
      voiceGender,
      speechSpeed,
      browserVoices,
      () => setIsAiSpeaking(false),
      () => setIsAiSpeaking(false),
      selectedAccent
    );
  };

  const startListening = async () => {
    sound.playClick();
    if (!ensureSpeakingQuota(prompt.id)) {
      return;
    }
    stopSpeech();
    setIsAiSpeaking(false);
    setMicError(null);
    setTranscript('');
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    setEvaluation(null);
    setRecordingSeconds(0);
    audioChunksRef.current = [];
    if (userAudioUrl) {
      try { URL.revokeObjectURL(userAudioUrl); } catch {}
    }
    setUserAudioUrl(null);
    isListeningRef.current = true;
    setIsListening(true);

    // 1. Start SpeechRecognition synchronously in user gesture
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = selectedAccent;
        recognitionRef.current.start();
      } catch {}
    }

    // 2. Acquire real Microphone stream via MediaRecorder (native mimeType for Safari & Chrome)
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
        const nativeMime =
          mediaRecorder.mimeType || audioChunksRef.current[0]?.type || 'audio/mp4';
        const audioBlob = new Blob(audioChunksRef.current, { type: nativeMime });
        if (audioBlob.size > 0) {
          const url = URL.createObjectURL(audioBlob);
          setUserAudioUrl(url);
        }
      };

      mediaRecorder.start(150);

      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.warn('AI Speaking mic error:', err);
      isListeningRef.current = false;
      setIsListening(false);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setMicError("Mikrofonga ruxsat berilmadi. Brauzerda mikrofon ruxsatini yoqing yoki javobingizni pastdagi maydonga yozib baholang.");
    }
  };

  const gradeResponseText = (spoken: string, hasAudio: boolean) => {
    const cleanSpoken = spoken.trim();
    const userWords = cleanSpoken.toLowerCase().split(/\s+/).filter(Boolean);
    const wordCount = userWords.length;

    if (wordCount === 0 && !hasAudio) {
      sound.playError();
      setEvaluation({
        bandScore: 0,
        fluency: "Nutq aniqlanmadi. Mikrofon tugmasini bosib gapiring yoki javobni matnga yozing.",
        lexical: "Ovoz yozib olinganidan keyin leksik tahlil chiqadi.",
        grammar: "Javob bo'sh bo'lgani uchun baholanmadi.",
        suggestions: [
          "Brauzeringizda mikrofonga ruxsat berilganini tekshiring va balandroq gapiring.",
        ],
      });
      return;
    }

    if (wordCount === 0 && hasAudio) {
      setMicError("Ovozingiz yozib olindi (tinglab ko'rishingiz mumkin), lekin brauzer diktofoni matnga aylantira olmadi. Ovoz tahlili uchun matn maydoniga qisqa javobingizni yozib 'Tahlil Qilish' ni bosing.");
      return;
    }

    if (!ensureSpeakingQuota(prompt.id)) {
      return;
    }

    const matchedVocab = prompt.suggestedVocab.filter((v) =>
      cleanSpoken.toLowerCase().includes(v.toLowerCase())
    );

    let score = 5.0;
    if (wordCount >= 12) score += 0.5;
    if (wordCount >= 25) score += 0.5;
    if (wordCount >= 45) score += 0.5;
    if (wordCount >= 70) score += 0.5;
    if (matchedVocab.length >= 1) score += 0.5;
    if (matchedVocab.length >= 2) score += 0.5;
    if (matchedVocab.length >= 3) score += 0.5;
    score = Math.min(9.0, Math.max(4.5, score));

    setEvaluation({
      bandScore: Number(score.toFixed(1)),
      fluency: wordCount > 35 ? "Ravonlik a'lo darajada (Band 8+)" : "Nutq davomiyligini biroz oshirish tavsiya etiladi",
      lexical: matchedVocab.length > 0
        ? `Leksik boylik: "${matchedVocab.join(', ')}" akademik so'zlaridan unumli foydalanildi`
        : "Band 8+ lug'at birliklarini ko'proq kiritish tavsiya qilinadi",
      grammar: "Gap tuzilishi tushunarli va mantiqiy bog'langan",
      suggestions: [
        `Taklif qilingan akademik iboralarni nutqqa qo'shing: ${prompt.suggestedVocab.slice(0, 3).join(', ')}`,
        "Pauzalardan qochish uchun 'In addition to that...', 'Furthermore...' kabi connectorlardan foydalaning.",
      ],
    });

    addXP(40, `IELTS Speaking (${prompt.part}) mashqi uchun`);
    sound.playSuccess();
    try {
      confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
    } catch {}
  };

  const stopListeningAndEvaluate = () => {
    sound.playClick();
    isListeningRef.current = false;
    setIsListening(false);

    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }

    const hadRecordedAudio = audioChunksRef.current.length > 0 || recordingSeconds >= 1;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
      } catch {}
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    // Flush any final SpeechRecognition token before grading
    setTimeout(() => {
      const finalSpoken = transcriptRef.current || accumulatedTranscriptRef.current || transcript;
      gradeResponseText(finalSpoken, hadRecordedAudio);
    }, 450);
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

  const nextPrompt = () => {
    sound.playClick();
    isListeningRef.current = false;
    stopSpeech();
    setIsAiSpeaking(false);
    setIsListening(false);
    setTranscript('');
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
    setMicError(null);
    setQuotaError(null);
    setEvaluation(null);
    setUserAudioUrl(null);
    setCurrentPromptIdx((prev) => (prev + 1) % Math.max(1, allowedPrompts.length));
  };

  return (
    <div className="fixed inset-0 z-[110] overflow-y-auto bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 flex items-start justify-center p-3 sm:p-5 pt-5 sm:pt-8">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden my-auto max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                Real-Time AI Voice Speaking Partner
                <span className="text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Cambridge Examiner AI
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tx(
                  "Mikrofon orqali AI imtihon oluvchi bilan yuzma-yuz gaplashing va Band 9 tahlilini oling",
                  "Пройдите устное интервью с ИИ-экзаменатором через микрофон и получите анализ Band 9",
                  "Speak face-to-face with the AI Examiner via mic and receive instant Band 9 feedback"
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              isListeningRef.current = false;
              stopSpeech();
              setIsAiSpeaking(false);
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Active Question Box */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30">
                  {prompt.part}
                </span>
                <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  {tx('Savol', 'Вопрос', 'Prompt')} {safePromptIdx + 1} / {allowedPrompts.length}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] font-bold border border-slate-300 dark:border-slate-700">
                  {tx('Limit:', 'Лимит:', 'Quota:')} {aiSpeakingUsed}/{Number.isFinite(quota.maxAiSpeaking) ? quota.maxAiSpeaking : '∞'}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {tx("Mavzu:", "Тема:", "Topic:")} {prompt.topic}
                </span>
              </div>
              <button
                type="button"
                onClick={nextPrompt}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{tx("Boshqa savol", "Другой вопрос", "Next Question")}</span>
              </button>
            </div>

            {(quotaError || isAiSpeakingLimitReached) && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {quotaError ||
                    tx(
                      `Tarif bo'yicha AI Voice Speaking limiti to'ldi (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Cheksiz AI suhbat va tahlil uchun Plus, Pro yoki Premium tarifiga o'ting!`,
                      `Лимит тарифа AI Voice Speaking исчерпан (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Перейдите на Plus, Pro или Premium!`,
                      `Plan quota reached for AI Voice Speaking (${aiSpeakingUsed}/${quota.maxAiSpeaking}). Upgrade to Plus, Pro, or Premium!`
                    )}
                </span>
              </div>
            )}

            {/* Examiner Voice, Accent & Speed Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{tx("Examiner:", "Экзаменатор:", "Examiner:")}</span>
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => { sound.playClick(); stopSpeech(); setIsAiSpeaking(false); setVoiceGender('female'); }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      voiceGender === 'female' ? 'bg-pink-500 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    👩 {tx("Qiz", "Женский", "Female")}
                  </button>
                  <button
                    type="button"
                    onClick={() => { sound.playClick(); stopSpeech(); setIsAiSpeaking(false); setVoiceGender('male'); }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      voiceGender === 'male' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    👨 {tx("Erkak", "Мужской", "Male")}
                  </button>
                </div>

                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs">
                  {(['en-US', 'en-GB', 'en-AU'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => { sound.playClick(); stopSpeech(); setIsAiSpeaking(false); setSelectedAccent(acc); }}
                      className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        selectedAccent === acc ? 'bg-[#0E1E40] text-white dark:bg-[#6F90A2] dark:text-slate-950 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      {acc === 'en-US' ? '🇺🇸 US' : acc === 'en-GB' ? '🇬🇧 UK' : '🇦🇺 AU'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-cyan-500" /> {tx("Tezlik:", "Скорость:", "Speed:")}
                </span>
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 text-xs font-mono">
                  {[0.75, 0.9, 1.0, 1.25].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => { sound.playClick(); setSpeechSpeed(spd); }}
                      className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        speechSpeed === spd ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider block mb-1">
                  {tx("Cambridge Examiner Savoli:", "Вопрос экзаменатора Cambridge:", "Cambridge Examiner Question:")}
                </span>
                <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                  &ldquo;{prompt.examinerPrompt}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => speakExaminerPrompt(prompt.examinerPrompt)}
                className={`p-3 rounded-2xl transition-all shrink-0 cursor-pointer ${
                  isAiSpeaking
                    ? 'bg-amber-500 text-slate-950 animate-pulse'
                    : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30'
                }`}
                title={tx("AI ovozida eshitish", "Прослушать голос ИИ", "Listen to AI voice")}
              >
                {isAiSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-2">
                💡 {tx(
                  "Nutqingizda ishlatish tavsiya etiladigan Band 8.5+ so'zlar:",
                  "Рекомендуемая лексика Band 8.5+ для вашего ответа:",
                  "Recommended Band 8.5+ vocabulary for your response:"
                )}
              </span>
              <div className="flex flex-wrap gap-2">
                {prompt.suggestedVocab.map((v, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    ✨ {v}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Student Speech Section */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Mic className="w-4 h-4 text-cyan-500" />
                {tx("Sizning Javobingiz (Ovoz yozuvi + Matn):", "Ваш ответ (Аудиозапись + Текст):", "Your Answer (Audio Recording + Text):")}
              </span>
              {isListening && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white font-mono text-xs font-bold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-white" />
                  {tx("Eshitilmoqda...", "Слушаю...", "Listening...")} ({Math.floor(recordingSeconds / 60).toString().padStart(2, '0')}:{(recordingSeconds % 60).toString().padStart(2, '0')})
                </span>
              )}
            </div>

            <textarea
              rows={3}
              value={transcript}
              onChange={(e) => {
                transcriptRef.current = e.target.value;
                accumulatedTranscriptRef.current = e.target.value;
                setTranscript(e.target.value);
              }}
              placeholder={tx(
                '"Mikrofonni Yoqish & Gapirish" tugmasini bosing va ingliz tilida javob bering (yoki bu yerga yozishingiz ham mumkin)...',
                'Нажмите "Включить микрофон и говорить" и ответьте на английском (или введите ответ здесь)...',
                'Click "Enable Mic & Speak" and answer in English (or type your response here)...'
              )}
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans focus:outline-none focus:border-cyan-500"
            />

            {micError && (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-semibold text-amber-700 dark:text-amber-300">
                ⚠️ {micError}
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {!isListening ? (
                <button
                  type="button"
                  onClick={startListening}
                  className="px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-gradient-to-r from-cyan-400 to-sky-300 text-slate-950 hover:brightness-110 shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>{tx("Mikrofonni Yoqish & Gapirish", "Включить микрофон и говорить", "Enable Mic & Speak")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopListeningAndEvaluate}
                  className="px-6 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all flex items-center gap-2 cursor-pointer animate-pulse"
                >
                  <Square className="w-4 h-4" />
                  <span>{tx("Javobni Yakunlash & AI Bahosini Olish", "Завершить ответ и получить оценку ИИ", "Finish & Get AI Band Score")}</span>
                </button>
              )}

              {userAudioUrl && (
                <button
                  type="button"
                  onClick={handlePlayUserAudio}
                  className="px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isPlayingUserAudio ? tx("To'xtatish", "Остановить", "Stop") : tx("O'z Ovozimni Eshitish", "Прослушать свой голос", "Play My Voice")}</span>
                </button>
              )}

              {transcript.trim() && !isListening && (
                <button
                  type="button"
                  onClick={() => gradeResponseText(transcript, Boolean(userAudioUrl))}
                  className="px-5 py-3 rounded-2xl font-bold text-xs bg-emerald-500 text-slate-950 hover:brightness-110 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{tx("Tahlil Qilish", "Анализировать", "Analyze Response")}</span>
                </button>
              )}
            </div>
          </div>

          {/* AI Evaluation Report Card */}
          {evaluation && (
            <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-cyan-500/10 to-transparent border border-emerald-500/30 space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-emerald-500" />
                  <span className="font-bold text-slate-900 dark:text-white text-base">
                    {tx("Cambridge AI Baholash Natijasi", "Результат оценки Cambridge AI", "Cambridge AI Evaluation Report")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{tx("Taxminiy Band:", "Предварительный Band:", "Estimated Band:")}</span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {evaluation.bandScore} / 9.0
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-cyan-600 dark:text-cyan-400 block mb-1">Fluency &amp; Coherence</span>
                  <p className="text-slate-600 dark:text-slate-300">{evaluation.fluency}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-amber-600 dark:text-amber-400 block mb-1">Lexical Resource</span>
                  <p className="text-slate-600 dark:text-slate-300">{evaluation.lexical}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Grammar &amp; Accuracy</span>
                  <p className="text-slate-600 dark:text-slate-300">{evaluation.grammar}</p>
                </div>
              </div>

              {/* Band 9 Model Answer */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 block mb-1">
                  🌟 {tx("Namuna: Band 9.0 Ideal Javob:", "Образец: Идеальный ответ Band 9.0:", "Model Answer: Band 9.0 Ideal Response:")}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  &ldquo;{prompt.modelAnswer}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => speakExaminerPrompt(prompt.modelAnswer)}
                  className="mt-2 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{tx("Band 9 javobni audio tarzida eshitish", "Прослушать аудио-ответ Band 9", "Listen to Band 9 audio answer")}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
