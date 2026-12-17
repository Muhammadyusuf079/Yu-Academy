import type { Metadata, Viewport } from 'next';
import './globals.css';
import SeoSchema from '@/components/SeoSchema';
import { homeDescription, homeTitle, pageMetadata, siteName, siteUrl } from '@/lib/seo';
import RouteAudioCleanup from '@/components/RouteAudioCleanup';
import { ThemeProvider } from '@/lib/theme-provider';
import { LanguageProvider } from '@/lib/i18n';
import VoiceNavigator from '@/components/VoiceNavigator';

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
      { url: '/icons/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icons/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icons/yu-reader-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: ['/icons/favicon-96x96.png'],
    apple: [
      { url: '/icons/yu-reader-apple.png', sizes: '180x180' },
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
        <SeoSchema />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased font-sans selection:bg-cyan-500/30 selection:text-cyan-800 dark:selection:text-cyan-200 transition-colors duration-200">
        <ThemeProvider>
          <LanguageProvider>
            <RouteAudioCleanup />
            <VoiceNavigator />
            {children}
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
