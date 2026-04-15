import type { Metadata, Viewport } from 'next';
import { Inter, Outfit, JetBrains_Mono } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { Providers } from '@/components/layout/Providers';
import { rtlLocales } from '@/i18n/i18n.config';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'MinecraftMarket — Premium Server Setups',
    template: '%s | MinecraftMarket',
  },
  description:
    'The #1 marketplace for premium Minecraft server setups. Buy premade servers, custom development services, plugins, and maps.',
  keywords: ['minecraft', 'server', 'setup', 'premade', 'custom', 'plugins', 'marketplace'],
  authors: [{ name: 'MinecraftMarket' }],
  creator: 'MinecraftMarket',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: 'MinecraftMarket — Premium Server Setups',
    description: 'The #1 marketplace for premium Minecraft server setups.',
    siteName: 'MinecraftMarket',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MinecraftMarket — Premium Server Setups',
    description: 'The #1 marketplace for premium Minecraft server setups.',
  },
  robots: { index: true, follow: true },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#16a34a',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();
  const isRtl = rtlLocales.includes(locale);

  return (
    <html
      lang={locale}
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`${inter.variable} ${outfit.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-surface-950 text-surface-100 font-sans antialiased min-h-screen">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
