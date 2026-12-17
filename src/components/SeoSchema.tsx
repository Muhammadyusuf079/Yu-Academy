import { homeDescription, siteName, siteUrl } from '@/lib/seo';

export default function SeoSchema() {
  const organization = `${siteUrl}/#organization`;
  const founders = [
    { id: `${siteUrl}/about#xurramov-muhammadyusuf`, name: 'Xurramov Muhammadyusuf' },
    { id: `${siteUrl}/about#ilkhomjonov-umar`, name: 'Ilkhomjonov Umar' },
  ];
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
        founder: founders.map(({ id }) => ({ '@id': id })),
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
      ...founders.map(({ id, name }) => ({
        '@type': 'Person',
        '@id': id,
        name,
        worksFor: { '@id': organization },
      })),
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
  }} />;
}
