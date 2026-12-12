import type { Metadata } from 'next';

export const siteUrl = 'https://yuacademy.uz';
export const siteName = 'YU Academy';
export const homeTitle = 'SAT, IELTS, CEFR va TOEFL tayyorgarligi';
export const homeDescription = 'YU Academy bilan SAT, IELTS, CEFR va TOEFL imtihonlariga tayyorlaning. Onlayn mashq testlari, ovozli lug‘at va o‘zbekcha qo‘llanmalar.';

export const practicePages = [
  { path: '/sat', title: 'Digital SAT tayyorgarligi', description: 'SAT Math va Reading and Writing bo‘yicha mashqlar, grafik kalkulyator va savol yechimlari.' },
  { path: '/ielts', title: 'IELTS tayyorgarligi', description: 'IELTS Reading, Listening, Writing va Speaking bo‘yicha mashqlar hamda talaffuz uchun shadowing.' },
  { path: '/tests', title: 'Imtihon sinov testlari', description: 'SAT, IELTS, CEFR va TOEFL uchun mashq testlarini tanlang, ishlang va javoblaringizni tekshiring.' },
  { path: '/questions', title: 'Imtihon savollari va yechimlar', description: 'Savollarni mavzu bo‘yicha tanlang va tushuntirishlar bilan mashq qiling.' },
  { path: '/dictionary', title: 'Inglizcha–o‘zbekcha imtihon lug‘ati', description: 'Inglizcha so‘zlarni o‘zbekcha tarjima, talaffuz va misollar bilan o‘rganing.' },
];

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const absoluteTitle = `${title} | ${siteName}`;
  const image = { url: '/icons/yu-reader-512.png', width: 512, height: 512, alt: 'YU Academy logotipi' };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'uz_UZ', url: path, siteName, title: absoluteTitle, description, images: [image] },
    twitter: { card: 'summary', title: absoluteTitle, description, images: [image.url] },
  };
}
