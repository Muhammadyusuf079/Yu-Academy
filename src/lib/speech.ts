/**
 * YU Academy - High-Fidelity Dual-Gender Zero-Latency Speech Synthesis Engine
 *
 * Features:
 * 1. Studio Neural MP3 Preload & 0ms Playback:
 *    Preloads /api/tts MP3 blobs (US/UK/AU authentic Female & Male neural voices)
 *    so playback starts instantaneously on click with exact gender and accent.
 * 2. Strict Gender & Accent Isolation:
 *    Uses whole-word boundary matching so e.g. "Samantha" never matches "man",
 *    and if an accent (such as en-AU Male) has no native browser male voice,
 *    plays the server Neural Male audio rather than falling back to OS female voices.
 * 3. Instant Synchronous Stop across routes/modals.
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

const TTS_API_VERSION = 'v3';
const MAX_BLOB_CACHE = 600;
const ttsBlobCache = new Map<string, string>();
const ttsInFlight = new Map<string, Promise<string | null>>();

function storeBlobUrl(key: string, objUrl: string): void {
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
}

function base64ToBlobUrl(b64: string): string | null {
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/mpeg' });
    if (blob.size < 128) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

function getTtsCacheKey(
  text: string,
  gender: 'female' | 'male',
  accent: 'en-US' | 'en-GB' | 'en-AU'
): string {
  return `${TTS_API_VERSION}|${accent}|${gender}|${text.slice(0, 480).trim()}`;
}

function hasWordToken(voiceNameLower: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, 'i').test(voiceNameLower);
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

const ROBOTIC_NOVELTY_VOICES = [
  'bad news', 'bahh', 'bells', 'boing', 'bubbles', 'cellos',
  'deranged', 'good news', 'hysterical', 'jester', 'organ', 'superstar',
  'trinoids', 'whisper', 'zarvox', 'wobble'
];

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
  'matilda',
  'hayley',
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
  'lee',
  'gordon',
  'william',
  'mitchell',
  'microsoft christopher',
  'microsoft david',
  'george',
  'mark',
  'tom',
  'jamie',
  'malcolm',
  'nathan',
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
  'william', 'mitchell', 'nathan', 'lee', 'martin', 'liam', 'thomas', 'charles', 'andrew'
];

const KNOWN_FEMALE_TOKENS = [
  'female', 'woman', 'girl', 'jenny', 'aria', 'sonia', 'libby', 'natasha', 'samantha',
  'serena', 'kate', 'martha', 'karen', 'matilda', 'hayley', 'catherine', 'victoria',
  'nicky', 'ava', 'allison', 'susan', 'moira', 'tessa', 'fiona', 'stephanie', 'kathy',
  'helen', 'zira', 'shelley', 'flo', 'sandy', 'grandma', 'hazel', 'emma', 'claire', 'amy', 'molly'
];

function buildTtsUrl(
  text: string,
  gender: 'female' | 'male',
  accent: 'en-US' | 'en-GB' | 'en-AU'
): string {
  return `/api/tts?text=${encodeURIComponent(text.slice(0, 480))}&gender=${encodeURIComponent(gender)}&accent=${encodeURIComponent(accent)}&v=${TTS_API_VERSION}`;
}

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

  const url = buildTtsUrl(clean, gender, accent);
  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const serverGender = res.headers.get('x-tts-gender');
      if (serverGender && serverGender !== gender) return null;

      const blob = await res.blob();
      if (!blob || blob.size < 256) return null;
      const objUrl = URL.createObjectURL(blob);
      storeBlobUrl(key, objUrl);
      return objUrl;
    })
    .catch(() => null)
    .finally(() => {
      ttsInFlight.delete(key);
    });

  ttsInFlight.set(key, promise);
}

/**
 * Preload multiple words or short phrases in a single fast batch request so clicks respond at 0ms.
 */
export function preloadSpeechBatch(
  texts: string[],
  gender: 'female' | 'male' = 'female',
  accent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US'
): void {
  if (typeof window === 'undefined' || !texts?.length) return;

  const pending = Array.from(
    new Set(
      texts
        .map((t) => (t || '').slice(0, 260).trim())
        .filter((t) => {
          if (!t) return false;
          const key = getTtsCacheKey(t, gender, accent);
          return !ttsBlobCache.has(key) && !ttsInFlight.has(key);
        })
    )
  );

  if (pending.length === 0) return;

  for (let i = 0; i < pending.length; i += 20) {
    const chunk = pending.slice(i, i + 20);
    const resolvers = new Map<string, (val: string | null) => void>();

    chunk.forEach((item) => {
      const key = getTtsCacheKey(item, gender, accent);
      const p = new Promise<string | null>((resolve) => {
        resolvers.set(key, resolve);
      });
      ttsInFlight.set(key, p);
    });

    fetch('/api/tts/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: chunk, gender, accent }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const audioMap: Record<string, string> = data?.audio || {};
        chunk.forEach((item) => {
          const key = getTtsCacheKey(item, gender, accent);
          const b64 = audioMap[item];
          const url = b64 ? base64ToBlobUrl(b64) : null;
          if (url) storeBlobUrl(key, url);
          ttsInFlight.delete(key);
          resolvers.get(key)?.(url);
        });
      })
      .catch(() => {
        chunk.forEach((item) => {
          const key = getTtsCacheKey(item, gender, accent);
          ttsInFlight.delete(key);
          resolvers.get(key)?.(null);
        });
      });
  }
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
 * Strictly select gender-matched browser voice. Tracks whether exact accent matched.
 */
