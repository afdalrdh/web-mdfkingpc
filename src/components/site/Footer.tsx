import Link from 'next/link';
import { Logo } from './Logo';
import type { Service, Settings } from '@/content/types';
import { waLink } from '@/lib/format';

export function Footer({ settings, services }: { settings: Settings; services: Service[] }) {
  const cols = [
    {
      title: 'Layanan',
      links: services.map((s) => ({ label: s.name, href: `/layanan/${s.slug}` })),
    },
    {
      title: 'Toko',
      links: ['PC Rakitan', 'Keyboard', 'Keycaps', 'Switch', 'Mouse'].map((c) => ({ label: c, href: `/toko?kategori=${encodeURIComponent(c)}` })),
    },
    {
      title: 'Informasi',
      links: [
        { label: 'Daftar Harga', href: '/harga' },
        { label: 'Cara Pesan', href: '/cara-pesan' },
        { label: 'Artikel', href: '/artikel' },
        { label: 'Tentang Kami', href: '/tentang' },
        { label: 'Kontak & Lokasi', href: '/kontak' },
      ],
    },
    {
      title: 'Hubungi',
      links: [
        { label: `WhatsApp ${settings.whatsappDisplay}`, href: waLink(settings.whatsapp) },
        { label: `Instagram @${settings.instagram}`, href: `https://instagram.com/${settings.instagram}` },
        { label: settings.email, href: `mailto:${settings.email}` },
        { label: 'Tokopedia MDFKINGPC', href: settings.tokopediaUrl },
      ],
    },
  ];
  return (
    <footer className="fixed-palette border-t border-ink-800 bg-ink-950 text-ink-0">
      <div className="container py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo dark />
            <p className="mt-5 max-w-xs text-body-s text-ink-400">
              Servis mouse, keyboard, joystick, laptop, dan PC di Bandung dan Cimahi.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="text-body-s font-semibold">{c.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith('http') || l.href.startsWith('mailto') ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-body-s text-ink-400 transition-colors hover:text-ink-0">
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className="text-body-s text-ink-400 transition-colors hover:text-ink-0">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-ink-800 pt-6 text-caption text-ink-400 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} MDFKINGPC. Seluruh hak cipta dilindungi.</p>
          <p>Bandung · Cimahi · Pengiriman ke seluruh Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
