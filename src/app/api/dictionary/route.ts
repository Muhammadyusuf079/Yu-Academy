import { NextRequest, NextResponse } from 'next/server';
import { getAll50000DictionaryWords } from '@/data/dictionary-expanded-generator';
import { DictionaryEntry } from '@/types';

export const dynamic = 'force-dynamic';

function readPositiveInteger(value: string | null, fallback: number): number {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export async function GET(request: NextRequest) {
  try {
    const ALL_WORDS = getAll50000DictionaryWords();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.toLowerCase().trim() || '';
    const category = searchParams.get('category')?.toLowerCase().trim() || 'all';
    const level = searchParams.get('level')?.toUpperCase().trim() || 'all';
    const band = searchParams.get('band')?.trim() || 'all';
    const topic = searchParams.get('topic')?.toLowerCase().trim() || 'all';
    const random = searchParams.get('random') === 'true';
    const stats = searchParams.get('stats') === 'true';

    // 1. Return platform dictionary statistics
    if (stats) {
      const levelCounts: Record<string, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
      const categoryCounts: Record<string, number> = { cefr: 0, ielts: 0, sat: 0, math: 0, toefl: 0 };
      const topicCounts: Record<string, number> = {};

      ALL_WORDS.forEach((item) => {
        if (item.level && levelCounts[item.level] !== undefined) {
          levelCounts[item.level]++;
        }
        if (item.category && categoryCounts[item.category] !== undefined) {
          categoryCounts[item.category]++;
        }
        if (item.topic) {
          topicCounts[item.topic] = (topicCounts[item.topic] || 0) + 1;
        }
      });

      return NextResponse.json({
        success: true,
        totalWords: ALL_WORDS.length,
        levelCounts,
        categoryCounts,
        topicCounts,
      });
    }

    // 3. Filter words by query, level, band, category and topic
    let results: DictionaryEntry[] = ALL_WORDS;

    if (search) {
      results = results.filter((item) => {
        return (
          item.word?.toLowerCase().includes(search) ||
          item.uz?.toLowerCase().includes(search) ||
          item.shortDef?.toLowerCase().includes(search) ||
          item.example?.toLowerCase().includes(search) ||
          item.synonyms?.some((s) => s.toLowerCase().includes(search))
        );
      });
    }

    if (category !== 'all') {
      results = results.filter((item) => item.category?.toLowerCase() === category);
    }

    if (level !== 'ALL' && level !== 'all') {
      results = results.filter((item) => item.level === level);
    }

    if (band !== 'all') {
      results = results.filter((item) => item.ieltsBand === band);
    }

    if (topic !== 'all') {
      results = results.filter((item) => item.topic === topic);
    }

    if (random) {
      if (results.length === 0) {
        return NextResponse.json({ success: false, error: 'No matching word' }, { status: 404 });
      }
      const word = results[Math.floor(Math.random() * results.length)];
      return NextResponse.json({ success: true, word });
    }

    // Pagination
    const page = readPositiveInteger(searchParams.get('page'), 1);
    const limit = Math.min(100, readPositiveInteger(searchParams.get('limit'), 40));
    const totalResults = results.length;
    const totalPages = Math.ceil(totalResults / limit);
    const paginatedWords = results.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      success: true,
      total: totalResults,
      page,
      limit,
      totalPages,
      words: paginatedWords,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Dictionary API Error' },
      { status: 500 }
    );
  }
}
