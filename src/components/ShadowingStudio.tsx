'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Headphones,
  Play,
  Pause,
  Volume2,
  Sparkles,
  Check,
  Mic,
  MicOff,
  Gauge,
  Award,
  Clapperboard,
  GraduationCap,
  Sparkle,
  Film,
} from 'lucide-react';
import { SHADOWING_PHRASES_2026, ShadowingPhrase } from '@/data/shadowing';
import { sound } from '@/lib/sound';
import { speakTextWithGender, stopSpeech, preloadSpeechAudio } from '@/lib/speech';
import { useGamification } from '@/lib/xp-store';
import confetti from 'canvas-confetti';

const CARTOON_LIST = [
  { id: 'all_cartoons', name: 'Barcha Multfilmlar', emoji: '🌟', count: 200 },
  { id: 'movie_hotel_transylvania', name: 'Hotel Transylvania', emoji: '🧛', count: 10 },
  { id: 'movie_kung_fu_panda', name: 'Kung Fu Panda', emoji: '🐼', count: 10 },
  { id: 'movie_lion_king', name: 'The Lion King', emoji: '🦁', count: 10 },
  { id: 'movie_shrek', name: 'Shrek', emoji: '🧅', count: 10 },
  { id: 'movie_toy_story', name: 'Toy Story', emoji: '🚀', count: 10 },
  { id: 'movie_finding_nemo', name: 'Finding Nemo', emoji: '🐠', count: 10 },
  { id: 'movie_zootopia', name: 'Zootopia', emoji: '🐰', count: 10 },
  { id: 'movie_despicable_me', name: 'Despicable Me', emoji: '🍌', count: 10 },
  { id: 'movie_inside_out', name: 'Inside Out', emoji: '🧠', count: 10 },
  { id: 'movie_spider_verse', name: 'Spider-Verse', emoji: '🕷️', count: 10 },
  { id: 'movie_up', name: 'Up', emoji: '🎈', count: 10 },
  { id: 'movie_coco', name: 'Coco', emoji: '🎸', count: 10 },
  { id: 'movie_moana', name: 'Moana', emoji: '🌊', count: 10 },
  { id: 'movie_frozen', name: 'Frozen', emoji: '❄️', count: 10 },
  { id: 'movie_ratatouille', name: 'Ratatouille', emoji: '🐀', count: 10 },
  { id: 'movie_how_to_train_your_dragon', name: 'How to Train Dragon', emoji: '🐉', count: 10 },
  { id: 'movie_madagascar', name: 'Madagascar', emoji: '🐧', count: 10 },
  { id: 'movie_monsters_inc', name: 'Monsters, Inc.', emoji: '🚪', count: 10 },
  { id: 'movie_cars', name: 'Cars', emoji: '⚡', count: 10 },
  { id: 'movie_the_incredibles', name: 'The Incredibles', emoji: '🦸', count: 10 },
];

const ACADEMIC_CATEGORIES = [
  { id: 'all_academic', label: 'Barcha Mavzular (110)', emoji: '📚' },
  { id: 'ielts_tech', label: 'Texnologiya & AI', emoji: '🤖' },
  { id: 'ielts_env', label: 'Ekologiya & Iqlim', emoji: '🌿' },
  { id: 'ielts_soc', label: 'Jamiyat & Madaniyat', emoji: '👥' },
  { id: 'ielts_edu', label: 'Ta\'lim & Rivojlanish', emoji: '📖' },
  { id: 'ielts_econ', label: 'Iqtisodiyot & Biznes', emoji: '💼' },
  { id: 'ielts_health', label: 'Salomatlik & Tibbiyot', emoji: '🩺' },
  { id: 'ielts_arts', label: 'San\'at & Falsafa', emoji: '🎨' },
];

