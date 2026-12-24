'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Instagram, Mail, MapPin, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { ThemeToggle } from './Theme';
import { Visual } from './Visual';
import { cx, waLink } from '@/lib/format';

interface Props {
  services: { slug: string; name: string; price: string; image: string }[];
  whatsapp: string;
  instagram: string;
  email: string;
  locations: { name: string; mapsUrl: string }[];
}

const LINKS = [
  { href: '/toko', label: 'Produk' },
  { href: '/harga', label: 'Harga' },
  { href: '/cara-pesan', label: 'Cara Pesan' },
];
const MORE = [
  { href: '/artikel', label: 'Artikel' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/kontak', label: 'Kontak & lokasi' },
];

export function Header({ services, whatsapp, instagram, email, locations }: Props) {
  const pathname = usePathname() || '/';
  const [menu, setMenu] = useState(false); // panel Servis di desktop
  const [open, setOpen] = useState(false); // menu HP
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    if (!menu && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, open]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const linkCls = (on: boolean) => cx('text-body-s font-semibold transition-colors duration-150 hover:text-ink-950', on ? 'text-ink-950' : 'text-ink-500');
  const wa = waLink(whatsapp, 'Halo MDFKINGPC, saya ingin konsultasi servis.');

  return (
    <header
      className={cx('sticky top-0 z-40 border-b bg-canvas/90 backdrop-blur-md transition-colors duration-250', scrolled || menu ? 'border-ink-200' : 'border-transparent')}
      onMouseLeave={() => setMenu(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}
    >
      {/* Tiga kolom: logo, menu tepat di tengah, tombol */}
      <div className="container flex h-16 items-center justify-between md:h-18 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-9 lg:flex">
          <div className="flex items-center" onMouseEnter={() => setMenu(true)}>
            <Link href="/layanan" onClick={() => setMenu(false)} className={cx(linkCls(isActive('/layanan') || menu), 'py-6')} aria-current={isActive('/layanan') ? 'page' : undefined}>
              Servis
            </Link>
            <button
              type="button"
              aria-label="Buka menu Servis"
              aria-expanded={menu}
              aria-controls="menu-servis"
              onClick={(e) => setMenu((v) => (e.detail === 0 ? !v : true))}
              className="-mr-2 flex h-8 w-6 items-center justify-center text-ink-500 hover:text-ink-950"
            >
              <ChevronDown className={cx('h-4 w-4 transition-transform duration-150', menu && 'rotate-180')} aria-hidden />
            </button>
          </div>
          {LINKS.map((n) => (
            <Link key={n.href} href={n.href} onMouseEnter={() => setMenu(false)} className={cx(linkCls(isActive(n.href)), 'py-6')} aria-current={isActive(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 justify-self-end" onMouseEnter={() => setMenu(false)}>
          <ThemeToggle className="hidden sm:flex" />
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary px-4 py-2.5 sm:px-5">
            <span className="sm:hidden">Chat</span>
            <span className="hidden sm:inline">Chat WhatsApp</span> <ArrowUpRight className="hidden h-4 w-4 sm:block" aria-hidden />
          </a>
          <button
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Panel kartu servis (desktop) */}
      <div
        id="menu-servis"
        className={cx(
          'absolute inset-x-0 top-full hidden border-b border-ink-200 bg-canvas shadow-lift transition-[opacity,transform,visibility] duration-250 ease-brand lg:block',
          menu ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
        )}
      >
        <div className="container pb-8 pt-5">
          <ul className="grid grid-cols-6 gap-3">
            {services.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/layanan/${c.slug}`} onClick={() => setMenu(false)} className="group block h-full rounded-md bg-card p-4 text-center transition-colors duration-150 hover:bg-ink-200/70">
                  <span className="relative mx-auto block aspect-4/3 w-full overflow-hidden rounded-sm transition-transform duration-450 ease-brand group-hover:scale-105">
                    <Visual src={c.image} alt="" sizes="14vw" className="!p-1" />
                  </span>
                  <span className="mt-3 block text-body-s font-semibold text-ink-950">{c.name}</span>
                  <span className="mt-0.5 block text-caption text-ink-500">{c.price}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/layanan" onClick={() => setMenu(false)} className="mt-5 inline-flex items-center gap-2 text-body-s font-semibold text-ink-950 hover:text-red-500">
            Semua servis <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      {/* Menu HP. Memakai absolute + tinggi tetap: backdrop-blur di header membuat "fixed" mengacu ke header, bukan layar. */}
      <div
        className={cx(
          'absolute inset-x-0 top-full z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-canvas transition-fade duration-250 ease-brand lg:hidden',
          open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-2 opacity-0',
        )}
      >
        <nav aria-label="Navigasi HP" className="container py-5">
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {services.map((c) => (
              <li key={c.slug}>
                <Link href={`/layanan/${c.slug}`} onClick={() => setOpen(false)} className="block h-full rounded-md bg-card p-3 text-center">
                  <span className="relative mx-auto block h-20 overflow-hidden rounded-sm">
                    <Visual src={c.image} alt="" sizes="150px" className="!p-1" />
                  </span>
                  <span className="mt-2 block text-body-s font-semibold leading-snug">{c.name}</span>
                  <span className="mt-0.5 block text-caption text-ink-500">{c.price}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-5 divide-y divide-ink-200 border-y border-ink-200">
            {[{ href: '/layanan', label: 'Semua servis' }, ...LINKS, ...MORE].map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className={cx('flex items-center justify-between py-3.5 font-semibold', isActive(n.href) ? 'text-red-500' : 'text-ink-950')}>
                  {n.label} <ArrowRight className="h-4 w-4 text-ink-400" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-start justify-between gap-4 pb-6 text-body-s text-ink-500">
            <div className="space-y-3">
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
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
