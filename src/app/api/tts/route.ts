import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

async function generateEdgeTts(text: string, voice: string): Promise<Buffer> {
  const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  return new Promise<Buffer>((resolve, reject) => {
    const timer = setTimeout(() => {
      try { tts.close(); } catch {}
      reject(new Error('Edge TTS timeout'));
    }, 4500);

    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    audioStream.on('data', (c: Buffer) => chunks.push(c));
    audioStream.on('end', () => {
      clearTimeout(timer);
      try { tts.close(); } catch {}
      resolve(Buffer.concat(chunks));
    });
    audioStream.on('error', (err: any) => {
      clearTimeout(timer);
      try { tts.close(); } catch {}
      reject(err);
    });
  });
}

async function fetchGoogleTts(text: string, lang: string): Promise<ArrayBuffer> {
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
  const gender = searchParams.get('gender') || 'female';
  const accent = searchParams.get('accent') || 'en-US';

  if (!text) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }

  const cleanText = text.slice(0, 500).trim();

  // Select authentic Neural Female vs Male voice per accent
  const voiceMap: Record<string, { female: string; male: string }> = {
    'en-US': { female: 'en-US-JennyNeural', male: 'en-US-GuyNeural' },
    'en-GB': { female: 'en-GB-SoniaNeural', male: 'en-GB-RyanNeural' },
    'en-AU': { female: 'en-AU-NatashaNeural', male: 'en-AU-WilliamNeural' },
  };
  const pair = voiceMap[accent] || voiceMap['en-US'];
  const targetVoice = gender === 'female' ? pair.female : pair.male;

  try {
    const edgeAudioBuffer = await generateEdgeTts(cleanText, targetVoice);
    return new NextResponse(new Uint8Array(edgeAudioBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  } catch (edgeErr) {
    console.warn('Edge TTS fallback to Google:', edgeErr);
    try {
      // Fallback to Google Translate TTS
      const googleBuffer = await fetchGoogleTts(cleanText, gender === 'female' ? 'en' : 'en-uk');
      return new NextResponse(googleBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
        },
      });
    } catch (googleErr) {
      console.error('All TTS upstream providers failed:', googleErr);
      return NextResponse.json({ error: 'TTS unavailable' }, { status: 502 });
    }
  }
}
