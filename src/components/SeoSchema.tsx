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
        logo: `${siteUrl}/icons/yu-reader-512.png`,
        description: homeDescription,
        areaServed: { '@type': 'Country', name: 'Uzbekistan' },
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: `${siteUrl}/`,
        name: siteName,
        publisher: { '@id': organization },
        inLanguage: 'uz',
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
  }} />;
}
