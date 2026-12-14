'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

const exams = ['SAT', 'IELTS', 'CEFR', 'TOEFL'] as const;
type Exam = (typeof exams)[number];

const math = [
  { prompt: 'If 3x + 5 = 20, what is x?', options: ['4', '6', '5'], answer: 2 },
  { prompt: 'A price drops from $80 to $60. What is the percent decrease?', options: ['25%', '20%', '33%'], answer: 0 },
];
const language = [
  { prompt: 'Choose the correct sentence.', options: ['She have lived here since May.', 'She has lived here since May.', 'She lives here since May.'], answer: 1 },
  { prompt: 'Complete the sentence: If I had known about the change, I ___ earlier.', options: ['will leave', 'would leave', 'would have left'], answer: 2 },
];
const reading = [
  { prompt: 'The library stayed open later during exams so that students had a quiet place to study. Why did the library change its hours?', options: ['To give students more study time', 'To hold exams in the library', 'To close during the day'], answer: 0 },
  { prompt: 'A town added bike lanes. Cycling trips rose, but fuel sales were unchanged. Which statement is supported?', options: ['Drivers switched to bikes', 'Cycling increased', 'Fuel sales fell'], answer: 1 },
];

const storageKey = 'yu_diagnostic_plan_v1';
const panelStyle = 'rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6';
const buttonStyle = 'rounded-xl border border-teal-200 px-3 py-2 text-sm font-semibold transition-colors hover:bg-teal-50 aria-pressed:border-teal-800 aria-pressed:bg-teal-800 aria-pressed:text-white dark:border-teal-800 dark:hover:bg-teal-950 dark:aria-pressed:bg-teal-800';
type Result = { exam: Exam; answers: number[]; day: string; completed: string[] };

function readResult(): Result | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (value && exams.includes(value.exam) && Array.isArray(value.answers) && value.answers.length === 4
      && value.answers.every((answer: unknown) => Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) < 3)
      && typeof value.day === 'string' && Array.isArray(value.completed)) {
      return value;
    }
  } catch {}
  return null;
}

function today() {
  return new Date().toLocaleDateString('sv-SE');
}