export const CARTOON_VIDEOS: Record<string, {
  youtubeId: string;
  movie: string;
  character: string;
  scene: string;
  emoji: string;
}> = {
  movie_hotel_transylvania: {
    youtubeId: '1GhUf99PgL4',
    movie: 'Hotel Transylvania',
    character: 'Graf Drakula & Dennis',
    scene: 'Dennis beshigi va alla aytish sahnasi',
    emoji: '🧛',
  },
  movie_kung_fu_panda: {
    youtubeId: '3zciPWQnZN4',
    movie: 'Kung Fu Panda',
    character: 'Master Oogway & Po',
    scene: 'Shaftoli daraxti ostida pand-nasihat',
    emoji: '🐼',
  },
  movie_lion_king: {
    youtubeId: '8CXA8PyNkmc',
    movie: 'The Lion King',
    character: 'Simba, Timon & Pumbaa',
    scene: 'Hakuna Matata va qirollik sahnasi',
    emoji: '🦁',
  },
  movie_shrek: {
    youtubeId: 'aJQmVZSAqlc',
    movie: 'Shrek',
    character: 'Shrek & Donkey',
    scene: '"Ogres are like onions" chuqur suhbati',
    emoji: '🧅',
  },
  movie_toy_story: {
    youtubeId: 'sEQoOjj7j4o',
    movie: 'Toy Story',
    character: 'Buzz Lightyear & Woody',
    scene: '"To infinity and beyond!" parvoz sahnasi',
    emoji: '🚀',
  },
  movie_finding_nemo: {
    youtubeId: 'y9FGsJ3PYVw',
    movie: 'Finding Nemo',
    character: 'Dory & Marlin',
    scene: '"Just keep swimming" dengiz sahnasi',
    emoji: '🐠',
  },
  movie_zootopia: {
    youtubeId: 'e2nKlSqB5a0',
    movie: 'Zootopia',
    character: 'Flash & Judy Hopps',
    scene: 'Flash the Sloth mashhur DMV sahnasi',
    emoji: '🐰',
  },
  movie_despicable_me: {
    youtubeId: '5-MI0rO8EH0',
    movie: 'Despicable Me',
    character: 'Gru, Minions & Agnes',
    scene: '"It\'s so fluffy I\'m gonna die!" sahnasi',
    emoji: '🍌',
  },
  movie_inside_out: {
    youtubeId: 'nEUzQ7yL9A0',
    movie: 'Inside Out',
    character: 'Joy & Sadness',
    scene: 'Quvonch va G\'amginlik boshqaruv markazida',
    emoji: '🧠',
  },
  movie_spider_verse: {
    youtubeId: 'OO9aM_xdXrs',
    movie: 'Spider-Verse',
    character: 'Miles Morales',
    scene: '"Leap of Faith" afsonaviy sakrash sahnasi',
    emoji: '🕷️',
  },
  movie_up: {
    youtubeId: 'NsaKCSd8j60',
    movie: 'Up',
    character: 'Carl & Russell',
    scene: 'Sharli uyning osmonga parvozi',
    emoji: '🎈',
  },
  movie_coco: {
    youtubeId: 'xYUw8ESMXoc',
    movie: 'Coco',
    character: 'Miguel & Héctor',
    scene: '"Remember Me" gitarada jonli ijrosi',
    emoji: '🎸',
  },
  movie_moana: {
    youtubeId: 'zIzI9Ruf58k',
    movie: 'Moana',
    character: 'Moana & Maui',
    scene: 'Maui: "You\'re Welcome" sehrli raqsi',
    emoji: '🌊',
  },
  movie_frozen: {
    youtubeId: 'L0MK7qz13bU',
    movie: 'Frozen',
    character: 'Elsa & Anna',
    scene: 'Elsa: Muz saroyi va "Let It Go" sahnasi',
    emoji: '❄️',
  },
  movie_ratatouille: {
    youtubeId: '5m7SGjJo7c4',
    movie: 'Ratatouille',
    character: 'Remy & Linguini',
    scene: 'Anton Ego taom tatish va bolalikka qaytish',
    emoji: '🐀',
  },
  movie_how_to_train_your_dragon: {
    youtubeId: 'I5JHOYmfPpo',
    movie: 'How to Train Dragon',
    character: 'Hiccup & Toothless',
    scene: 'Toothless bilan birinchi do\'stlik sahnasi',
    emoji: '🐉',
  },
  movie_madagascar: {
    youtubeId: 'VxktuTHTTaA',
    movie: 'Madagascar',
    character: 'Skipper & Pingvinlar',
    scene: '"Just smile and wave, boys!" kema boshqaruvi',
    emoji: '🐧',
  },
  movie_monsters_inc: {
    youtubeId: 'z286f9gAGvE',
    movie: 'Monsters, Inc.',
    character: 'Sulley & Mike Wazowski',
    scene: '"Put that thing back where it came from"',
    emoji: '🚪',
  },
  movie_cars: {
    youtubeId: 'gBrqCCVtsYU',
    movie: 'Cars',
    character: 'Lightning McQueen',
    scene: '"Life is a Highway" shosse poygasi',
    emoji: '⚡',
  },
  movie_the_incredibles: {
    youtubeId: 'YL3w73MAuIM',
    movie: 'The Incredibles',
    character: 'Edna Mode & Bob Parr',
    scene: '"No capes!" super qahramon kostyumlari',
    emoji: '🦸',
  },
};

