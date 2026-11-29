/**
 * YU Academy - 100% Reliable Dual-Engine Speech Synthesis
 * Engine A: Google Studio HD Audio (100% Authentic Natural Voice)
 * Engine B: Web Speech API (Authentic Natural Human Voices with Natural Pitch)
 */

let currentAudio: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

// Initialize & cache voices as early as possible
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    cachedVoices = window.speechSynthesis.getVoices() || [];
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      try {
        cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch {}
    });
  } catch {}
}

const FEMALE_NAMES = [
  'samantha (enhanced)',
  'samantha',
  'karen',
  'victoria',
  'microsoft aria',
  'microsoft jenny',
  'microsoft zira',
  'google us english',
  'google uk english female',
  'moira',
  'tessa',
  'fiona',
  'serena',
  'ava',
  'allison',
  'female',
];

// Clean, natural human male voices only - NO novelty joke voices
const NATURAL_MALE_NAMES = [
  'daniel (enhanced)',
  'daniel',
  'oliver',
  'alex',
  'microsoft guy',
  'microsoft david',
  'microsoft mark',
  'microsoft george',
  'google uk english male',
  'google us english male',
  'ryan',
  'arthur',
  'rishi',
  'brian',
  'male',
];

// Banned novelty/robotic joke synthesizer voices (macOS & older engines)
const BANNED_NOVELTY_VOICES = [
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'good news',
  'jester',
  'organ',
  'superstar',
  'trinoids',
  'whisper',
  'zarvox',
  'wobble',
  'fred',
  'albert',
  'ralph',
  'junior',
  'deranged',
  'hysterical',
  'pipe organ',
];

export function stopSpeech(): void {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    } catch {}
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      activeUtterance = null;
    } catch {}
  }
}

export function getCachedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  if (cachedVoices.length > 0) return cachedVoices;
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

export function findVoiceForGender(
  gender: 'female' | 'male',
  passedVoices?: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const allVoices = (passedVoices && passedVoices.length > 0)
    ? passedVoices
    : getCachedVoices();

  if (!allVoices || allVoices.length === 0) return null;

  // Filter out any banned joke/robotic voices
  const sanitized = allVoices.filter(v => {
    const nameLower = v.name.toLowerCase();
    return !BANNED_NOVELTY_VOICES.some(b => nameLower.includes(b));
  });

  const enVoices = sanitized.filter(v => v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length > 0 ? enVoices : sanitized;

  if (gender === 'female') {
    for (const nameKeyword of FEMALE_NAMES) {
      const match = pool.find(v => v.name.toLowerCase().includes(nameKeyword));
      if (match) return match;
    }
    const nonMale = pool.filter(v => {
      const n = v.name.toLowerCase();
      return !NATURAL_MALE_NAMES.some(m => n.includes(m));
    });
    return nonMale[0] || pool[0] || null;
  } else {
    // Male Voice search
    for (const nameKeyword of NATURAL_MALE_NAMES) {
      const match = pool.find(v => v.name.toLowerCase().includes(nameKeyword));
      if (match) return match;
    }
    const nonFemale = pool.filter(v => {
      const n = v.name.toLowerCase();
      return !FEMALE_NAMES.some(f => n.includes(f));
    });
    return nonFemale[0] || pool[0] || null;
  }
}

/**
 * Synchronous Web Speech Execution with 100% Natural Human Pitch
 */
function speakWithWebSpeech(
  text: string,
  gender: 'female' | 'male',
  speed: number = 1.0,
  browserVoices?: SpeechSynthesisVoice[],
  onEnd?: () => void,
  onError?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return;
  }

  try {
    window.speechSynthesis.cancel();

    const liveVoices = (browserVoices && browserVoices.length > 0)
      ? browserVoices
      : (window.speechSynthesis.getVoices() || cachedVoices);

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;

    const matchedVoice = findVoiceForGender(gender, liveVoices);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = gender === 'female' ? 'en-US' : 'en-GB';
    }

    // Natural human voice pitch (NEVER artificial low/robotic pitch)
    if (gender === 'female') {
      utterance.pitch = 1.08;
      utterance.rate = Math.max(0.75, Math.min(1.25, speed || 1.0));
    } else {
      utterance.pitch = 1.0; // Clear, natural human male resonance
      utterance.rate = Math.max(0.75, Math.min(1.25, speed || 1.0));
    }

    utterance.onend = () => {
      activeUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      activeUtterance = null;
      if (onError) onError();
    };

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.error('Web Speech error:', err);
    if (onError) onError();
  }
}

/**
 * Primary Speech Dispatcher:
 * - Female: Plays Google Studio HD Female Audio with Web Speech fallback
 * - Male: Plays clean, natural human male voice (Daniel / Oliver / Alex / David)
 */
export function speakTextWithGender(
  text: string,
  gender: 'female' | 'male',
  speed: number = 1.0,
  browserVoices?: SpeechSynthesisVoice[],
  onEnd?: () => void,
  onError?: () => void
): void {
  if (typeof window === 'undefined') return;

  stopSpeech();

  if (gender === 'female') {
    try {
      const query = encodeURIComponent(text.trim());
      const audioUrl = `/api/tts?text=${query}&gender=female`;
      const audio = new Audio(audioUrl);
      currentAudio = audio;
      audio.playbackRate = Math.max(0.7, Math.min(1.4, speed || 1.0));

      audio.onended = () => {
        currentAudio = null;
        if (onEnd) onEnd();
      };

      audio.onerror = () => {
        currentAudio = null;
        speakWithWebSpeech(text, 'female', speed, browserVoices, onEnd, onError);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          currentAudio = null;
          speakWithWebSpeech(text, 'female', speed, browserVoices, onEnd, onError);
        });
      }
    } catch {
      speakWithWebSpeech(text, 'female', speed, browserVoices, onEnd, onError);
    }
  } else {
    // Natural Human Male Voice
    speakWithWebSpeech(text, 'male', speed, browserVoices, onEnd, onError);
  }
}
