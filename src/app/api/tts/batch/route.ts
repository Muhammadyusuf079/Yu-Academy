import { NextRequest, NextResponse } from 'next/server';
import { synthesizeSpeechAudio, TtsAccent, TtsGender } from '@/lib/server-tts';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawTexts: unknown[] = Array.isArray(body?.texts) ? body.texts : [];
    const gender: TtsGender = body?.gender === 'male' ? 'male' : 'female';
    const accent: TtsAccent =
      body?.accent === 'uz-UZ' ? 'uz-UZ' : body?.accent === 'en-GB' ? 'en-GB' : body?.accent === 'en-AU' ? 'en-AU' : 'en-US';

    const uniqueTexts = Array.from(
      new Set(
        rawTexts
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.slice(0, 260).trim())
          .filter(Boolean)
      )
    ).slice(0, 24);

    if (uniqueTexts.length === 0) {
      return NextResponse.json({ success: true, audio: {} });
    }

    const audioMap: Record<string, string> = Object.create(null);
    const audioContentTypes: Record<string, string> = Object.create(null);
    let resolvedVoice = '';

    // Concurrent worker pool (6 workers) to synthesize all words/phrases fast in one HTTP call
    let cursor = 0;
    const workerCount = Math.min(6, uniqueTexts.length);
    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (cursor < uniqueTexts.length) {
          const item = uniqueTexts[cursor++];
          try {
            const { buf, voice, contentType } = await synthesizeSpeechAudio(item, gender, accent);
            audioMap[item] = buf.toString('base64');
            audioContentTypes[item] = contentType;
            if (!resolvedVoice) resolvedVoice = voice;
          } catch {
            // Skip failed single item without failing the entire batch
          }
        }
      })
    );

    return NextResponse.json({
      success: true,
      gender,
      accent,
      voice: resolvedVoice,
      audio: audioMap,
      audioContentTypes,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Batch TTS error' },
      { status: 500 }
    );
  }
}
