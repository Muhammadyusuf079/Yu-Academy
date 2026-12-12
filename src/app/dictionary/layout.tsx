import type { ReactNode } from 'react';
import { pageMetadata, practicePages } from '@/lib/seo';

const page = practicePages.find((entry) => entry.path === '/dictionary')!;
export const metadata = pageMetadata(page.path, page.title, page.description);

export default function PracticeLayout({ children }: { children: ReactNode }) {
  return children;
}
