import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// In-memory LRU cache so repeated sentences & words return in <1ms using the exact same voice
const MAX_SERVER_TTS_CACHE = 400;
const serverAudioCache = new Map<string, { buf: Buffer; voice: string }>();

async function generateEdgeTts(text: string, voice: string, timeoutMs = 8500): Promise<Buffer> {
  const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  return new Promise<Buffer>((resolve, reject) => {
    const timer = setTimeout(() => {
      try { tts.close(); } catch {}
      reject(new Error(`Edge TTS timeout (${voice})`));
    }, timeoutMs);

    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    audioStream.on('data', (c: Buffer) => chunks.push(c));
    audioStream.on('end', () => {
      clearTimeout(timer);
      try { tts.close(); } catch {}
      const buf = Buffer.concat(chunks);
      if (buf.length < 128) {
        reject(new Error(`Empty Edge TTS buffer (${voice})`));
        return;
      }
      resolve(buf);
    });
    audioStream.on('error', (err: any) => {
      clearTimeout(timer);
      try { tts.close(); } catch {}
      reject(err);
    });
  });
}

async function fetchGoogleFemaleTts(text: string, lang: string): Promise<ArrayBuffer> {
  const encoded = encodeURIComponent(text.slice(0, 500).trim());
  const googleTtsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encoded}`;
  const res = await fetch(googleTtsUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error('Google TTS error');
  return res.arrayBuffer();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get('text');
  const gender = searchParams.get('gender') === 'male' ? 'male' : 'female';
  const accent = searchParams.get('accent') || 'en-US';

  if (!text) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }

  const cleanText = text.slice(0, 500).trim();

  // Strict gender-locked Neural Voice chains per accent
  const voiceChains: Record<string, { female: string[]; male: string[] }> = {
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
  };

  const pair = voiceChains[accent] || voiceChains['en-US'];
  const candidates = gender === 'female' ? pair.female : pair.male;
  const cacheKey = `${accent}|${gender}|${cleanText}`;

  const cached = serverAudioCache.get(cacheKey);
  if (cached) {
    return new NextResponse(new Uint8Array(cached.buf), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'X-TTS-Gender': gender,
        'X-TTS-Voice': cached.voice,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  }

  for (let i = 0; i < candidates.length; i++) {
    const voice = candidates[i];
    try {
      const timeout = i === 0 ? 8000 : 5000;
      const edgeAudioBuffer = await generateEdgeTts(cleanText, voice, timeout);
      if (serverAudioCache.size >= MAX_SERVER_TTS_CACHE) {
        const oldest = serverAudioCache.keys().next().value;
        if (oldest) serverAudioCache.delete(oldest);
      }
      serverAudioCache.set(cacheKey, { buf: edgeAudioBuffer, voice });
      return new NextResponse(new Uint8Array(edgeAudioBuffer), {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'X-TTS-Gender': gender,
          'X-TTS-Voice': voice,
          'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
        },
      });
    } catch (edgeErr) {
      console.warn(`Edge TTS failed for ${voice}:`, edgeErr);
    }
  }

  // IMPORTANT: Google Translate TTS is strictly FEMALE.
  // Never serve Google Female TTS when Male gender was requested!
  if (gender === 'female') {
    try {
      const langCode = accent === 'en-AU' ? 'en-AU' : accent === 'en-GB' ? 'en-GB' : 'en';
      const googleBuffer = await fetchGoogleFemaleTts(cleanText, langCode);
      return new NextResponse(googleBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'X-TTS-Gender': 'female',
          'X-TTS-Voice': 'google-female',
          'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
        },
      });
    } catch (googleErr) {
      console.error('Google TTS fallback failed:', googleErr);
    }
  }

  return NextResponse.json({ error: 'TTS unavailable for requested voice gender' }, { status: 502 });
}
