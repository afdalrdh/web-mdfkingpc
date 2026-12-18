'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X, MapPin, Instagram, Mail } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './Theme';
import { cx, waLink } from '@/lib/format';

export const NAV = [
  { href: '/layanan', label: 'Layanan' },
  { href: '/harga', label: 'Harga' },
  { href: '/toko', label: 'Toko' },
  { href: '/cara-pesan', label: 'Cara Pesan' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/kontak', label: 'Kontak' },
];

interface Props {
  whatsapp: string;
  instagram: string;
  email: string;
  locations: { name: string; mapsUrl: string }[];
}

export function Header({ whatsapp, instagram, email, locations }: Props) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const wa = waLink(whatsapp, 'Halo MDFKINGPC, saya ingin konsultasi servis.');

  return (
    <header
      className={cx(
        'sticky top-0 z-40 border-b bg-canvas/85 backdrop-blur-md transition-colors duration-250',
        scrolled ? 'border-ink-200' : 'border-transparent',
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-6 md:h-18">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={cx(
                    'text-body-s transition-colors duration-150 hover:text-ink-950',
                    isActive(n.href) ? 'font-semibold text-ink-950' : 'text-ink-500',
                  )}
                  aria-current={isActive(n.href) ? 'page' : undefined}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary hidden px-4 py-2.5 sm:inline-flex">
            Chat WhatsApp <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 lg:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={cx(
          'fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-canvas transition-fade duration-250 ease-brand lg:hidden',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0',
        )}
      >
        <nav aria-label="Navigasi mobile" className="container py-6">
          <ul className="divide-y divide-ink-200 border-y border-ink-200">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={cx('flex items-center justify-between py-4 font-display text-h3 uppercase', isActive(n.href) ? 'text-red-500' : 'text-ink-950')}
                >
                  {n.label}
                  <ArrowUpRight className="h-5 w-5 text-ink-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 w-full py-3.5">
            Konsultasi via WhatsApp <ArrowUpRight className="h-4 w-4" />
          </a>
          <div className="mt-8 space-y-3 text-body-s text-ink-500">
            {locations.map((l) => (
              <a key={l.name} href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {l.name}
              </a>
            ))}
            <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
              <Instagram className="h-4 w-4" /> @{instagram}
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> {email}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
