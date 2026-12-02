/**
 * Shared Shadowing Pronunciation & Real-Time Acoustic Analysis Engine
 */

export interface ShadowingEvaluation {
  similarityScore: number;
  intonationScore: number;
  fluencyScore: number;
  totalWords: number;
  correctWords: number;
  bandBadge: string;
  spokenText: string;
  sttUnavailable: boolean;
  acousticOnly: boolean;
  silenceDetected: boolean;
  words: { original: string; clean: string; isCorrect: boolean }[];
}

export interface AcousticStats {
  peakRms: number;
  avgRms: number;
  voicedFrames: number;
  totalFrames: number;
  durationSec: number;
  voicedDurationSec?: number;
  voicedEnvelope?: number[];
}

export function evaluateShadowingAttempt(
  targetSentence: string,
  spoken: string,
  acoustic: AcousticStats
): ShadowingEvaluation {
  const targetWords = targetSentence.split(/\s+/).filter(Boolean);
  const spokenTokens = (spoken || '')
    .toLowerCase()
    .replace(/[^\w\s']/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const usedTokenIndices = new Set<number>();
  let correctCount = 0;
  let lastMatchIdx = -1;
  let orderedMatches = 0;

  const evaluatedWords = targetWords.map((original) => {
    const clean = original.toLowerCase().replace(/[^\w']/g, '');
    const matchIdx = spokenTokens.findIndex((tok, tIdx) => {
      if (usedTokenIndices.has(tIdx)) return false;
      if (tok === clean) return true;
      if (clean.length >= 4 && Math.abs(tok.length - clean.length) <= 1) {
        let dist = Math.abs(tok.length - clean.length);
        for (let i = 0; i < Math.min(tok.length, clean.length); i++) {
          if (tok[i] !== clean[i]) dist++;
        }
        return dist <= 1;
      }
      return false;
    });

    const isCorrect = matchIdx !== -1;
    if (isCorrect) {
      usedTokenIndices.add(matchIdx);
      correctCount++;
      if (matchIdx >= lastMatchIdx) {
        orderedMatches++;
        lastMatchIdx = matchIdx;
      }
    }
    return { original, clean, isCorrect };
  });

  const expectedSec = Math.max(1.5, targetWords.length / 2.25);
  const elapsedSec = Math.max(0.8, acoustic.durationSec || expectedSec);
  const paceRatio = Math.min(expectedSec, elapsedSec) / Math.max(expectedSec, elapsedSec);
  const voicedRatio =
    acoustic.totalFrames > 0 ? acoustic.voicedFrames / acoustic.totalFrames : 0;

  // Did the user actually speak audibly into the microphone?
  const audibleSpeech = acoustic.peakRms >= 0.018 && voicedRatio >= 0.08 && elapsedSec >= 0.5;

  // Case 1: Silence — neither spoken words nor audible mic waveform
  if (spokenTokens.length === 0 && !audibleSpeech) {
    return {
      similarityScore: 0,
      intonationScore: 0,
      fluencyScore: 0,
      totalWords: targetWords.length,
      correctWords: 0,
      bandBadge: 'Ovoz aniqlanmadi (0%)',
      spokenText: '',
      sttUnavailable: false,
      acousticOnly: false,
      silenceDetected: true,
      words: evaluatedWords,
    };
  }

  // Case 2: User clearly spoke (real audio blob + PCM waveform captured), but browser SpeechRecognition did not emit text
  // Use proportional syllable/word energy envelope alignment over the actual recorded audio waveform
  if (spokenTokens.length === 0 && audibleSpeech) {
    const env = acoustic.voicedEnvelope && acoustic.voicedEnvelope.length > 0 ? acoustic.voicedEnvelope : [];
    const voicedSec = Math.max(0.4, acoustic.voicedDurationSec || elapsedSec);
    const timeCoverage = Math.min(1.0, voicedSec / Math.max(1.2, expectedSec * 0.72));
    const maxCoveredWords = Math.max(
      1,
      Math.min(targetWords.length, Math.round(targetWords.length * timeCoverage))
    );

    const coveredWords = evaluatedWords.slice(0, maxCoveredWords);
    const totalWeight = coveredWords.reduce((acc, w) => acc + Math.max(2, w.clean.length), 0) || 1;
    const baseline = Math.max(0.015, acoustic.avgRms);

    let cursor = 0;
    let acousticCorrect = 0;

    const acousticWords = evaluatedWords.map((w, idx) => {
      if (idx >= maxCoveredWords) {
        return { ...w, isCorrect: false };
      }

      const weight = Math.max(2, w.clean.length);
      if (env.length === 0) {
        const isOk = idx < Math.max(1, Math.round(maxCoveredWords * Math.min(0.88, voicedRatio * 1.35)));
        if (isOk) acousticCorrect++;
        return { ...w, isCorrect: isOk };
      }

      const b0 = Math.min(env.length - 1, Math.floor((cursor / totalWeight) * env.length));
      cursor += weight;
      const b1 = Math.max(b0 + 1, Math.min(env.length, Math.ceil((cursor / totalWeight) * env.length)));
      const slice = env.slice(b0, b1);

      let slicePeak = 0;
      let sliceSum = 0;
      for (let k = 0; k < slice.length; k++) {
        if (slice[k] > slicePeak) slicePeak = slice[k];
        sliceSum += slice[k];
      }
      const sliceAvg = slice.length > 0 ? sliceSum / slice.length : 0;

      const isOk = slicePeak >= Math.max(0.016, baseline * 0.65) && sliceAvg >= Math.max(0.011, baseline * 0.52);
      if (isOk) acousticCorrect++;
      return { ...w, isCorrect: isOk };
    });

    const similarityScore =
      targetWords.length > 0 ? Math.round((acousticCorrect / targetWords.length) * 100) : 0;
    const fluencyScore = Math.min(
      98,
      Math.max(25, Math.round(similarityScore * 0.5 + paceRatio * 30 + Math.min(1, voicedRatio * 1.45) * 20))
    );
    const intonationScore = Math.min(
      96,
      Math.max(28, Math.round(similarityScore * 0.45 + Math.min(1, acoustic.peakRms * 5.2) * 35 + fluencyScore * 0.2))
    );

    let bandBadge = 'Qayta urinib ko‘ring (< Band 5.5)';
    if (similarityScore >= 90) bandBadge = 'IELTS Band 8.5–9.0 (Akustik Oliy Natija)';
    else if (similarityScore >= 78) bandBadge = 'IELTS Band 8.0 (Kuchli Talaffuz)';
    else if (similarityScore >= 62) bandBadge = 'IELTS Band 7.0–7.5 (Yaxshi)';
    else if (similarityScore >= 40) bandBadge = 'IELTS Band 6.0–6.5 (O‘rtacha)';

    return {
      similarityScore,
      intonationScore,
      fluencyScore,
      totalWords: targetWords.length,
      correctWords: acousticCorrect,
      bandBadge,
      spokenText: '',
      sttUnavailable: true,
      acousticOnly: true,
      silenceDetected: false,
      words: acousticWords,
    };
  }

  // Case 3: Real Speech-to-Text + Real Acoustic Energy Combined Analysis
  const similarityScore =
    targetWords.length > 0 ? Math.round((correctCount / targetWords.length) * 100) : 0;
  const orderScore =
    targetWords.length > 0 ? Math.round((orderedMatches / targetWords.length) * 100) : 0;

  const intonationScore = Math.min(
    100,
    Math.round(similarityScore * 0.65 + orderScore * 0.25 + (audibleSpeech ? 10 * Math.min(1, voicedRatio * 1.4) : 0))
  );
  const fluencyScore = Math.min(
    100,
    Math.round(similarityScore * 0.6 + paceRatio * 100 * 0.28 + Math.min(1, voicedRatio * 1.35) * 12)
  );

  let bandBadge = 'Qayta urinib ko‘ring (< Band 5.5)';
  if (similarityScore >= 90) bandBadge = 'IELTS Band 8.5–9.0 (Oliy Natija)';
  else if (similarityScore >= 78) bandBadge = 'IELTS Band 8.0 (Kuchli)';
  else if (similarityScore >= 62) bandBadge = 'IELTS Band 7.0–7.5 (Yaxshi)';
  else if (similarityScore >= 40) bandBadge = 'IELTS Band 6.0–6.5 (O‘rtacha)';

  return {
    similarityScore,
    intonationScore,
    fluencyScore,
    totalWords: targetWords.length,
    correctWords: correctCount,
    bandBadge,
    spokenText: spoken.trim(),
    sttUnavailable: false,
    acousticOnly: false,
    silenceDetected: false,
    words: evaluatedWords,
  };
}
