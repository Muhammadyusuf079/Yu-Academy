'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

const tracks = ['sat', 'ielts', 'cefr', 'toefl'] as const;
type Track = (typeof tracks)[number];
type Progress = Partial<Record<Track, number[]>>;

const storageKey = 'yu_study_plan_v1';

export default function StudyPlan() {
  const { tx } = useLanguage();
  const [track, setTrack] = useState<Track>('sat');
  const [progress, setProgress] = useState<Progress>({});
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
      const next: Progress = {};
      for (const exam of tracks) {
        if (Array.isArray(stored?.[exam])) {
          const steps = (stored[exam] as unknown[]).filter((step): step is number =>
            typeof step === 'number' && Number.isInteger(step) && step >= 0 && step < 3,
          );
          next[exam] = [...new Set(steps)];
        }
      }
      setProgress(next);
    } catch {}
    setBooted(true);
  }, []);

  const tasks = [
    { label: tx('Tayyorgarlik qo‘llanmasini o‘qing', 'Прочитайте руководство', 'Read the study guide'), href: `/guides/${track}` },
    { label: tx('Bitta sinov testini ishlang', 'Пройдите пробный тест', 'Take a practice test'), href: `/tests?exam=${track === 'sat' ? 'sat_math' : track}` },
    { label: tx('Yangi so‘zlarni takrorlang', 'Повторите новые слова', 'Review new vocabulary'), href: '/dictionary' },
  ];
  const completed = progress[track] || [];

  function toggleStep(step: number) {
    const next = {
      ...progress,
      [track]: completed.includes(step) ? completed.filter((value) => value !== step) : [...completed, step],
    };
    setProgress(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  }

  return (
    <section id="yu-study-plan" className="my-5 w-full max-w-7xl scroll-mt-24 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:my-7 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(15rem,0.75fr)_1.25fr] lg:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{tx('Mashq rejam', 'Мой план подготовки', 'My study plan')}</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tx('Imtihonni tanlang va bajargan ishlaringizni belgilang. Reja shu brauzerda saqlanadi.', 'Выберите экзамен и отмечайте выполненное. План сохраняется в этом браузере.', 'Pick an exam and tick off each task. Your plan is saved in this browser.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={tx('Imtihon', 'Экзамен', 'Exam')}>
            {tracks.map((exam) => (
              <button type="button" key={exam} aria-pressed={exam === track} onClick={() => setTrack(exam)} className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-semibold aria-pressed:border-teal-800 aria-pressed:bg-teal-800 aria-pressed:text-white dark:border-teal-800 dark:bg-slate-900 dark:aria-pressed:bg-teal-800">
                {exam.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50 sm:p-4">
          <div className="mb-4 flex items-center gap-3">
            <div
              role="progressbar"
              aria-label={tx('Bajarilgan mashqlar', 'Выполнено', 'Completed tasks')}
              aria-valuemin={0}
              aria-valuemax={tasks.length}
              aria-valuenow={completed.length}
              className="flex min-w-0 flex-1 gap-1.5"
            >
              {tasks.map((task, index) => (
                <span key={task.label} aria-hidden="true" className={`h-1.5 flex-1 rounded-full transition-colors ${index < completed.length ? 'bg-teal-600 dark:bg-teal-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
              ))}
            </div>
            <span className="text-sm font-semibold tabular-nums">{completed.length}/{tasks.length}</span>
          </div>
          <ul className="space-y-2">
            {tasks.map((task, index) => (
              <li key={task.label} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                <button type="button" disabled={!booted} aria-pressed={completed.includes(index)} aria-label={task.label} onClick={() => toggleStep(index)} className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-slate-400 aria-pressed:border-teal-700 aria-pressed:bg-teal-700 aria-pressed:text-white">
                  {completed.includes(index) && <Check aria-hidden="true" className="h-4 w-4" />}
                </button>
                <Link href={task.href} className="flex min-w-0 flex-1 items-center justify-between gap-2 px-1 py-1 text-sm font-medium hover:underline">
                  {task.label}<ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
