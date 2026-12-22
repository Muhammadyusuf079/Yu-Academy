// Shared server-side Neural TTS generator with 4,000-item LRU cache & request deduplication
import type { TtsAccent } from '@/lib/tts-types';
export type { TtsAccent } from '@/lib/tts-types';

const MAX_SERVER_TTS_CACHE = 4000;
type SpeechAudio = { buf: Buffer; voice: string; contentType: 'audio/wav' | 'audio/mpeg' };

const serverAudioCache = new Map<string, SpeechAudio>();
function cacheAudio(key: string, entry: SpeechAudio) {
  if (serverAudioCache.size >= MAX_SERVER_TTS_CACHE) {
    const oldest = serverAudioCache.keys().next().value;
    if (oldest !== undefined) serverAudioCache.delete(oldest);
  }
  serverAudioCache.set(key, entry);
}

const serverInFlight = new Map<string, Promise<SpeechAudio>>();

export type TtsGender = 'female' | 'male';
const VOICE_CHAINS: Record<TtsAccent, { female: string[]; male: string[] }> = {
  'en-US': {
    female: ['en-US-JennyNeural', 'en-US-AriaNeural', 'en-GB-SoniaNeural'],
    male: ['en-US-GuyNeural', 'en-US-ChristopherNeural', 'en-GB-RyanNeural'],
  },
  'en-GB': {
    female: ['en-GB-SoniaNeural', 'en-GB-LibbyNeural', 'en-US-JennyNeural'],
    male: ['en-GB-RyanNeural', 'en-GB-ThomasNeural', 'en-US-GuyNeural'],
  },
  'en-AU': {
    female: ['en-AU-NatashaNeural', 'en-NZ-MollyNeural', 'en-GB-SoniaNeural'],
    male: ['en-AU-WilliamNeural', 'en-NZ-MitchellNeural', 'en-GB-RyanNeural', 'en-US-GuyNeural'],
  },
  'uz-UZ': {
    // Never fall back to an English voice for Uzbek text: it mispronounces Uzbek Latin spelling.
    female: ['uz-UZ-MadinaNeural'],
    male: ['uz-UZ-SardorNeural'],
  },
};

// Gemini's preset voices are used when an OpenRouter key is configured. Edge TTS
// remains a fallback so speech playback still works during provider outages.
const GEMINI_VOICES: Record<TtsAccent, Record<TtsGender, string>> = {
  'en-US': { female: 'Kore', male: 'Puck' },
  'en-GB': { female: 'Zephyr', male: 'Charon' },
  'en-AU': { female: 'Aoede', male: 'Fenrir' },
  'uz-UZ': { female: 'Kore', male: 'Puck' },
};

function normalizeAccent(accent?: string): TtsAccent {
  if (accent === 'en-GB') return 'en-GB';
  if (accent === 'en-AU') return 'en-AU';
  if (accent === 'uz-UZ') return 'uz-UZ';
  return 'en-US';
}

async function generateEdgeTts(text: string, voice: string, timeoutMs = 8000): Promise<Buffer> {
  const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
  const tts = new MsEdgeTTS();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      reject(new Error(`Edge TTS timeout (${voice})`));
    }, timeoutMs);
  });
  const synthesis = async () => {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    if (timedOut) {
      tts.close();
      throw new Error(`Edge TTS timeout (${voice})`);
    }

    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) chunks.push(Buffer.from(chunk));
    const buf = Buffer.concat(chunks);
    if (buf.length < 128) throw new Error(`Empty Edge TTS buffer (${voice})`);
    return buf;
  };

  try {
    return await Promise.race([synthesis(), timeout]);
  } finally {
    clearTimeout(timer);
    try { tts.close(); } catch {}
  }
}

