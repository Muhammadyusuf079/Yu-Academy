const translationCache = new Map<string, string>();

export async function translateToUzbek(text: string): Promise<string> {
  const clean = text.trim();
  const cached = translationCache.get(clean);
  if (cached) return cached;

  const response = await fetch('/api/translate/uzbek', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || typeof payload.translation !== 'string') {
    throw new Error(payload.error || 'Tarjima qilib bo‘lmadi.');
  }
  translationCache.set(clean, payload.translation);
  return payload.translation;
}