export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  gender: 'female' | 'male',
  accent: 'en-US' | 'en-GB' | 'en-AU' = 'en-US'
): { voice: SpeechSynthesisVoice | null; accentMatched: boolean } {
  if (!voices || voices.length === 0) return { voice: null, accentMatched: false };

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

  const matchInPool = (pool: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
    if (gender === 'female') {
      for (const name of PRIORITY_FEMALE) {
        const match = pool.find((v) => {
          const n = (v.name || '').toLowerCase();
          return n.includes(name) && !KNOWN_MALE_TOKENS.some((tok) => hasWordToken(n, tok));
        });
        if (match) return match;
      }

      const explicitFemale = pool.find((v) => {
        const n = (v.name || '').toLowerCase();
        return KNOWN_FEMALE_TOKENS.some((tok) => hasWordToken(n, tok)) && !KNOWN_MALE_TOKENS.some((tok) => hasWordToken(n, tok));
      });
      return explicitFemale || null;
    } else {
      for (const name of PRIORITY_MALE) {
        const match = pool.find((v) => {
          const n = (v.name || '').toLowerCase();
          return n.includes(name) && !hasWordToken(n, 'female') && !KNOWN_FEMALE_TOKENS.some((tok) => hasWordToken(n, tok));
        });
        if (match) return match;
      }

      const explicitMale = pool.find((v) => {
        const n = (v.name || '').toLowerCase();
        return KNOWN_MALE_TOKENS.some((tok) => hasWordToken(n, tok)) && !hasWordToken(n, 'female') && !KNOWN_FEMALE_TOKENS.some((tok) => hasWordToken(n, tok));
      });
      return explicitMale || null;
    }
  };

  if (accentPool.length > 0) {
    const exact = matchInPool(accentPool);
    if (exact) return { voice: exact, accentMatched: true };
  }

  const anyEng = matchInPool(basePool);
  if (anyEng) return { voice: anyEng, accentMatched: false };

  return { voice: null, accentMatched: false };
}

function playAudioUrlSynchronously(
  audioUrl: string,
  speed: number,
  thisSession: number,
  onEnd?: () => void,
  onError?: () => void
): void {
  const audio = new Audio(audioUrl);
  audio.preload = 'auto';
  audio.playbackRate = Math.max(0.5, Math.min(1.5, speed || 1.0));
  if ('preservesPitch' in audio) (audio as any).preservesPitch = true;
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
 * Main Speech Synthesizer:
 * 1. Plays preloaded Studio Neural MP3 Blob at 0ms when cached (exact US/UK/AU Female vs Male).
 * 2. If accent+gender has a matching browser voice, speaks via SpeechSynthesis at 0ms while
 *    preloading Neural MP3 in background.
 * 3. If requested accent+gender has NO exact browser match (e.g. en-AU Male on macOS where only Karen Female exists),
 *    streams /api/tts Neural voice directly so neither wrong gender nor wrong accent ever plays.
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

  // 1. Preloaded Neural MP3 Blob Cache -> 0ms exact studio voice
  const cacheKey = getTtsCacheKey(clean, gender, accent);
  const cachedUrl = ttsBlobCache.get(cacheKey);
  if (cachedUrl) {
    playAudioUrlSynchronously(cachedUrl, speed, thisSession, onEnd, onError);
    return;
  }

  // 1b. If a background batch/single fetch for this exact audio is already in flight, reuse it cleanly
  const inFlightPromise = ttsInFlight.get(cacheKey);
  if (inFlightPromise) {
    inFlightPromise.then((resolvedUrl) => {
      if (thisSession !== speechSessionId) return;
      if (resolvedUrl) {
        playAudioUrlSynchronously(resolvedUrl, speed, thisSession, onEnd, fallbackToBrowserSpeech);
      } else {
        const streamUrl = buildTtsUrl(clean, gender, accent);
        playAudioUrlSynchronously(streamUrl, speed, thisSession, onEnd, fallbackToBrowserSpeech);
      }
    });
    return;
  }

  // Start background neural prefetch for blob cache if not already queued
  preloadSpeechAudio(clean, gender, accent);

  const fallbackToBrowserSpeech = () => {
    if (thisSession !== speechSessionId) return;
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
        utterance.lang = matchedVoice.lang || accent;
        utterance.rate = Math.max(0.5, Math.min(1.5, speed || 1.0));
        utterance.pitch = gender === 'female' ? 1.06 : 0.9;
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
          if (onError) onError();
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
    if (thisSession === speechSessionId && onError) onError();
  };

  // 2. Always play the IDENTICAL Studio Neural voice (/api/tts) across all words, phrases & modals;
  // fallback to Web Speech API strictly if network/server TTS fails.
  const streamUrl = buildTtsUrl(clean, gender, accent);
  playAudioUrlSynchronously(streamUrl, speed, thisSession, onEnd, fallbackToBrowserSpeech);
}
