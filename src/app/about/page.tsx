import Link from 'next/link';
import { pageMetadata, siteName, siteUrl } from '@/lib/seo';

export const metadata = pageMetadata(
  '/about',
  'YU Academy haqida va asoschilari',
  'YU Academy — O‘zbekiston o‘quvchilari uchun SAT, IELTS, CEFR va TOEFL tayyorgarlik platformasi. Asoschilari: Xurramov Muhammadyusuf va Ilkhomjonov Umar.'
);

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'YU Academy haqida va asoschilari',
  url: `${siteUrl}/about`,
  inLanguage: 'uz-UZ',
  about: { '@id': `${siteUrl}/#organization` },
  mainEntity: [
    { '@id': `${siteUrl}/about#xurramov-muhammadyusuf` },
    { '@id': `${siteUrl}/about#ilkhomjonov-umar` },
  ],
};

export default function AboutPage() {
  return (
    <main className="mx-auto min-h-[65vh] w-full max-w-4xl px-5 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Sahifa yo‘li" className="flex gap-3 text-sm">
        <Link href="/" className="underline">Bosh sahifa</Link>
        <span aria-hidden="true">/</span>
        <span>YU Academy haqida</span>
      </nav>

      <article>
        <h1 className="mt-6 text-4xl font-bold tracking-tight">YU Academy haqida</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          {siteName} — O‘zbekiston o‘quvchilari uchun SAT, IELTS, CEFR va TOEFL imtihonlariga
          tayyorgarlik platformasi. Saytda mashq testlari, o‘zbek tilidagi qo‘llanmalar,
          inglizcha-o‘zbekcha lug‘at va talaffuz mashqlari mavjud.
        </p>

        <section className="mt-10" aria-labelledby="founders-heading">
          <h2 id="founders-heading" className="text-2xl font-semibold">Asoschilar</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            <li id="xurramov-muhammadyusuf" className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-lg font-semibold">Xurramov Muhammadyusuf</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">YU Academy asoschisi</p>
            </li>
            <li id="ilkhomjonov-umar" className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-lg font-semibold">Ilkhomjonov Umar</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">YU Academy asoschisi</p>
            </li>
          </ul>
        </section>
      </article>
    </main>
  );
}
