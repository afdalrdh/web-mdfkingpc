'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ExternalLink, FileText, LayoutGrid, LogOut } from 'lucide-react';
import Image from 'next/image';
import { cx } from '@/lib/format';

const TABS = [
  { href: '/admin', label: 'Tiket & Invoice', short: 'Tiket', icon: FileText },
  { href: '/admin/konten', label: 'Konten Website', short: 'Konten', icon: LayoutGrid },
];

export function AdminFrame({ title, back, actions, children }: { title: string; back?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const pathname = usePathname() || '/admin';
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' || pathname.startsWith('/admin/invoice') : pathname.startsWith(href));
  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/masuk';
  };
  return (
    <div className="min-h-screen bg-ink-50 pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-ink-200 bg-ink-0">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          {back || (
            <Link href="/admin" className="flex items-center gap-2">
              <Image src="/logo-mark.png" alt="" width={26} height={24} />
              <span className="hidden text-body-s font-extrabold sm:inline">MDFKINGPC Admin</span>
            </Link>
          )}
          <h1 className="min-w-0 flex-1 truncate font-display text-h4 uppercase sm:hidden">{title}</h1>
          <nav className="ml-6 hidden flex-1 items-center gap-1 sm:flex">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={cx('rounded-full px-3.5 py-2 text-caption font-semibold transition-colors', active(t.href) ? 'bg-ink-950 text-ink-0' : 'text-ink-500 hover:bg-ink-100')}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          {actions}
          <Link href="/" target="_blank" className="hidden items-center gap-1 text-caption text-ink-500 hover:text-ink-950 md:flex">
            Lihat situs <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button type="button" onClick={logout} className="hidden items-center gap-1 text-caption text-ink-500 hover:text-red-500 sm:flex" aria-label="Keluar">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <h1 className="mb-5 hidden font-display text-h3 uppercase sm:block">{title}</h1>
        {children}
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-ink-200 bg-ink-0 sm:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={cx('flex flex-col items-center gap-1 py-2.5 text-caption', active(t.href) ? 'font-semibold text-red-500' : 'text-ink-500')}>
            <t.icon className="h-5 w-5" />
            {t.short}
          </Link>
        ))}
        <button type="button" onClick={logout} className="flex flex-col items-center gap-1 py-2.5 text-caption text-ink-500">
          <LogOut className="h-5 w-5" />
          Keluar
        </button>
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
