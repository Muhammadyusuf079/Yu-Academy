import type { Metadata } from 'next';

export const siteUrl = 'https://yuacademy.uz';
export const siteName = 'YU Academy';
export const homeTitle = 'SAT, IELTS, CEFR va TOEFL tayyorgarligi';
export const homeDescription = 'YU Academy — O‘zbekiston o‘quvchilari uchun SAT, IELTS, CEFR va TOEFLga onlayn tayyorgarlik platformasi. Mashq testlari, imtihon bo‘yicha qo‘llanmalar, inglizcha-o‘zbekcha lug‘at va talaffuz mashqlari.';

export const practicePages = [
  { path: '/sat', title: 'Digital SAT tayyorgarligi', description: 'Digital SAT Math va Reading and Writing bo‘limlariga tayyorlaning: mavzuli mashqlar, grafik kalkulyator va savol yechimlari.' },
  { path: '/ielts', title: 'IELTS tayyorgarligi', description: 'IELTS Listening, Reading, Writing va Speaking ko‘nikmalarini mashq qiling; o‘zbek tilidagi yo‘riqnoma va talaffuz mashqlaridan foydalaning.' },
  { path: '/tests', title: 'SAT, IELTS, CEFR va TOEFL sinov testlari', description: 'SAT, IELTS, CEFR va TOEFL bo‘yicha mavjud mashq testlarini ko‘ring, javoblaringizni tekshiring va xatolarni tahlil qiling.' },
  { path: '/questions', title: 'SAT va ingliz tili imtihon savollari', description: 'SAT, IELTS va boshqa ingliz tili imtihonlari savollarini mavzu va bo‘lim bo‘yicha topib mashq qiling.' },
  { path: '/dictionary', title: 'Inglizcha–o‘zbekcha lug‘at', description: 'Inglizcha so‘zlarning o‘zbekcha ma’nosi va talaffuzini imtihonga tayyorgarlik paytida o‘rganing.' },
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
