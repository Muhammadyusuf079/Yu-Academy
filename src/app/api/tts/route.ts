import { NextRequest, NextResponse } from 'next/server';
import { synthesizeSpeechAudio } from '@/lib/server-tts';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get('text');
  const gender = searchParams.get('gender') === 'male' ? 'male' : 'female';
  const accent = searchParams.get('accent') || 'en-US';

  if (!text || !text.trim()) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }

  try {
    const { buf, voice, contentType } = await synthesizeSpeechAudio(text, gender, accent);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'X-TTS-Gender': gender,
        'X-TTS-Voice': voice,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  } catch (err) {
    console.error('TTS error:', err);
    return NextResponse.json({ error: 'TTS unavailable for requested voice gender' }, { status: 502 });
  }
}