async function fetchGoogleFemaleTts(text: string, lang: string): Promise<Buffer> {
  const encoded = encodeURIComponent(text.slice(0, 500).trim());
  const googleTtsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encoded}`;
  const res = await fetch(googleTtsUrl, {
    signal: AbortSignal.timeout(6000),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error('Google TTS error');
  return Buffer.from(await res.arrayBuffer());
}

async function generateOpenRouterTts(
  text: string,
  gender: TtsGender,
  accent: TtsAccent
): Promise<SpeechAudio> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not configured');

  const voice = GEMINI_VOICES[accent][gender];
  const response = await fetch('https://openrouter.ai/api/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://yuacademy.uz',
      'X-Title': 'YU Academy',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-pro-tts',
      input: text,
      voice,
      response_format: 'wav',
      instructions: `Read the supplied ${accent === 'uz-UZ' ? 'Uzbek text' : 'English text'} verbatim in a clear, natural ${accent === 'uz-UZ' ? 'Uzbek' : accent === 'en-GB' ? 'British' : accent === 'en-AU' ? 'Australian' : 'American'} voice. Keep a calm, professional language-learning pace. Do not translate, add, or omit words.`,
      provider: { only: ['google-vertex/global'] },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`OpenRouter TTS ${response.status}: ${detail}`);
  }

  const contentType = response.headers.get('content-type') || '';
  const buf = Buffer.from(await response.arrayBuffer());
  if (!contentType.includes('audio') || buf.length < 128) {
    throw new Error('OpenRouter returned an invalid audio response');
  }
  return { buf, voice: `gemini-${voice}`, contentType: 'audio/wav' };
}

export function getCachedSpeechAudio(
  text: string,
  gender: TtsGender,
  accentInput?: string
): SpeechAudio | undefined {
  const cleanText = text.slice(0, 500).trim();
  const accent = normalizeAccent(accentInput);
  return serverAudioCache.get(`${accent}|${gender}|${cleanText}`);
}

/**
 * Synthesize or return cached audio for consistent gender & accent Neural TTS.
 */
export async function synthesizeSpeechAudio(
  text: string,
  gender: TtsGender,
  accentInput?: string
): Promise<SpeechAudio> {
  const cleanText = text.slice(0, 500).trim();
  const accent = normalizeAccent(accentInput);
  const cacheKey = `${accent}|${gender}|${cleanText}`;

  const cached = serverAudioCache.get(cacheKey);
  if (cached) {
    serverAudioCache.delete(cacheKey);
    serverAudioCache.set(cacheKey, cached);
    return cached;
  }

  const existing = serverInFlight.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    // Uzbek mode receives already-translated Uzbek text and uses native Uzbek
    // neural voices so it is spoken naturally rather than with an English voice.
    if (process.env.OPENROUTER_API_KEY && accent !== 'uz-UZ') {
      try {
        const entry = await generateOpenRouterTts(cleanText, gender, accent);
        cacheAudio(cacheKey, entry);
        return entry;
      } catch (error) {
        console.error('OpenRouter TTS failed; trying fallback voices:', error);
      }
    }

    const pair = VOICE_CHAINS[accent] || VOICE_CHAINS['en-US'];
    const candidates = gender === 'female' ? pair.female : pair.male;

    for (let i = 0; i < candidates.length; i++) {
      const voice = candidates[i];
      try {
        const timeout = i === 0 ? 8000 : 4500;
        const buf = await generateEdgeTts(cleanText, voice, timeout);
        const entry: SpeechAudio = { buf, voice, contentType: 'audio/mpeg' };
        cacheAudio(cacheKey, entry);
        return entry;
      } catch (edgeErr) {
        console.warn(`Edge TTS failed for ${voice}:`, edgeErr);
      }
    }

    // Strict guard: Google TTS is female only
    if (gender === 'female') {
      const langCode = accent === 'uz-UZ' ? 'uz' : accent === 'en-AU' ? 'en-AU' : accent === 'en-GB' ? 'en-GB' : 'en';
      const buf = await fetchGoogleFemaleTts(cleanText, langCode);
      const entry: SpeechAudio = { buf, voice: 'google-female', contentType: 'audio/mpeg' };
      cacheAudio(cacheKey, entry);
      return entry;
    }

    throw new Error('TTS unavailable for requested voice gender');
  })();

  serverInFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    serverInFlight.delete(cacheKey);
  }
}
