/**
 * YU Academy - High-Fidelity Dual-Gender Zero-Latency Speech Synthesis Engine
 *
 * Features:
 * 1. Studio Neural Blob Preloading & 0ms Playback:
 *    Preloads /api/tts MP3 blobs (Jenny/Guy for US, Sonia/Ryan for UK, Natasha/William for AU)
 *    so playback starts in 0ms inside the user's click gesture with 100% accurate gender & accent.
 * 2. Strict Gender-Locked Web Speech Fallback:
 *    If a cached neural blob isn't ready yet, browser SpeechSynthesis NEVER falls back to an
 *    opposite-gender voice or null OS default across en-US / en-GB / en-AU.
 * 3. Instant Audio Stream Fallback if no matching browser voice exists.
 * 4. Instant Synchronous Stop across routes/modals.
 */

let activeUtterance: SpeechSynthesisUtterance | null = null;
let currentAudio: HTMLAudioElement | null = null;
let activeFetchController: AbortController | null = null;
const registeredAudios = new Set<HTMLAudioElement>();
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechSessionId = 0;
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;
let watchdogTimeout: ReturnType<typeof setTimeout> | null = null;
let globalListenersAttached = false;

// Studio Neural MP3 Blob Cache: key -> objectURL
const MAX_BLOB_CACHE = 80;
const ttsBlobCache = new Map<string, string>();
const ttsInFlight = new Map<string, Promise<string | null>>();

function getTtsCacheKey(
  text: string,
  gender: 'female' | 'male',
  accent: 'en-US' | 'en-GB' | 'en-AU'
): string {
  return `${accent}|${gender}|${text.slice(0, 480).trim()}`;
}

function refreshVoiceCache(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const v = window.speechSynthesis.getVoices();
    if (v && v.length > 0) cachedVoices = v;
  } catch {}
  return cachedVoices;
}

export function registerAudioElement(audio: HTMLAudioElement): void {
  registeredAudios.add(audio);
}

export function unregisterAudioElement(audio: HTMLAudioElement): void {
  registeredAudios.delete(audio);
}

function attachGlobalAudioCleanup(): void {
  if (typeof window === 'undefined' || globalListenersAttached) return;
  globalListenersAttached = true;

  const stopAll = () => {
    stopSpeech();
  };

  window.addEventListener('pagehide', stopAll);
  window.addEventListener('beforeunload', stopAll);
  window.addEventListener('popstate', stopAll);
  if ('speechSynthesis' in window) {
    refreshVoiceCache();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoiceCache);
  }
}

// Truly distorted/musical novelty voices to always skip
const ROBOTIC_NOVELTY_VOICES = [
  'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos',
  'deranged', 'good news', 'hysterical', 'jester', 'organ', 'superstar',
  'trinoids', 'whisper', 'zarvox', 'wobble'
];

// High-fidelity natural female voices first, then secondary macOS/Edge female voices
const PRIORITY_FEMALE = [
  'microsoft jenny',
  'microsoft aria',
  'microsoft sonia',
  'microsoft libby',
  'microsoft natasha',
  'google uk english female',
  'google us english',
  'samantha',
  'serena',
  'kate',
  'martha',
  'karen',
  'catherine',
  'victoria',
  'nicky',
  'ava',
  'allison',
  'susan',
  'moira',
  'tessa',
  'fiona',
  'stephanie',
  'kathy',
  'helen',
  'microsoft zira',
  'shelley',
  'flo',
  'sandy',
  'grandma',
];

// High-fidelity natural male voices first, then macOS fallback male voices
const PRIORITY_MALE = [
  'microsoft guy',
  'microsoft ryan',
  'microsoft william',
  'google uk english male',
  'daniel',
  'alex',
  'oliver',
  'arthur',
  'aaron',
  'rishi',
  'ryan',
  'microsoft christopher',
  'microsoft david',
  'george',
  'mark',
  'tom',
  'jamie',
  'malcolm',
  'lee',
  'nathan',
  'gordon',
  'fred',
  'ralph',
  'junior',
  'eddy',
  'reed',
  'rocko',
  'albert',
  'grandpa',
];

const KNOWN_MALE_TOKENS = [
  'junior', 'boy', 'guy', 'male', 'man', 'albert', 'fred', 'ralph', 'daniel', 'alex',
  'david', 'oliver', 'arthur', 'rishi', 'ryan', 'george', 'mark', 'tom', 'aaron',
  'jamie', 'malcolm', 'reed', 'rocko', 'eddy', 'christopher', 'gordon', 'grandpa',
  'william', 'nathan', 'lee', 'martin', 'liam', 'thomas', 'charles', 'andrew'
];

const KNOWN_FEMALE_TOKENS = [
  'female', 'woman', 'girl', 'jenny', 'aria', 'sonia', 'libby', 'natasha', 'samantha',
  'serena', 'kate', 'martha', 'karen', 'catherine', 'victoria', 'nicky', 'ava',
  'allison', 'susan', 'moira', 'tessa', 'fiona', 'stephanie', 'kathy', 'helen',
  'zira', 'shelley', 'flo', 'sandy', 'grandma', 'hazel', 'emma', 'claire', 'amy'
];

