import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides } from '@/lib/guides';
import { pageMetadata } from '@/lib/seo';
import GuideStructuredData from '@/components/GuideStructuredData';

type GuideProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

async function getGuide(params: GuideProps['params']) {
  const { slug } = await params;
  return guides.find((guide) => guide.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: GuideProps) {
  const guide = await getGuide(params);
  return pageMetadata(`/guides/${guide.slug}`, guide.title, guide.description);
}

export default async function GuidePage({ params }: GuideProps) {
  const guide = await getGuide(params);

  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <nav aria-label="Sahifa yo‘li" className="flex gap-3 text-sm">
        <Link href="/" className="underline">YU Academy</Link>
        <Link href="/guides" className="underline">Qo‘llanmalar</Link>
      </nav>
      <article>
        <GuideStructuredData slug={guide.slug} title={guide.title} description={guide.description} />
        <h1 className="mt-6 text-4xl font-bold tracking-tight">{guide.title}</h1>
        <p className="mt-4 text-lg leading-relaxed">{guide.description}</p>
        {guide.sections.map(({ heading, text }) => (
          <section key={heading} className="mt-8">
            <h2 className="text-xl font-semibold">{heading}</h2>
            <p className="mt-2 leading-relaxed">{text}</p>
          </section>
        ))}
      </article>
      <Link href={guide.practice} className="mt-9 inline-block rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white dark:bg-sky-300 dark:text-slate-950">
        Mashqlarni ochish
      </Link>
    </main>
  );
}
