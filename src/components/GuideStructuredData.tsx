import { siteName, siteUrl } from '@/lib/seo';

type GuideStructuredDataProps = {
  slug: string;
  title: string;
  description: string;
};

export default function GuideStructuredData({ slug, title, description }: GuideStructuredDataProps) {
  const url = `${siteUrl}/guides/${slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: title,
        description,
        inLanguage: 'uz-UZ',
        mainEntityOfPage: url,
        isPartOf: { '@id': `${siteUrl}/#website` },
        publisher: { '@id': `${siteUrl}/#organization` },
        about: { '@type': 'Thing', name: title },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Bosh sahifa', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Qo‘llanmalar', item: `${siteUrl}/guides` },
          { '@type': 'ListItem', position: 3, name: title, item: url },
        ],
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
  }} />;
}
