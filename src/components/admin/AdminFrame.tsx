'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { ExternalLink, FileText, LayoutGrid, LogOut } from 'lucide-react';
import { cx } from '@/lib/format';
import { MENUS, SECTIONS } from './schemas';

const TABS = [
  { href: '/admin', label: 'Tiket & Invoice', short: 'Tiket', icon: FileText },
  { href: '/admin/konten', label: 'Konten website', short: 'Konten', icon: LayoutGrid },
];

interface FrameProps {
  title: string;
  back?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  section?: string; // bagian konten yang sedang dibuka
  dirty?: string[]; // bagian dengan perubahan yang belum disimpan
}

export function AdminFrame({ title, back, actions, children, section, dirty = [] }: FrameProps) {
  const pathname = usePathname() || '/admin';
  const isKonten = pathname.startsWith('/admin/konten');
  const active = (href: string) => (href === '/admin' ? !isKonten : isKonten && !section);

  // Pindah ke luar halaman konten akan membuang perubahan yang belum disimpan, jadi tanya dulu.
  const guard = (e: MouseEvent) => {
    if (dirty.length && !window.confirm('Ada perubahan yang belum disimpan. Tetap keluar dari halaman ini?')) e.preventDefault();
  };
  const logout = async () => {
    if (dirty.length && !window.confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return;
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/masuk';
  };

  const item = (on: boolean) =>
    cx('flex items-center gap-3 rounded-sm px-3 py-2 text-body-s transition-colors', on ? 'bg-ink-950 font-semibold text-ink-0' : 'text-ink-700 hover:bg-ink-100');

  return (
    <div className="min-h-screen bg-ink-50 pb-24 sm:pb-10 lg:pl-60">
      {/* Menu samping (desktop) */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink-200 bg-ink-0 lg:flex">
        <Link href="/admin" onClick={guard} className="flex h-16 shrink-0 items-center gap-2.5 px-5">
          <Image src="/logo-mark.png" alt="" width={28} height={26} />
          <span className="text-body-s font-extrabold">MDFKINGPC Admin</span>
        </Link>
        <nav aria-label="Menu admin" className="flex-1 overflow-y-auto px-3 pb-4">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} onClick={t.href === '/admin' ? guard : undefined} className={item(active(t.href))} aria-current={active(t.href) ? 'page' : undefined}>
              <t.icon className="h-4 w-4 shrink-0" /> {t.label}
            </Link>
          ))}
          {MENUS.map((m) => (
            <div key={m}>
              <p className="px-3 pb-1 pt-5 text-caption text-ink-500">{m}</p>
              {SECTIONS.filter((s) => s.menu === m).map((s) => (
                <Link key={s.id} href={`/admin/konten?b=${s.id}`} onClick={isKonten ? undefined : guard} className={item(section === s.id)} aria-current={section === s.id ? 'page' : undefined}>
                  <s.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{s.label}</span>
                  {dirty.includes(s.id) && <span className="h-2 w-2 rounded-full bg-red-500" title="Belum disimpan" />}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="border-t border-ink-200 p-3">
          <a href="/" target="_blank" className={item(false)}>
            <ExternalLink className="h-4 w-4" /> Lihat website
          </a>
          <button type="button" onClick={logout} className={cx(item(false), 'w-full')}>
            <LogOut className="h-4 w-4" /> Keluar
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-ink-200 bg-ink-0">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 lg:h-16 lg:px-8">
          {back || (
            <Link href="/admin" onClick={guard} className="lg:hidden" aria-label="Halaman awal admin">
              <Image src="/logo-mark.png" alt="" width={26} height={24} />
            </Link>
          )}
          <h1 className="min-w-0 flex-1 truncate font-title text-h4 lg:text-h3">{title}</h1>
          {actions}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-5 lg:px-8 lg:pt-7">{children}</div>

      {/* Menu bawah (HP & tablet) */}
      <nav aria-label="Menu admin" className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-ink-200 bg-ink-0 sm:hidden">
        {TABS.map((t) => {
          const on = t.href === '/admin' ? !isKonten : isKonten;
          return (
            <Link key={t.href} href={t.href} onClick={t.href === '/admin' ? guard : undefined} className={cx('flex flex-col items-center gap-1 py-2.5 text-caption', on ? 'font-semibold text-red-500' : 'text-ink-500')}>
              <t.icon className="h-5 w-5" />
              {t.short}
            </Link>
          );
        })}
        <a href="/" target="_blank" className="flex flex-col items-center gap-1 py-2.5 text-caption text-ink-500">
          <ExternalLink className="h-5 w-5" />
          Website
        </a>
        <button type="button" onClick={logout} className="flex flex-col items-center gap-1 py-2.5 text-caption text-ink-500">
          <LogOut className="h-5 w-5" />
          Keluar
        </button>
      </nav>
      <nav aria-label="Menu admin" className="no-print mx-auto mt-10 hidden max-w-6xl justify-center gap-6 px-4 text-body-s text-ink-500 sm:flex lg:hidden">
        <Link href="/admin" onClick={guard}>Tiket & Invoice</Link>
        <Link href="/admin/konten">Konten website</Link>
        <a href="/" target="_blank">Lihat website</a>
        <button type="button" onClick={logout}>Keluar</button>
      </nav>
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode }) {
  return (
    <div
      className={cx(
        'rounded-md border px-4 py-3 text-body-s',
        tone === 'info' && 'border-blue-100 bg-blue-50 text-blue-700',
        tone === 'error' && 'border-red-100 bg-red-50 text-red-700',
        tone === 'success' && 'border-ink-200 bg-ink-0 text-green-600',
        tone === 'warn' && 'border-ink-300 bg-ink-100 text-ink-800',
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
