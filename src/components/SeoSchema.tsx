import { homeDescription, siteName, siteUrl } from '@/lib/seo';

export default function SeoSchema() {
  const organization = `${siteUrl}/#organization`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': organization,
        name: siteName,
        url: `${siteUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/icons/yu-reader-512.png`,
          width: 512,
          height: 512,
        },
        description: homeDescription,
        areaServed: { '@type': 'Country', name: 'Uzbekistan' },
        founder: [
          { '@type': 'Person', name: 'Xurramov Muhammadyusuf' },
          { '@type': 'Person', name: 'Ilkhomjonov Umar' },
        ],
        knowsAbout: [
          'Digital SAT preparation',
          'IELTS preparation',
          'CEFR English exam preparation',
          'TOEFL preparation',
          'English language learning for Uzbek speakers',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: siteName,
        publisher: { '@id': organization },
        inLanguage: 'uz-UZ',
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
  }} />;
}
