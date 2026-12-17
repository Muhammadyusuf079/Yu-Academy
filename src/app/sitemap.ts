import type { MetadataRoute } from 'next';
import { siteUrl, practicePages } from '@/lib/seo';
import { guides } from '@/lib/guides';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = ['/', '/about', '/guides', ...guides.map((guide) => `/guides/${guide.slug}`)];
  if (process.env.REQUIRE_ACCOUNT !== 'true') publicPages.push(...practicePages.map((page) => page.path));

  return publicPages.map((path) => ({ url: new URL(path, siteUrl).href }));
}
