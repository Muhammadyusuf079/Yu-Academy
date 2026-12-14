import type { Metadata, Viewport } from 'next';
import './globals.css';
import SeoSchema from '@/components/SeoSchema';
import { homeDescription, homeTitle, pageMetadata, siteName, siteUrl } from '@/lib/seo';
import RouteAudioCleanup from '@/components/RouteAudioCleanup';
import { ThemeProvider } from '@/lib/theme-provider';
import { LanguageProvider } from '@/lib/i18n';

export const viewport: Viewport = {
  themeColor: '#f8fafc',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  ...pageMetadata('/', homeTitle, homeDescription),
  metadataBase: new URL(siteUrl),
  title: { default: `${homeTitle} | ${siteName}`, template: `%s | ${siteName}` },
  publisher: siteName,
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  icons: {
    icon: [
      { url: '/icons/yu-reader.svg?v=7', type: 'image/svg+xml' },
      { url: '/icons/yu-reader-32.png?v=7', sizes: '32x32', type: 'image/png' },
      { url: '/icons/yu-reader-192.png?v=7', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.ico?v=7', sizes: 'any' },
    ],
    shortcut: ['/icons/yu-reader.svg?v=7'],
    apple: [
      { url: '/icons/yu-reader-apple.png?v=7', sizes: '180x180' },
    ],
  },
  manifest: '/manifest.json?v=7',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  other: {
    'application-name': 'YU Academy',
    'apple-mobile-web-app-title': 'YU Academy',
    'format-detection': 'telephone=no',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz" className="scroll-smooth light" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const savedTheme = localStorage.getItem('yu_academy_theme');
                if (savedTheme !== 'dark') {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                  document.documentElement.dataset.theme = 'light';
                  document.documentElement.style.colorScheme = 'light';
                } else {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                  document.documentElement.dataset.theme = 'dark';
                  document.documentElement.style.colorScheme = 'dark';
                }
              } catch (_) {}
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='2' y='2' width='60' height='60' rx='14' fill='%23ffffff'/%3E%3Ccircle cx='32' cy='18' r='7' fill='%230E1E40'/%3E%3Cpath d='M20 33c2-6 7-8 12-8s10 2 12 8z' fill='%230E1E40'/%3E%3Cpath d='M32 30c-5-2-10-3-16-1l2 18c5-2 10-1 14 2 4-3 9-4 14-2l2-18c-6-2-11-1-16 1z' fill='%230E1E40' stroke='%23ffffff' stroke-width='2'/%3E%3Ccircle cx='17' cy='38' r='3' fill='%230E1E40' stroke='%23ffffff' stroke-width='1.5'/%3E%3Ccircle cx='47' cy='38' r='3' fill='%230E1E40' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E"
        />
        <SeoSchema />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased font-sans selection:bg-cyan-500/30 selection:text-cyan-800 dark:selection:text-cyan-200 transition-colors duration-200">
        <ThemeProvider>
          <LanguageProvider>
            <RouteAudioCleanup />
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