export const ACADEMIC_VIDEOS: Record<string, {
  youtubeId: string;
  movie: string;
  character: string;
  scene: string;
  emoji: string;
}> = {
  ielts_tech: {
    youtubeId: 'UF8uR6Z6KLc',
    movie: 'Steve Jobs Stanford Nutqi & Texnologiya',
    character: 'Steve Jobs',
    scene: 'Stay Hungry, Stay Foolish & Innovatsiya',
    emoji: '💻',
  },
  ielts_env: {
    youtubeId: 'B-nEYsyRlYo',
    movie: 'Sayyoramiz & Tabiat (BBC Earth)',
    character: 'Sir David Attenborough',
    scene: 'Tabiatni asrash va global ekologiya',
    emoji: '🌿',
  },
  ielts_soc: {
    youtubeId: 'vP4iY1TtS3s',
    movie: 'Jamiyat, Adolat & Tarix',
    character: 'Martin Luther King',
    scene: '"I Have a Dream" tenglik nutqi',
    emoji: '👥',
  },
  ielts_edu: {
    youtubeId: 'iG9CE55wbtY',
    movie: 'Ta\'lim & Ijodkorlik (TED)',
    character: 'Sir Ken Robinson',
    scene: 'Maktablar va ijodkorlikning kuchi',
    emoji: '🎓',
  },
  ielts_econ: {
    youtubeId: 'PHe0bXAIuk0',
    movie: 'Iqtisodiyot Qanday Ishlaydi',
    character: 'Ray Dalio',
    scene: 'Global moliya va iqtisodiy sikllar',
    emoji: '📈',
  },
  ielts_health: {
    youtubeId: '5MuIMqhT8DM',
    movie: 'Salomatlik & Uyqu Sirlari (TED)',
    character: 'Dr. Matthew Walker',
    scene: 'Miya faoliyati va inson salomatligi',
    emoji: '🧠',
  },
  ielts_arts: {
    youtubeId: 'plWexCID-kA',
    movie: 'San\'at & Ijod (Make Good Art)',
    character: 'Neil Gaiman',
    scene: '"Make Good Art" ilhomlantiruvchi nutqi',
    emoji: '🎨',
  },
};

export const PHRASE_CUSTOM_VIDEOS: Record<number, { youtubeId: string; scene?: string; start?: number; end?: number }> = {
  111: { youtubeId: '1GhUf99PgL4', scene: 'Dennis beshigi va alla aytish sahnasi', start: 6, end: 17 },
  112: { youtubeId: '1GhUf99PgL4', scene: 'Dennis beshigi va alla aytish sahnasi', start: 10, end: 18 },
  113: { youtubeId: 'lFhx6LKftws', scene: 'Dennisga uchishni o\'rgatish', start: 18, end: 27 },
  114: { youtubeId: 'gpkncObsNqY', scene: 'Mehmonxona tomida dadasi bilan suhbat', start: 10, end: 20 },
  121: { youtubeId: '3zciPWQnZN4', scene: 'Shaftoli daraxti ostida pand-nasihat', start: 10, end: 22 },
  122: { youtubeId: 'MiE4UI5mfaA', scene: 'Ajdar Jangchisi etib tayinlanganda', start: 12, end: 22 },
  126: { youtubeId: 'MiE4UI5mfaA', scene: 'Pelmenlar uchun kurash', start: 14, end: 25 },
  131: { youtubeId: '8CXA8PyNkmc', scene: 'Hakuna Matata', start: 20, end: 32 },
  132: { youtubeId: '8CXA8PyNkmc', scene: 'Hakuna Matata', start: 22, end: 32 },
  141: { youtubeId: 'aJQmVZSAqlc', scene: 'Ogres are like onions', start: 22, end: 34 },
  142: { youtubeId: 'aJQmVZSAqlc', scene: 'Botqoqlikni himoya qilish', start: 15, end: 26 },
  151: { youtubeId: 'sEQoOjj7j4o', scene: 'To infinity and beyond', start: 12, end: 22 },
  161: { youtubeId: 'y9FGsJ3PYVw', scene: 'Just keep swimming', start: 8, end: 18 },
  171: { youtubeId: 'e2nKlSqB5a0', scene: 'Flash DMV sahnasi', start: 15, end: 28 },
  181: { youtubeId: '5-MI0rO8EH0', scene: 'It\'s so fluffy', start: 10, end: 20 },
  191: { youtubeId: 'nEUzQ7yL9A0', scene: 'Joy & Sadness', start: 14, end: 25 },
  201: { youtubeId: 'OO9aM_xdXrs', scene: 'Leap of faith', start: 25, end: 38 },
  211: { youtubeId: 'NsaKCSd8j60', scene: 'Married life', start: 15, end: 28 },
  221: { youtubeId: 'xYUw8ESMXoc', scene: 'Remember Me', start: 10, end: 22 },
  231: { youtubeId: 'zIzI9Ruf58k', scene: 'You\'re Welcome', start: 20, end: 32 },
  241: { youtubeId: 'L0MK7qz13bU', scene: 'Let it go', start: 18, end: 30 },
  251: { youtubeId: '5m7SGjJo7c4', scene: 'Anton Ego tasting', start: 12, end: 25 },
  261: { youtubeId: 'I5JHOYmfPpo', scene: 'Forbidden friendship', start: 10, end: 22 },
  271: { youtubeId: 'VxktuTHTTaA', scene: 'Smile and wave', start: 8, end: 18 },
  281: { youtubeId: 'z286f9gAGvE', scene: 'Put that thing back', start: 12, end: 22 },
  291: { youtubeId: 'gBrqCCVtsYU', scene: 'Life is a highway', start: 15, end: 28 },
  301: { youtubeId: 'YL3w73MAuIM', scene: 'No capes', start: 14, end: 26 },
};

