import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/m4a',
  'audio/aac',
  'application/octet-stream',
]);

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Speech transcription is not configured.' }, { status: 503 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_AUDIO_BYTES + 64 * 1024) {
    return NextResponse.json({ error: 'Audio is too large. Please record a shorter answer.' }, { status: 413 });
  }

  try {
    const form = await request.formData();
    const audio = form.get('audio');
    const language = form.get('language');
    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json({ error: 'A recorded audio file is required.' }, { status: 400 });
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: 'Audio is too large. Please record a shorter answer.' }, { status: 413 });
    }
    const mime = audio.type.toLowerCase().split(';')[0];
    if (!ALLOWED_AUDIO_TYPES.has(mime)) {
      return NextResponse.json({ error: 'This audio format is not supported.' }, { status: 415 });
    }

    const upstreamForm = new FormData();
    upstreamForm.append('file', audio, audio.name || 'speaking-answer.webm');
    upstreamForm.append('model', 'openai/whisper-large-v3-turbo');
    if (typeof language === 'string' && /^[a-z]{2}$/i.test(language)) {
      upstreamForm.append('language', language.toLowerCase());
    }

    const response = await fetch('https://openrouter.ai/api/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'https://yuacademy.uz',
        'X-Title': 'YU Academy',
      },
      body: upstreamForm,
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 500);
      console.error(`OpenRouter STT error ${response.status}:`, detail);
      return NextResponse.json({ error: 'Could not transcribe the recording. Please try again.' }, { status: 502 });
    }

    const result = await response.json();
    if (typeof result?.text !== 'string') {
      return NextResponse.json({ error: 'The transcription provider returned no transcript.' }, { status: 502 });
    }

    return NextResponse.json(
      { text: result.text.trim(), usage: result.usage || null },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (error) {
    console.error('Speech transcription failed:', error);
    return NextResponse.json({ error: 'Speech transcription is temporarily unavailable.' }, { status: 502 });
  }
}
