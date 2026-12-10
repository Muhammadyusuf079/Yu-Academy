import { isCorrectQuestionAnswer } from '@/lib/question-utils';
import { NextRequest, NextResponse } from 'next/server';
import { getAll6200MockTestPackages, getQuestionsForPackage } from '@/data/mock-test-catalog';
import { ALL_SAT_QUESTIONS } from '@/data/sat-questions';
import { CEFR_MULTILEVEL_POOL, TOEFL_IBT_POOL } from '@/data/cefr-toefl-pools';
import { ALL_IELTS_QUESTIONS } from '@/data/ielts-questions';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const { examType, examMode, candidateName, answers, packageId } = body ?? {};
    const pools = {
      SAT: ALL_SAT_QUESTIONS,
      IELTS: ALL_IELTS_QUESTIONS,
      CEFR: CEFR_MULTILEVEL_POOL,
      TOEFL: TOEFL_IBT_POOL,
    };
    if (typeof examType !== 'string' || !Object.prototype.hasOwnProperty.call(pools, examType) ||
        !answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return NextResponse.json({ success: false, error: 'Invalid exam or answers' }, { status: 400 });
    }

    const allQuestions = pools[examType as keyof typeof pools];
    const selectedPackage = typeof packageId === 'string'
      ? getAll6200MockTestPackages().find((item) => item.id === packageId && item.exam === examType)
      : undefined;
    if (packageId !== undefined && !selectedPackage) {
      return NextResponse.json({ success: false, error: 'Test package not found' }, { status: 404 });
    }

    const questions = selectedPackage
      ? getQuestionsForPackage(selectedPackage)
      : allQuestions.filter((question) => Object.prototype.hasOwnProperty.call(answers, question.id));
    let correctCount = 0;
    const questionResults: object[] = [];
    const skillsMap: Record<string, { total: number; correct: number }> = Object.create(null);

    for (const q of questions) {
      const userAnswer: unknown = Object.prototype.hasOwnProperty.call(answers, q.id) ? answers[q.id] : null;
      const sec = q.section || (examType === 'SAT' ? 'Quantitative Reasoning' : 'Reading Core');
      if (!skillsMap[sec]) {
        skillsMap[sec] = { total: 0, correct: 0 };
      }
      skillsMap[sec].total++;

      const isCorrect = isCorrectQuestionAnswer(q, userAnswer);
      if (isCorrect) {
        correctCount++;
        skillsMap[sec].correct++;
      }

      questionResults.push({
        id: q.id,
        section: q.section,
        isCorrect,
        userAnswer,
        correctIndex: q.correctIndex,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      });
    }

    const totalCount = questionResults.length;
    if (totalCount === 0) {
      return NextResponse.json({ success: false, error: 'No recognized answers' }, { status: 400 });
    }
    const percent = Math.round((correctCount / totalCount) * 100);
    const scoreDisplay = `${correctCount} / ${totalCount}`;

    const skillMatrix = Object.entries(skillsMap).map(([name, data]) => {
      const pct = Math.round((data.correct / Math.max(1, data.total)) * 100);
      return {
        name,
        total: data.total,
        correct: data.correct,
        percentage: pct,
        status: pct >= 80 ? 'Mastered' : pct >= 60 ? 'Developing' : 'Needs Practice',
      };
    });

    return NextResponse.json({
      success: true,
      examType,
      examMode,
      candidateName: candidateName || "O'quvchi",
      correctCount,
      totalCount,
      accuracyPercent: percent,
      scoreDisplay,
      evaluatedAt: new Date().toISOString(),
      skillMatrix,
      questionResults,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Evaluation API Error' },
      { status: 500 }
    );
  }
}