export function getVideoForPhrase(phrase: ShadowingPhrase) {
  if (phrase.youtubeId) {
    const custom = PHRASE_CUSTOM_VIDEOS[phrase.id];
    return {
      youtubeId: phrase.youtubeId,
      movie: phrase.movie || phrase.categoryLabel,
      character: phrase.character || 'Spiker',
      scene: phrase.scene || 'Asosiy sahna',
      emoji: phrase.movieEmoji || '🎬',
      start: custom?.start,
      end: custom?.end,
    };
  }
  if (PHRASE_CUSTOM_VIDEOS[phrase.id]) {
    const custom = PHRASE_CUSTOM_VIDEOS[phrase.id];
    const catVideo = CARTOON_VIDEOS[phrase.category] || ACADEMIC_VIDEOS[phrase.category];
    return {
      youtubeId: custom.youtubeId,
      movie: phrase.movie || catVideo?.movie || phrase.categoryLabel,
      character: phrase.character || catVideo?.character || 'Spiker',
      scene: custom.scene || phrase.scene || catVideo?.scene || 'Sahna',
      emoji: phrase.movieEmoji || catVideo?.emoji || '🎬',
      start: custom.start,
      end: custom.end,
    };
  }
  if (CARTOON_VIDEOS[phrase.category]) {
    return {
      ...CARTOON_VIDEOS[phrase.category],
      start: 10,
      end: 22,
    };
  }
  if (ACADEMIC_VIDEOS[phrase.category]) {
    return {
      ...ACADEMIC_VIDEOS[phrase.category],
      start: 15,
      end: 28,
    };
  }
  return {
    youtubeId: '1GhUf99PgL4',
    movie: phrase.movie || phrase.categoryLabel,
    character: phrase.character || 'Spiker',
    scene: phrase.scene || 'Asosiy sahna',
    emoji: phrase.movieEmoji || '🎬',
    start: 6,
    end: 17,
  };
}

