'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType, MouseEvent, ReactNode } from 'react';
import { ExternalLink, FileText, HandCoins, KeyRound, LayoutDashboard, LayoutGrid, LogOut, Users, Wallet } from 'lucide-react';
import { cx } from '@/lib/format';
import { ROLES, type Akses, type Role } from '@/lib/roles';
import { forgetAll } from './api';
import { useMe } from './Me';
import { MENUS, SECTIONS } from './schemas';

interface Tab {
  href: string;
  label: string;
  short: string;
  icon: ComponentType<{ className?: string }>;
  akses?: Akses;
  hanya?: Role; // tampil hanya untuk role ini
}
const TABS: Tab[] = [
  { href: '/admin', label: 'Dashboard', short: 'Beranda', icon: LayoutDashboard },
  { href: '/admin/tiket', label: 'Tiket & Invoice', short: 'Tiket', icon: FileText, akses: 'tiket' },
  { href: '/admin/keuangan', label: 'Keuangan', short: 'Keuangan', icon: Wallet, akses: 'keuangan' },
  { href: '/admin/pendapatan', label: 'Pendapatan saya', short: 'Pendapatan', icon: HandCoins, hanya: 'teknisi' },
  { href: '/admin/konten', label: 'Konten website', short: 'Konten', icon: LayoutGrid, akses: 'konten' },
  { href: '/admin/akun', label: 'Akun & riwayat', short: 'Akun', icon: Users, akses: 'akun' },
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
  const me = useMe();
  const isKonten = pathname.startsWith('/admin/konten');
  const tabs = TABS.filter((t) => (t.akses ? me.bisa(t.akses) : t.hanya ? me.peran.includes(t.hanya) : true));
  const di = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href) || (href === '/admin/tiket' && pathname.startsWith('/admin/invoice')));
  const active = (href: string) => di(href) && !(href === '/admin/konten' && section);

  // Pindah ke luar halaman konten akan membuang perubahan yang belum disimpan, jadi tanya dulu.
  const guard = (e: MouseEvent) => {
    if (dirty.length && !window.confirm('Ada perubahan yang belum disimpan. Tetap keluar dari halaman ini?')) e.preventDefault();
  };
  const logout = async () => {
    if (dirty.length && !window.confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return;
    forgetAll();
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/masuk';
  };

  const item = (on: boolean) =>
    cx('flex items-center gap-3 rounded-sm px-3 py-2 text-body-s transition-colors', on ? 'bg-ink-950 font-semibold text-ink-0' : 'text-ink-700 hover:bg-ink-100');

  return (
    <div className="min-h-screen bg-ink-50 pb-24 lg:pb-10 lg:pl-60">
      {/* Menu samping (desktop) */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-ink-200 bg-ink-0 lg:flex">
        <Link href="/admin" onClick={guard} className="flex h-16 shrink-0 items-center gap-2.5 px-5">
          <Image src="/logo-mark.png" alt="" width={28} height={26} />
          <span className="text-body-s font-extrabold">MDFKINGPC Admin</span>
        </Link>
        <nav aria-label="Menu admin" className="flex-1 overflow-y-auto px-3 pb-4">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} onClick={t.href === '/admin/konten' && isKonten ? undefined : guard} className={item(active(t.href))} aria-current={active(t.href) ? 'page' : undefined}>
              <t.icon className="h-4 w-4 shrink-0" /> {t.label}
            </Link>
          ))}
          {me.bisa('konten') && MENUS.map((m) => (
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
          {me.nama && (
            <Link href="/admin/pendapatan#sandi" onClick={guard} className="mb-1 flex items-center gap-3 rounded-sm px-3 py-2 hover:bg-ink-100" title="Ganti kata sandi">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-950 text-caption font-bold text-ink-0">{me.nama.slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-s font-semibold">{me.nama}</span>
                <span className="block truncate text-caption text-ink-500">{me.peran.map((p) => ROLES[p].label).join(', ')}</span>
              </span>
              <KeyRound className="h-4 w-4 shrink-0 text-ink-400" />
            </Link>
          )}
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
          {me.nama && (
            <Link href="/admin/pendapatan" onClick={guard} aria-label="Akun saya" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-950 text-caption font-bold text-ink-0 lg:hidden">
              {me.nama.slice(0, 1).toUpperCase()}
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-5 lg:px-8 lg:pt-7">{children}</div>

      {/* Menu bawah (HP & tablet) */}
      <nav aria-label="Menu admin" className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-ink-0 lg:hidden">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            onClick={t.href === '/admin/konten' && isKonten ? undefined : guard}
            aria-current={di(t.href) ? 'page' : undefined}
            className={cx('flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[0.6875rem]', di(t.href) ? 'font-semibold text-red-500' : 'text-ink-500')}
          >
            <t.icon className="h-5 w-5" />
            <span className="max-w-full truncate">{t.short}</span>
          </Link>
        ))}
        <button type="button" onClick={logout} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[0.6875rem] text-ink-500">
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
