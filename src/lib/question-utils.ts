import { Question } from '@/types';

/**
 * Deterministic hash from question ID so option shuffling is stable between
 * server /api/tests, /api/tests/evaluate, and client /questions views.
 */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministically shuffles a Question's multiple-choice options while preserving
 * exact `correctIndex` accuracy. Skips grid-in questions or single-option questions.
 */
export function shuffleQuestionChoices(q: Question): Question {
  if (q.isGridIn || !Array.isArray(q.options) || q.options.length <= 1) {
    return q;
  }

  const len = q.options.length;
  const rawIdx = typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < len ? q.correctIndex : 0;
  const tagged = q.options.map((opt, idx) => ({
    opt,
    isCorrect: idx === rawIdx,
  }));

  let seed = hashString(q.id || q.question || 'yu-2026');
  for (let i = tagged.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }

  return {
    ...q,
    options: tagged.map((t) => t.opt),
    correctIndex: Math.max(0, tagged.findIndex((t) => t.isCorrect)),
  };
}

export function shuffleQuestionListChoices(questions: Question[]): Question[] {
  return questions.map(shuffleQuestionChoices);
}

export function isCorrectQuestionAnswer(question: Question, answer: unknown): boolean {
  if (typeof answer !== 'string' && typeof answer !== 'number') return false;
  const text = String(answer).trim();
  if (!text) return false;

  if (question.isGridIn || !question.options?.length) {
    return question.correctAnswer != null &&
      text.toLowerCase() === String(question.correctAnswer).trim().toLowerCase();
  }

  if (!/^\d+$/.test(text)) return false;
  const selected = Number(text);
  return selected < question.options.length && selected === question.correctIndex;
}
