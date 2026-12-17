export type TtsAccent = 'en-US' | 'en-GB' | 'en-AU' | 'uz-UZ';

export const TTS_ACCENTS: readonly TtsAccent[] = ['en-US', 'en-GB', 'en-AU', 'uz-UZ'];
export const ENGLISH_TTS_ACCENTS: readonly TtsAccent[] = ['en-US', 'en-GB', 'en-AU'];

export function getTtsAccentLabel(accent: TtsAccent): string {
  if (accent === 'en-US') return '🇺🇸 US';
  if (accent === 'en-GB') return '🇬🇧 UK';
  if (accent === 'en-AU') return '🇦🇺 AU';
  return '🇺🇿 Tarjima';
}