export default function ShadowingStudio() {
  const { addXP } = useGamification();
  
  // High-level mode: cartoons vs academic vs all
  const [studioMode, setStudioMode] = useState<'cartoons' | 'academic' | 'all'>('cartoons');
  const [selectedCartoon, setSelectedCartoon] = useState<string>('all_cartoons');
  const [selectedAcademic, setSelectedAcademic] = useState<string>('all_academic');
  
  // Default to phrase #111 (Hotel Transylvania: Dennis beshigi)
  const [activePhraseId, setActivePhraseId] = useState<number>(111);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Load and cache browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices() || [];
      if (v.length > 0) setBrowserVoices(v);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      stopSpeech();
    };
  }, []);

  // Speech Recognition & Pronunciation Analysis States
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [userTranscript, setUserTranscript] = useState<string>('');
  const [speechAnalysis, setSpeechAnalysis] = useState<{
    score: number;
    totalWords: number;
    correctWords: number;
    words: { original: string; clean: string; isCorrect: boolean }[];
  } | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentText = '';
          for (let i = 0; i < event.results.length; ++i) {
            currentText += event.results[i][0].transcript + ' ';
          }
          setUserTranscript(currentText.trim());
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition warning:', e.error);
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      stopSpeech();
    };
  }, []);

  // Compute filtered list based on studioMode
  const filtered: ShadowingPhrase[] = (() => {
    if (studioMode === 'cartoons') {
      const cartoonsOnly = SHADOWING_PHRASES_2026.filter((p) => p.category.startsWith('movie_'));
      if (selectedCartoon === 'all_cartoons') return cartoonsOnly;
      return cartoonsOnly.filter((p) => p.category === selectedCartoon);
    } else if (studioMode === 'academic') {
      const academicOnly = SHADOWING_PHRASES_2026.filter((p) => !p.category.startsWith('movie_'));
      if (selectedAcademic === 'all_academic') return academicOnly;
      return academicOnly.filter((p) => p.category === selectedAcademic);
    }
    return SHADOWING_PHRASES_2026;
  })();

  const [visibleCount, setVisibleCount] = useState<number>(20);

  useEffect(() => {
    setVisibleCount(20);
  }, [studioMode, selectedCartoon, selectedAcademic]);

  const displayedPhrases = filtered.slice(0, visibleCount);

  const activePhrase =
    SHADOWING_PHRASES_2026.find((p) => p.id === activePhraseId) ||
    filtered[0] ||
    SHADOWING_PHRASES_2026[0];

  const currentVideo = getVideoForPhrase(activePhrase);

  // Stop speech cleanly when category or mode changes
  useEffect(() => {
    stopSpeech();
    setIsPlaying(false);
    setSpeakingWord(null);
  }, [studioMode, selectedCartoon, selectedAcademic]);

  // Preload / Warmup audio for active phrase for instant zero-latency playback
  useEffect(() => {
    if (!activePhrase?.text) return;
    preloadSpeechAudio(activePhrase.text, 'female');
    preloadSpeechAudio(activePhrase.text, 'male');
  }, [activePhrase?.text]);

  // Play Full Sentence
  const playSpeech = (text: string, gender: 'female' | 'male' = voiceGender, speed: number = speechSpeed) => {
    stopSpeech();
    setIsPlaying(true);
    speakTextWithGender(
      text,
      gender,
      speed,
      browserVoices,
      () => {
        setIsPlaying(false);
        setSpeakingWord(null);
      },
      () => {
        setIsPlaying(false);
        setSpeakingWord(null);
      }
    );
  };

  const handleTogglePlay = () => {
    sound.playClick();
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      setIsVideoPlaying(false);
      setSpeakingWord(null);
    } else {
      setIsVideoPlaying(true);
      playSpeech(activePhrase.text, voiceGender, speechSpeed);
    }
  };

  // Play Single Word
  const speakSingleWord = (word: string) => {
    sound.playClick();
    setSpeakingWord(word);
    speakTextWithGender(
      word,
      voiceGender,
      0.85,
      browserVoices,
      () => setSpeakingWord(null),
      () => setSpeakingWord(null)
    );
  };

  // Start Student Voice Recording
  const startRecording = () => {
    sound.playClick();
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    }

    setUserTranscript('');
    setSpeechAnalysis(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Recognition start retry:', err);
      }
    } else {
      alert("Brauzeringizda mikrofon (SpeechRecognition) qo'llab-quvvatlanmadi. Chrome yoki Safari orqali sinab ko'ring.");
    }
  };

  // Stop Recording and Compute Word-by-Word Analysis
  const stopRecordingAndAnalyze = () => {
    sound.playClick();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsRecording(false);

    const targetWords = activePhrase.text.split(/\s+/).filter(Boolean);
    const userWords = userTranscript
      .toLowerCase()
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, '')
      .split(/\s+/)
      .filter(Boolean);

    let correctCount = 0;

    const wordsAnalysis = targetWords.map((orig) => {
      const clean = orig.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, '');
      const isMatched = userWords.some(
        (uw) => uw === clean || (clean.length > 3 && (uw.startsWith(clean.slice(0, 3)) || clean.startsWith(uw.slice(0, 3))))
      );

      if (isMatched) correctCount++;
      return {
        original: orig,
        clean: clean,
        isCorrect: isMatched,
      };
    });

    const score = targetWords.length > 0 ? Math.round((correctCount / targetWords.length) * 100) : 0;

    setSpeechAnalysis({
      score,
      totalWords: targetWords.length,
      correctWords: correctCount,
      words: wordsAnalysis,
    });

    if (typeof window !== 'undefined') {
      try {
        const prev = JSON.parse(localStorage.getItem('yu_shadowing_history') || '[]');
        prev.unshift({
          id: 'sh-' + Date.now(),
          phraseText: activePhrase.text,
          score,
          category: activePhrase.categoryLabel,
          level: activePhrase.level,
          character: activePhrase.character,
          movie: activePhrase.movie,
          date: new Date().toLocaleDateString('uz-UZ'),
          timestamp: Date.now(),
        });
        localStorage.setItem('yu_shadowing_history', JSON.stringify(prev.slice(0, 30)));
        try {
          window.dispatchEvent(new CustomEvent('yu_shadowing_updated', { detail: prev }));
        } catch {}
      } catch {}
    }

    if (score >= 70) {
      sound.playSuccess();
      addXP(120, "Shadowing a'lo talaffuz!");
      try {
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      } catch {}
    } else {
      sound.playCoin();
      addXP(40, "Shadowing mashqi bajarildi");
    }
  };

  return (
    <section id="shadowing-studio" className="w-full py-12 sm:py-20 bg-slate-50 dark:bg-slate-950 transition-colors relative overflow-hidden">
      
      {/* Decorative ambient background */}
      <div className="absolute top-10 right-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 mb-3 shadow-sm">
            <Clapperboard className="w-4 h-4 text-cyan-500" />
            2026 Multfilm &amp; IELTS Shadowing Studio (310+ Dialoglar)
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Istalgan Multfilmni Tanlang &amp; Shadowing Qiling!
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-2 max-w-2xl mx-auto">
            Hotel Transylvania, Kung Fu Panda, The Lion King, Shrek va 20+ mashhur multfilmlarning asl sahnadagi jonli gaplarini tinglang, mikrofoningizda takrorlang va xatolaringizni so&apos;zma-so&apos;z tekshiring.
          </p>
        </div>

        {/* 1. TOP MODE SWITCHER: Multfilmlar vs Akademik IELTS */}
        <div className="flex items-center justify-center gap-2 mb-6 sm:mb-8">
          <div className="p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md inline-flex">
            <button
              onClick={() => {
                sound.playClick();
                setStudioMode('cartoons');
                const firstCartoon = SHADOWING_PHRASES_2026.find(p => p.category.startsWith('movie_'));
                if (firstCartoon) setActivePhraseId(firstCartoon.id);
              }}
              className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center gap-2 ${
                studioMode === 'cartoons'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>🎬 Multfilmlar (200+ Dialog)</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setStudioMode('academic');
                const firstAcademic = SHADOWING_PHRASES_2026.find(p => !p.category.startsWith('movie_'));
                if (firstAcademic) setActivePhraseId(firstAcademic.id);
              }}
              className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center gap-2 ${
                studioMode === 'academic'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 scale-[1.02]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>🎓 IELTS &amp; SAT Akademik (110)</span>
            </button>
          </div>
        </div>

        {/* 2. CARTOONS HORIZONTAL SCROLL SELECTOR (or Academic Filter) */}
        {studioMode === 'cartoons' ? (
          <div className="mb-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
              {CARTOON_LIST.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    sound.playClick();
                    setSelectedCartoon(c.id);
                    if (c.id !== 'all_cartoons') {
                      const match = SHADOWING_PHRASES_2026.find((p) => p.category === c.id);
                      if (match) setActivePhraseId(match.id);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                    selectedCartoon === c.id
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25 scale-105 font-black ring-2 ring-cyan-400/40'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{c.emoji}</span>
                  <span>{c.name}</span>
                  <span className="text-[10px] opacity-75 font-mono">({c.count})</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-8 flex flex-wrap items-center justify-center gap-1.5">
            {ACADEMIC_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedAcademic(c.id);
                  if (c.id !== 'all_academic') {
                    const match = SHADOWING_PHRASES_2026.find((p) => p.category === c.id);
                    if (match) setActivePhraseId(match.id);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedAcademic === c.id
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 scale-105 font-black'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{c.emoji}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* 3. VOICE CONTROLS ROW: Qiz bola / O'g'il bola + Speed */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm mb-6">
          
          {/* Gender Buttons */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline mr-1">
              Ovoz turi:
            </span>
            <button
              onClick={() => {
                sound.playClick();
                setVoiceGender('female');
                if (isPlaying) playSpeech(activePhrase.text, 'female', speechSpeed);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                voiceGender === 'female'
                  ? 'bg-pink-500 text-white shadow-md shadow-pink-500/25 scale-105'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <span>👩 Qiz bola ovozi</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setVoiceGender('male');
                if (isPlaying) playSpeech(activePhrase.text, 'male', speechSpeed);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                voiceGender === 'male'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25 scale-105 font-black'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <span>👨 O&apos;g&apos;il bola ovozi</span>
            </button>
          </div>

          {/* Speed Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-[11px] font-bold text-slate-400 px-1 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-cyan-500" /> Tezlik:
            </span>
            {[
              { label: '0.75x', val: 0.75, tip: 'Sekin' },
              { label: '0.9x', val: 0.9, tip: 'Qulay' },
              { label: '1.0x', val: 1.0, tip: 'Normal' },
              { label: '1.25x', val: 1.25, tip: 'Tez' },
            ].map((s) => (
              <button
                key={s.val}
                onClick={() => {
                  sound.playClick();
                  setSpeechSpeed(s.val);
                  if (isPlaying) playSpeech(activePhrase.text, voiceGender, s.val);
                }}
                className={`px-2 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                  speechSpeed === s.val
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={`${s.tip} tezlik`}
              >
                {s.label}
              </button>
            ))}
          </div>

        </div>

        {/* 4. MAIN STUDIO WORKSPACE: Active Player (Left) + Phrases Grid (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Active Player Card */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 flex flex-col justify-between shadow-xl relative transition-all duration-300 space-y-4">
            
            <div className="space-y-3.5">
              
              {/* Header Badges */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                    <span>{activePhrase.movieEmoji || '🎙️'}</span>
                    <span>{activePhrase.movie || activePhrase.categoryLabel}</span>
                  </span>
                  {activePhrase.character && (
                    <span className="text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                      {activePhrase.character}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono">
                    {activePhrase.level}
                  </span>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsVideoPlaying(!isVideoPlaying);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 ${
                      isVideoPlaying
                        ? 'bg-rose-500 text-white border-rose-600 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {isVideoPlaying ? '✕ Videoni yopish' : '🎬 Videoni ochish'}
                  </button>
                </div>
              </div>

              {/* 🎬 1. CINEMA VIDEO PLAYER SCREEN (QISQA KESILGAN SAHNA VIDEOSI) */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl group transition-all select-none">
                {isVideoPlaying ? (
                  <div className="relative w-full h-full">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${currentVideo.youtubeId}?autoplay=1&mute=0&controls=0&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&loop=1&playlist=${currentVideo.youtubeId}${currentVideo.start !== undefined ? `&start=${currentVideo.start}` : ''}${currentVideo.end !== undefined ? `&end=${currentVideo.end}` : ''}`}
                      title={currentVideo.movie}
                      className="w-full h-full border-0 pointer-events-none scale-[1.03]"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                    {/* Top Custom Cinema Header Bar (Hides YouTube header & branding completely) */}
                    <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/95 via-black/60 to-transparent flex items-center justify-between px-3 pointer-events-none z-10">
                      <div className="flex items-center gap-1.5">
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-600 text-white shadow">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          QISQA KLIP HD
                        </span>
                        <span className="text-xs font-bold text-white drop-shadow truncate max-w-[150px] sm:max-w-[200px]">
                          {currentVideo.emoji} {currentVideo.movie}
                        </span>
                      </div>
                      <span className="text-[10px] font-black tracking-wider text-slate-300 bg-black/70 px-2 py-0.5 rounded-md border border-white/10 font-mono">
                        YU CINEMA
                      </span>
                    </div>

                    {/* Bottom Custom Cinema Status Bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-9 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex items-center justify-between px-3 pointer-events-none z-10">
                      <span className="text-[11px] font-bold text-slate-200 drop-shadow truncate max-w-[240px]">
                        🎬 {currentVideo.scene}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-cyan-400">
                        HD 1080p
                      </span>
                    </div>

                    {/* Click-to-pause overlay */}
                    <div
                      onClick={handleTogglePlay}
                      className="absolute inset-0 cursor-pointer z-20 group/screen"
                      title="To'xtatish yoki qayta qo'yish uchun bosing"
                    >
                      <div className="opacity-0 group-hover/screen:opacity-100 transition-opacity absolute inset-0 bg-black/25 flex items-center justify-center">
                        <div className="px-3.5 py-1.5 rounded-full bg-black/80 backdrop-blur-md text-white text-xs font-bold flex items-center gap-2 shadow-2xl border border-white/20">
                          <Pause className="w-3.5 h-3.5 text-rose-400" />
                          <span>To&apos;xtatish</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={handleTogglePlay}
                    className="w-full h-full relative cursor-pointer"
                  >
                    {/* High-res Movie/Scene Thumbnail */}
                    <img
                      src={`https://img.youtube.com/vi/${currentVideo.youtubeId}/hqdefault.jpg`}
                      alt={currentVideo.movie}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Dark Cinematic Vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-black/60" />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/75 backdrop-blur-md text-white border border-white/10 flex items-center gap-1.5 shadow-md">
                        <span>{currentVideo.emoji}</span>
                        <span>{currentVideo.movie}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-600 text-white shadow-md">
                        YU CINEMA
                      </span>
                    </div>

                    {/* Center Glowing Play Button */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                      <div className="w-16 h-16 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white flex items-center justify-center shadow-2xl shadow-rose-600/50 group-hover:scale-110 transition-transform ring-4 ring-rose-500/30">
                        <Play className="w-8 h-8 fill-current ml-1" />
                      </div>
                      <span className="text-xs font-extrabold text-white bg-black/75 px-3.5 py-1 rounded-full backdrop-blur-md border border-white/10 shadow-lg">
                        Qisqa sahna videosini ko&apos;rish va tinglash
                      </span>
                    </div>

                    {/* Bottom Scene description */}
                    <div className="absolute bottom-2.5 left-3 right-3 text-left pointer-events-none">
                      <span className="text-xs font-bold text-slate-200 line-clamp-1 drop-shadow-md">
                        🎬 Sahna: {currentVideo.scene}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 🦊 2. SPEAKFOX / CINEMA SUBTITLES CARD (TOZA, ARALASHMAYDIGAN DIALOG MATNI) */}
              <div
                key={`sub-${activePhrase.id}`}
                translate="no"
                className="notranslate p-4 sm:p-5 rounded-2xl bg-slate-950 text-white border border-slate-800/90 shadow-2xl relative overflow-hidden select-text"
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2.5 pb-2 border-b border-slate-800/80">
                  <span className="font-mono text-cyan-400 font-bold flex items-center gap-1.5 text-xs">
                    <span>🦊 SpeakFox: shadowing</span>
                  </span>
                  {activePhrase.character && (
                    <span className="text-[10px] font-bold text-amber-400 font-mono">
                      Qahramon: {activePhrase.character}
                    </span>
                  )}
                </div>

                {/* Subtitle Lines */}
                <p className="text-base sm:text-lg font-bold text-white leading-relaxed font-sans">
                  &ldquo;{activePhrase.text}&rdquo;
                </p>

                {activePhrase.scene && (
                  <span className="text-[10px] text-slate-400 block mt-2 italic font-mono">
                    🎬 Sahna: {activePhrase.scene}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons: Play + Microphone Recording */}
            <div className="space-y-2.5 pt-2">
              {/* Play Audio Button */}
              <button
                onClick={handleTogglePlay}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-sm transition-all hover:scale-[1.01] active:scale-[0.98] shadow-lg cursor-pointer ${
                  voiceGender === 'female'
                    ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 text-white shadow-pink-500/25 hover:brightness-110'
                    : 'bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-slate-950 shadow-cyan-500/25 hover:brightness-110'
                }`}
              >
                {isPlaying || isVideoPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                <span>{isPlaying || isVideoPlaying ? "To'xtatish" : "Qisqa Sahna Videosini Tinglash va Ko'rish (Shadowing)"}</span>
              </button>

              {/* Record / Analyze Button */}
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 transition-all cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-rose-500" />
                  <span>Mikrofonda Takrorlang (Talaffuzni Tekshirish)</span>
                </button>
              ) : (
                <button
                  onClick={stopRecordingAndAnalyze}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-xs bg-rose-500 hover:bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/30 transition-all cursor-pointer"
                >
                  <MicOff className="w-4 h-4" />
                  <span>Gapirib Bo&apos;ldim (Tahlil Qilish)</span>
                </button>
              )}
            </div>

            {/* Live recording indicator */}
            {isRecording && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800/40 text-xs text-rose-700 dark:text-rose-300 animate-in fade-in">
                <span className="font-bold flex items-center gap-1.5 mb-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  Sizni tinglamoqda...
                </span>
                <p className="italic text-slate-700 dark:text-slate-300">
                  {userTranscript || "Gapiring, so'zlaringiz real vaqtda tahlil qilinadi..."}
                </p>
              </div>
            )}

            {/* Word-by-Word Pronunciation Error Analysis Box */}
            {speechAnalysis && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700/80 space-y-3 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Talaffuz Aniqligi: <b className="text-cyan-600 dark:text-cyan-400 font-mono text-sm">{speechAnalysis.score}%</b>
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {speechAnalysis.correctWords} / {speechAnalysis.totalWords} so&apos;z to&apos;g&apos;ri
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block mb-2 font-bold">
                    💡 So&apos;zlar tahlili: Qizil so&apos;zni bosing — uning to&apos;g&apos;ri talaffuzini eshitasiz:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {speechAnalysis.words.map((w, idx) => (
                      <button
                        key={idx}
                        onClick={() => speakSingleWord(w.clean)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm ${
                          w.isCorrect
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-500/50 hover:bg-rose-100 animate-pulse'
                        } ${speakingWord === w.clean ? 'ring-2 ring-cyan-500' : ''}`}
                        title={w.isCorrect ? "To'g'ri talaffuz qilindi" : "Xato! To'g'ri talaffuzini eshitish uchun bosing"}
                      >
                        {w.isCorrect ? (
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : (
                          <Volume2 className="w-3 h-3 text-rose-600 shrink-0" />
                        )}
                        <span>{w.original}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {speechAnalysis.score < 100 && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    🔴 Qizil rangdagi so&apos;zni bosib to&apos;g&apos;ri ovozini eshiting va yana bir bor sinab ko&apos;ring!
                  </p>
                )}
              </div>
            )}

          </div>

          {/* Phrases Grid (Compact & Scrollable) */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="font-bold">
                Jami topildi: <b className="text-cyan-600 dark:text-cyan-400 font-mono">{filtered.length} ta</b> dialog
              </span>
              <span className="text-[11px]">Istalgan gapni bosib o&apos;rganing</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[600px] overflow-y-auto pr-1">
              {displayedPhrases.map((item) => {
                const isSelected = activePhraseId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sound.playClick();
                      setActivePhraseId(item.id);
                      setUserTranscript('');
                      setSpeechAnalysis(null);
                      setIsVideoPlaying(true);
                      playSpeech(item.text, voiceGender, speechSpeed);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                      isSelected
                        ? voiceGender === 'female'
                          ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-500 text-slate-900 dark:text-white shadow-lg shadow-pink-500/10 scale-[1.01]'
                          : 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500 text-slate-900 dark:text-white shadow-lg shadow-cyan-500/10 scale-[1.01]'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-700 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-black text-cyan-600 dark:text-cyan-400">#{item.id}</span>
                        {item.character ? (
                          <span className="font-bold text-amber-600 dark:text-amber-400 truncate max-w-[140px]">
                            {item.movieEmoji} {item.character}
                          </span>
                        ) : (
                          <span className="text-slate-500 font-semibold truncate max-w-[140px]">{item.categoryLabel}</span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{item.timing}</span>
                    </div>

                    {item.scene && (
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate mb-1">
                        🎬 {item.scene}
                      </p>
                    )}

                    <p className="text-xs sm:text-sm font-semibold line-clamp-3 leading-snug text-slate-900 dark:text-slate-100">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </button>
                );
              })}
            </div>

            {filtered.length > visibleCount && (
              <button
                onClick={() => {
                  sound.playClick();
                  setVisibleCount((prev) => prev + 20);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all flex items-center justify-center gap-1.5 shadow-sm mt-1 cursor-pointer"
              >
                <span>Yana 20 ta dialogni ko&apos;rsatish ({filtered.length - visibleCount} ta qoldi)</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
