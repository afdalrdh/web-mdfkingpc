import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import './globals.css';
import { getContent } from '@/lib/content';
import { SITE_URL } from '@/lib/format';
import { serviceCutout, servicePrice } from '@/lib/visual';
import { HOME_DESCRIPTION, HOME_TITLE, localBusinessLd } from '@/lib/seo';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { SiteShell } from '@/components/site/SiteShell';
import { JsonLd } from '@/components/site/ui';
import { Tracking } from '@/components/site/Tracking';
import { SiteTheme } from '@/components/site/Theme';

const sora = localFont({ src: './fonts/sora-600.woff2', weight: '600', variable: '--font-sora', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: '%s | MDFKINGPC',
  },
  description:
    HOME_DESCRIPTION,
  applicationName: 'MDFKINGPC',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  // Nomor di halaman tidak otomatis diubah jadi link telepon oleh iPhone.
  formatDetection: { telephone: false },
  // Kode dari Google Search Console (metode "Tag HTML"). Isi di Vercel, opsional.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: { siteName: 'MDFKINGPC', locale: 'id_ID', type: 'website', images: [{ url: '/og/beranda.jpg', width: 1200, height: 630 }] },
};

export const viewport: Viewport = { themeColor: '#0A0A0A', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings, services } = await getContent();
  return (
    <html lang="id" className={`dark ${sora.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <SiteTheme>
          <SiteShell
            header={<Header services={services.map((s) => ({ slug: s.slug, name: s.name, price: servicePrice(s), image: serviceCutout(s) }))} whatsapp={settings.whatsapp} instagram={settings.instagram} email={settings.email} locations={settings.locations} />}
            footer={<Footer settings={settings} services={services} />}
          >
            {children}
          </SiteShell>
        </SiteTheme>
        <JsonLd data={localBusinessLd(settings)} />
        <Tracking />
      </body>
    </html>
  );
}
