import type { Metadata, Viewport } from 'next';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import './globals.css';
import { getContent } from '@/lib/content';
import { SITE_URL, waLink } from '@/lib/format';
import { localBusinessLd } from '@/lib/seo';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { SiteShell } from '@/components/site/SiteShell';
import { JsonLd } from '@/components/site/ui';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'MDFKINGPC - Servis Mouse, Keyboard, Joystick & Laptop di Bandung dan Cimahi',
    template: '%s | MDFKINGPC',
  },
  description:
    'Servis gaming gear dan laptop di Bandung & Cimahi: mouse, keyboard, joystick, laptop, dan PC. Pengecekan gratis, estimasi biaya di awal, invoice resmi. Bisa kirim dari luar kota.',
  icons: { icon: '/logo-mark.png', apple: '/logo.png' },
  openGraph: { siteName: 'MDFKINGPC', locale: 'id_ID', type: 'website', images: ['/img/hero.jpg'] },
};

export const viewport: Viewport = { themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings, services } = await getContent();
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col">
        <SiteShell
          waHref={waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin konsultasi servis.')}
          header={<Header whatsapp={settings.whatsapp} instagram={settings.instagram} email={settings.email} locations={settings.locations} />}
          footer={<Footer settings={settings} services={services} />}
        >
          {children}
        </SiteShell>
        <JsonLd data={localBusinessLd(settings)} />
      </body>
    </html>
  );
}