/**
 * Preload browser voices AND cache Neural /api/tts MP3 Blob in background for 0ms playback.
 */
export function preloadSpeechAudio(
  text?: string,
  gender: 'female' | 'male' = 'female',
  accent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US'
): void {
  if (typeof window === 'undefined') return;
  if ('speechSynthesis' in window) {
    refreshVoiceCache();
  }

  const clean = (text || '').slice(0, 480).trim();
  if (!clean) return;

  const key = getTtsCacheKey(clean, gender, accent);
  if (ttsBlobCache.has(key) || ttsInFlight.has(key)) return;

  const url = `/api/tts?text=${encodeURIComponent(clean)}&gender=${encodeURIComponent(gender)}&accent=${encodeURIComponent(accent)}`;
  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob || blob.size < 256) return null;
      const objUrl = URL.createObjectURL(blob);
      if (ttsBlobCache.size >= MAX_BLOB_CACHE) {
        const oldestKey = ttsBlobCache.keys().next().value;
        if (oldestKey) {
          const oldUrl = ttsBlobCache.get(oldestKey);
          ttsBlobCache.delete(oldestKey);
          if (oldUrl) {
            try { URL.revokeObjectURL(oldUrl); } catch {}
          }
        }
      }
      ttsBlobCache.set(key, objUrl);
      return objUrl;
    })
    .catch(() => null)
    .finally(() => {
      ttsInFlight.delete(key);
    });

  ttsInFlight.set(key, promise);
}

/**
 * Cleanly and immediately stop any speech or audio playback
 */
export function stopSpeech(): void {
  speechSessionId++;

  if (activeFetchController) {
    try { activeFetchController.abort(); } catch {}
    activeFetchController = null;
  }

  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }

  if (watchdogTimeout) {
    clearTimeout(watchdogTimeout);
    watchdogTimeout = null;
  }

  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.onplay = null;
      currentAudio.onpause = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }

  if (registeredAudios.size > 0) {
    registeredAudios.forEach((audio) => {
      try {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
      } catch {}
    });
    registeredAudios.clear();
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (activeUtterance) {
        activeUtterance.onend = null;
        activeUtterance.onerror = null;
        activeUtterance = null;
      }
      window.speechSynthesis.cancel();
    } catch {}
  }

  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('yu_speech_stopped'));
    } catch {}
  }
}

/**
 * Select strictly gender-matched browser voice. Never returns an opposite-gender voice.
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  gender: 'female' | 'male',
  accent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US'
): { voice: SpeechSynthesisVoice | null; isExplicit: boolean } {
  if (!voices || voices.length === 0) return { voice: null, isExplicit: false };

  const cleanVoices = voices.filter((v) => {
    const n = (v.name || '').toLowerCase();
    return !ROBOTIC_NOVELTY_VOICES.some((novelty) => n.includes(novelty));
  });

  const englishVoices = cleanVoices.filter((v) => {
    const l = (v.lang || '').toLowerCase();
    return l.startsWith('en') || l.includes('us') || l.includes('gb') || l.includes('au');
  });

  const basePool = englishVoices.length > 0 ? englishVoices : cleanVoices;
  const accentPrefix = accent.toLowerCase();
  const accentPool = basePool.filter((v) =>
    (v.lang || '').toLowerCase().replace('_', '-').startsWith(accentPrefix)
  );
  const pools = accentPool.length > 0 ? [accentPool, basePool] : [basePool];

  for (const pool of pools) {
    if (gender === 'female') {
      for (const name of PRIORITY_FEMALE) {
        const match = pool.find((v) => {
          const n = (v.name || '').toLowerCase();
          return n.includes(name) && !KNOWN_MALE_TOKENS.some((tok) => n.includes(tok));
        });
        if (match) return { voice: match, isExplicit: true };
      }

      const explicitFemale = pool.find((v) => {
        const n = (v.name || '').toLowerCase();
        return KNOWN_FEMALE_TOKENS.some((tok) => n.includes(tok)) && !KNOWN_MALE_TOKENS.some((tok) => n.includes(tok));
      });
      if (explicitFemale) return { voice: explicitFemale, isExplicit: true };
    } else {
      for (const name of PRIORITY_MALE) {
        const match = pool.find((v) => {
          const n = (v.name || '').toLowerCase();
          return n.includes(name) && !n.includes('female') && !KNOWN_FEMALE_TOKENS.some((tok) => n.includes(tok));
        });
        if (match) return { voice: match, isExplicit: true };
      }

      const explicitMale = pool.find((v) => {
        const n = (v.name || '').toLowerCase();
        return KNOWN_MALE_TOKENS.some((tok) => n.includes(tok)) && !n.includes('female') && !KNOWN_FEMALE_TOKENS.some((tok) => n.includes(tok));
      });
      if (explicitMale) return { voice: explicitMale, isExplicit: true };
    }
  }

  return { voice: null, isExplicit: false };
}

function playAudioUrlSynchronously(
  audioUrl: string,
  speed: number,
  thisSession: number,
  onEnd?: () => void,
  onError?: () => void
): void {
  const audio = new Audio(audioUrl);
  audio.playbackRate = Math.max(0.5, Math.min(1.5, speed || 1.0));
  currentAudio = audio;
  registerAudioElement(audio);

  audio.onended = () => {
    unregisterAudioElement(audio);
    if (currentAudio === audio) currentAudio = null;
    if (thisSession === speechSessionId && onEnd) onEnd();
  };
  audio.onerror = () => {
    unregisterAudioElement(audio);
    if (currentAudio === audio) currentAudio = null;
    if (thisSession === speechSessionId && onError) onError();
  };
  audio.play().catch(() => {
    unregisterAudioElement(audio);
    if (currentAudio === audio) currentAudio = null;
    if (thisSession === speechSessionId && onError) onError();
  });
}

/**
 * Main Speech Synthesizer (0ms SYNCHRONOUS Playback):
 * 1. Uses preloaded studio Neural MP3 blob from /api/tts if cached (100% accurate gender & accent).
 * 2. Otherwise kicks off /api/tts preload for replay and speaks instantaneously with a strictly
 *    gender-matched browser voice (NEVER picks opposite-gender OS default).
 * 3. If no gender-matched browser voice exists at all, streams /api/tts directly via Audio.
 */
