import Link from 'next/link';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/guides', 'Imtihonga tayyorgarlik qo‘llanmalari', 'SAT, IELTS, CEFR va TOEFL uchun o‘zbekcha o‘quv qo‘llanmalari va amaliy mashq rejalari.');

export default function GuidesPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <Link href="/" className="text-sm underline">YU Academy</Link>
      <h1 className="mt-6 text-4xl font-bold">Imtihonga tayyorgarlik qo‘llanmalari</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {guides.map((guide) => (
          <li key={guide.slug} className="rounded-xl border border-slate-300 p-5 dark:border-slate-700">
            <Link href={`/guides/${guide.slug}`} className="text-lg font-semibold underline">{guide.title}</Link>
            <p className="mt-2 text-sm leading-relaxed">{guide.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