export default function StudyPlan() {
  const { tx } = useLanguage();
  const [exam, setExam] = useState<Exam>('SAT');
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [ready, setReady] = useState(false);
  const reviewRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const saved = readResult();
    if (saved) {
      setExam(saved.exam);
      setResult(saved);
    }
    setReady(true);
  }, []);

  function save(next: Result) {
    setResult(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  }

  const questions = [...(exam === 'SAT' ? math : language), ...reading];
  const score = questions.filter((question, index) => result?.answers[index] === question.answer).length;
  const firstSkillScore = questions.slice(0, 2).filter((question, index) => result?.answers[index] === question.answer).length;
  const focusFirstSkill = firstSkillScore <= score - firstSkillScore;
  const focus = focusFirstSkill
    ? exam === 'SAT' ? tx('Matematika', 'Математика', 'Math') : tx('Grammatika', 'Грамматика', 'Grammar')
    : tx('O‘qib tushunish', 'Понимание текста', 'Reading comprehension');
  const examFilter = exam === 'SAT'
    ? focusFirstSkill ? 'sat_math' : 'sat_rw'
    : exam === 'IELTS' ? 'ielts_reading' : exam.toLowerCase();
  const practice = { id: 'practice', label: tx('Mos sinov testini ishlang', 'Пройдите подходящий тест', 'Take the recommended practice test'), href: `/tests?exam=${examFilter}` };
  const guide = { id: 'guide', label: tx('Imtihon qo‘llanmasini o‘qing', 'Прочитайте руководство', 'Read the exam guide'), href: `/guides/${exam.toLowerCase()}` };
  const review = { id: 'review', label: tx('Test javoblarini ko‘rib chiqing', 'Разберите ответы', 'Review the quiz answers'), href: '#yu-diagnostic-review' };
  const tasks = score < 3 ? [review, guide, practice] : [practice, guide, review];
  const day = ready ? today() : '';
  const completed = result?.day === day ? result.completed : [];
  const progress = tasks.filter((task) => completed.includes(task.id)).length;

  return (
    <section id="yu-study-plan" aria-labelledby="yu-study-title" className="my-6 w-full max-w-7xl scroll-mt-24 rounded-[1.75rem] border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-900 dark:bg-teal-950/30 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <h2 id="yu-study-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
            {result ? tx('Bugungi o‘quv rejam', 'Мой план на сегодня', 'My study plan for today') : tx('Boshlang‘ich test', 'Входной тест', 'Placement quiz')}
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {result
              ? tx(`Natija: ${score}/4. Asosiy mashq: ${focus}.`, `Результат: ${score}/4. Тема: ${focus}.`, `Score: ${score}/4. Focus: ${focus}.`)
              : tx('Imtihonni tanlang va 4 savolga javob bering. Natijaga qarab bugungi rejangiz tuziladi.', 'Выберите экзамен и ответьте на 4 вопроса. По результату составим план на сегодня.', 'Choose an exam and answer 4 questions to get your study plan.')}
          </p>
          {result ? (
            <button type="button" className={`mt-4 ${buttonStyle}`} onClick={() => { setAnswers([]); setResult(null); }}>
              {tx('Testni qayta ishlash', 'Пройти тест заново', 'Retake quiz')}
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={tx('Imtihon', 'Экзамен', 'Exam')}>
              {exams.map((item) => (
                <button key={item} type="button" className={buttonStyle} aria-pressed={exam === item} onClick={() => { if (item !== exam) { setExam(item); setAnswers([]); } }}>
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={panelStyle}>
          {!ready ? <p role="status">{tx('Yuklanmoqda…', 'Загрузка…', 'Loading…')}</p> : result ? (
            <>
              <div className="mb-4 flex items-center gap-3">
                <div role="progressbar" aria-label={tx('Bajarilgan mashqlar', 'Выполнено', 'Completed tasks')} aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={progress} className="flex flex-1 gap-1.5">
                  {tasks.map((task, index) => <span key={task.id} className={`h-2 flex-1 rounded-full ${index < progress ? 'bg-teal-600' : 'bg-slate-200 dark:bg-slate-700'}`} />)}
                </div>
                <span className="text-sm font-semibold tabular-nums">{progress}/{tasks.length}</span>
              </div>
              <ul className="space-y-2">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                    <button type="button" aria-pressed={completed.includes(task.id)} aria-label={task.label} className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-400 aria-pressed:border-teal-700 aria-pressed:bg-teal-700 aria-pressed:text-white"
                      onClick={() => save({ ...result, day: today(), completed: completed.includes(task.id) ? completed.filter((id) => id !== task.id) : [...completed, task.id] })}>
                      {completed.includes(task.id) && <Check aria-hidden="true" size={16} />}
                    </button>
                    <Link href={task.href} onClick={() => { if (task.id === review.id && reviewRef.current) reviewRef.current.open = true; }} className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1 text-sm font-medium hover:underline">
                      {task.label}<ArrowUpRight aria-hidden="true" size={16} className="shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
              <details ref={reviewRef} id="yu-diagnostic-review" className="mt-4 scroll-mt-24 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
                <summary className="cursor-pointer font-semibold">{tx('To‘g‘ri javoblar', 'Правильные ответы', 'Correct answers')}</summary>
                <ol className="mt-2 list-decimal space-y-2 pl-5" lang="en">
                  {questions.map((question, index) => <li key={question.prompt}>{question.prompt} <strong>{question.options[question.answer]}</strong>{result.answers[index] !== question.answer && <span className="block text-rose-700 dark:text-rose-300">Your answer: {question.options[result.answers[index]]}</span>}</li>)}
                </ol>
              </details>
            </>
          ) : (
            <fieldset key={answers.length}>
              <legend className="mb-3 text-sm font-semibold text-teal-800 dark:text-teal-300">
                {tx('Savol', 'Вопрос', 'Question')} {answers.length + 1}/{questions.length}
              </legend>
              <div lang="en">
                <p className="mb-4 font-semibold">{questions[answers.length].prompt}</p>
                <div className="grid gap-2">
                  {questions[answers.length].options.map((option, index) => (
                    <button key={option} type="button" className={`${buttonStyle} text-left`} onClick={() => {
                      const next = [...answers, index];
                      if (next.length === questions.length) save({ exam, answers: next, day: today(), completed: [] });
                      else setAnswers(next);
                    }}>{option}</button>
                  ))}
                </div>
              </div>
            </fieldset>
          )}
        </div>
      </div>
    </section>
  );
}