export function speakTextWithGender(
  text: string,
  gender: 'female' | 'male',
  speed: number = 1.0,
  browserVoices?: SpeechSynthesisVoice[],
  onEnd?: () => void,
  onError?: () => void,
  accent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US'
): void {
  if (typeof window === 'undefined') return;
  attachGlobalAudioCleanup();

  stopSpeech();

  const thisSession = speechSessionId;
  const clean = text.trim();
  if (!clean) {
    if (onEnd) onEnd();
    return;
  }

  // 1. Check preloaded Studio Neural MP3 Blob Cache (0ms + 100% accurate Female/Male & Accent)
  const cacheKey = getTtsCacheKey(clean, gender, accent);
  const cachedUrl = ttsBlobCache.get(cacheKey);
  if (cachedUrl) {
    playAudioUrlSynchronously(cachedUrl, speed, thisSession, onEnd, onError);
    return;
  }

  // Prefetch neural audio for instant high-fidelity playback on repeat/subsequent plays
  preloadSpeechAudio(clean, gender, accent);

  // 2. Try strictly gender-matched browser SpeechSynthesis voice (0ms user-gesture safe)
  if ('speechSynthesis' in window) {
    const liveVoices = refreshVoiceCache();
    const allVoices =
      liveVoices.length >= (browserVoices?.length || 0)
        ? liveVoices
        : browserVoices || liveVoices;

    const { voice: matchedVoice } = selectBestVoice(allVoices, gender, accent);

    if (matchedVoice) {
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.voice = matchedVoice;
      // Always follow matchedVoice.lang so macOS never switches away to an opposite-gender default voice
      utterance.lang = matchedVoice.lang || accent;
      utterance.rate = Math.max(0.5, Math.min(1.5, speed || 1.0));
      utterance.pitch = gender === 'female' ? 1.08 : 0.88;
      utterance.volume = 1.0;

      const finalizeSession = () => {
        if (heartbeatInterval) {
          clearInterval(heartbeatInterval);
          heartbeatInterval = null;
        }
        if (watchdogTimeout) {
          clearTimeout(watchdogTimeout);
          watchdogTimeout = null;
        }
        activeUtterance = null;
      };

      utterance.onend = () => {
        if (thisSession !== speechSessionId) return;
        finalizeSession();
        if (onEnd) onEnd();
      };

      utterance.onerror = () => {
        if (thisSession !== speechSessionId) return;
        finalizeSession();
        if (onEnd) onEnd();
      };

      heartbeatInterval = setInterval(() => {
        if (thisSession !== speechSessionId) {
          if (heartbeatInterval) clearInterval(heartbeatInterval);
          return;
        }
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } else if (heartbeatInterval) {
          clearInterval(heartbeatInterval);
          heartbeatInterval = null;
        }
      }, 3500);

      const wordCount = clean.split(/\s+/).filter(Boolean).length;
      const estimatedDurationMs = Math.max(3500, (wordCount / (2.0 * (speed || 1.0))) * 1000 + 4500);

      watchdogTimeout = setTimeout(() => {
        if (thisSession !== speechSessionId) return;
        if (window.speechSynthesis.speaking) {
          try { window.speechSynthesis.cancel(); } catch {}
        }
        finalizeSession();
        if (onEnd) onEnd();
      }, estimatedDurationMs);

      activeUtterance = utterance;

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        finalizeSession();
      }
    }
  }

  // 3. No strictly gender-matched browser voice available -> stream exact Neural /api/tts MP3 directly
  const streamUrl = `/api/tts?text=${encodeURIComponent(clean.slice(0, 480))}&gender=${encodeURIComponent(gender)}&accent=${encodeURIComponent(accent)}`;
  playAudioUrlSynchronously(streamUrl, speed, thisSession, onEnd, onError);
}
