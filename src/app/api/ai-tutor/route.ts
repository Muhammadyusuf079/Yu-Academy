import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
    }
    const { type, question, essayText, examType } = body;

    // 1. Step-by-step Question Explainer
    if (type === 'explain_question') {
      const sec = typeof question?.section === 'string' ? question.section : 'Reading / Math';
      const isMath = sec.toLowerCase().includes('math');

      const explanation = {
        title: `YU Academy mashq bo‘yicha maslahat: ${sec} Tahlili`,
        step1: `1-QADAM (Kontekst va Shart): Savolda ${isMath ? 'matematik model va noma\'lumlarni aniqlaymiz' : 'matnning kalit dalillari va muallif g\'oyasi tahlil qilinadi'}.`,
        step2: `2-QADAM (Metodologiya): ${isMath ? 'Desmos formulasidan yoki algebraik qisqartirishdan foydalanamiz' : 'Kalit so\'zlar va kontekstual sinonimlarni matndan qidiramiz'}.`,
        step3: `3-QADAM (Mantiqiy Yechim): Javobingizni shart yoki matndagi dalillar bilan solishtiring.`,
        step4: `4-QADAM (Xulosa va Layfxak): Rasmiy imtihonda bu kabi savollarga 45 soniyadan oshmagan vaqt sarflash tavsiya etiladi.`,
        tip: isMath
          ? "Desmosda f(x) funksiyasini kiritib, kesishish nuqtalarini bosish orqali 10 soniyada yeching."
          : "Matnni to'liq o'qishdan oldin oxirgi gapdagi xulosaga e'tibor qarating.",
      };

      return NextResponse.json({
        success: true,
        type,
        explanation,
      });
    }

    // 2. IELTS Writing Task 2 AI Scorer
    if (type === 'evaluate_essay') {
      const text = typeof essayText === 'string' ? essayText.trim() : '';
      if (!text) {
        return NextResponse.json({ success: false, error: 'Insho matnini kiriting.' }, { status: 400 });
      }
      const wordCount = text.split(/\s+/).length;
      const evaluation = {
        wordCount,
        minimumRequired: 250,
        meetsWordMinimum: wordCount >= 250,
      };

      return NextResponse.json({
        success: true,
        type,
        evaluation,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'YU AI 2026 Tutor Service Active',
      examType: examType || 'SAT/IELTS',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
