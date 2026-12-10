import { NextRequest, NextResponse } from 'next/server';
import { ALL_SAT_QUESTIONS, SAT_MATH_FULL_2026, SAT_RW_FULL_2026 } from '@/data/sat-questions';
import { ALL_IELTS_QUESTIONS, IELTS_READING_FULL_2026, IELTS_LISTENING_FULL_2026, IELTS_WRITING_FULL_2026 } from '@/data/ielts-questions';
import { CEFR_MULTILEVEL_POOL, TOEFL_IBT_POOL } from '@/data/cefr-toefl-pools';
import { getAll6200MockTestPackages, getSeparatedTestDatabases, getQuestionsForPackage } from '@/data/mock-test-catalog';
import { Question } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const exam = (searchParams.get('exam') || 'SAT').toUpperCase();
    if (!['SAT', 'IELTS', 'CEFR', 'TOEFL'].includes(exam)) {
      return NextResponse.json({ success: false, error: 'Invalid exam' }, { status: 400 });
    }
    const mode = searchParams.get('mode') || (exam === 'SAT' ? 'SAT_MOCK_1' : `${exam}_MOCK_1`);
    const questionId = searchParams.get('id');
    const pkgId = searchParams.get('pkg');
    const catalogStats = searchParams.get('catalog') === 'true';

    // 1. Separated certificate database summary & counts
    if (catalogStats) {
      const dbs = getSeparatedTestDatabases();
      return NextResponse.json({
        success: true,
        totalTests: getAll6200MockTestPackages().length,
        databases: {
          sat_math: dbs.sat_math.length,
          sat_rw: dbs.sat_rw.length,
          ielts_reading: dbs.ielts_reading.length,
          ielts_listening: dbs.ielts_listening.length,
          ielts_writing: dbs.ielts_writing.length,
          cefr: dbs.cefr.length,
          toefl: dbs.toefl.length,
        },
      });
    }

    // 2. Fetch specific Mock Test Package from the 6,200+ separated tests catalog
    if (pkgId) {
      const pkg = getAll6200MockTestPackages().find((p) => p.id === pkgId);
      if (!pkg) {
        return NextResponse.json({ success: false, error: 'Test package not found' }, { status: 404 });
      }
      const questions = getQuestionsForPackage(pkg);
      return NextResponse.json({
        success: true,
        package: pkg,
        exam: pkg.exam,
        totalQuestions: questions.length,
        durationMinutes: pkg.timeMinutes,
        questions,
      });
    }

    // 3. Single question fetch across separated pools
    if (questionId) {
      const allPool = [...ALL_SAT_QUESTIONS, ...ALL_IELTS_QUESTIONS, ...CEFR_MULTILEVEL_POOL, ...TOEFL_IBT_POOL];
      const target = allPool.find((q) => q.id === questionId);
      if (!target) {
        return NextResponse.json({ success: false, error: 'Question not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, question: target });
    }

    let pool: Question[] = [];

    // Strict per-certificate database selection
    if (exam === 'SAT') {
      if (mode === 'SAT_MATH') {
        pool = SAT_MATH_FULL_2026;
      } else if (mode === 'SAT_RW') {
        pool = SAT_RW_FULL_2026;
      } else if (mode === 'SAT_MOCK_2') {
        pool = ALL_SAT_QUESTIONS.slice(54, 108);
      } else if (mode === 'SAT_MOCK_3') {
        pool = ALL_SAT_QUESTIONS.slice(108, 162);
      } else {
        pool = ALL_SAT_QUESTIONS.slice(0, 54);
      }
    } else if (exam === 'CEFR') {
      pool = CEFR_MULTILEVEL_POOL;
    } else if (exam === 'TOEFL') {
      pool = TOEFL_IBT_POOL;
    } else {
      if (mode === 'IELTS_READING') {
        pool = IELTS_READING_FULL_2026;
      } else if (mode === 'IELTS_LISTENING') {
        pool = IELTS_LISTENING_FULL_2026;
      } else if (mode === 'IELTS_WRITING') {
        pool = IELTS_WRITING_FULL_2026;
      } else if (mode.startsWith('IELTS_MOCK_')) {
        const mockNum = Math.max(1, parseInt(mode.replace('IELTS_MOCK_', ''), 10) || 1);
        const start = ((mockNum - 1) * 40) % Math.max(1, ALL_IELTS_QUESTIONS.length - 40);
        pool = ALL_IELTS_QUESTIONS.slice(start, start + 54);
      } else {
        pool = ALL_IELTS_QUESTIONS.slice(0, 54);
      }
    }

    const targetSize = exam === 'CEFR' ? 35 : exam === 'TOEFL' ? 30 : 54;
    const isSectionMode = ['SAT_MATH', 'SAT_RW', 'IELTS_READING', 'IELTS_LISTENING', 'IELTS_WRITING'].includes(mode);
    if (!isSectionMode && pool.length < targetSize) {
      const backup =
        exam === 'SAT'
          ? ALL_SAT_QUESTIONS
          : exam === 'CEFR'
          ? CEFR_MULTILEVEL_POOL
          : exam === 'TOEFL'
          ? TOEFL_IBT_POOL
          : ALL_IELTS_QUESTIONS;
      const needed = targetSize - pool.length;
      const additional = backup.filter((q) => !pool.some((p) => p.id === q.id)).slice(0, needed);
      pool = [...pool, ...additional];
    }
    pool = pool.slice(0, targetSize);

    return NextResponse.json({
      success: true,
      exam,
      mode,
      totalQuestions: pool.length,
      durationMinutes: exam === 'SAT' ? (mode === 'SAT_MATH' ? 70 : 64) : exam === 'CEFR' ? 45 : exam === 'TOEFL' ? 40 : 60,
      questions: pool,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Tests API Error' },
      { status: 500 }
    );
  }
}
