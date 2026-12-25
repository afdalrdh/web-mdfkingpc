'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, ChevronSelectorVertical, CoinsHand, HomeLine, Key01, LayoutGrid01, LayoutLeft, LinkExternal01, LogOut01, Menu02, Receipt, Users01, Wallet02, X } from '@untitledui/icons';
import { Inisial, MenuAksi, iconBtn, type Icon } from '@/components/untitled/base';
import { nomor, type SemuaData } from '@/lib/bisnis';
import { cx } from '@/lib/format';
import { ROLES, type Akses, type Role } from '@/lib/roles';
import { forgetAll, peek } from './api';
import { useFeedback } from './feedback';
import { useMe } from './Me';
import { MENUS, SECTIONS } from './schemas';

interface Tab {
  href: string;
  label: string;
  short: string;
  icon: Icon;
  akses?: Akses;
  hanya?: Role; // tampil hanya untuk role ini
}
const TABS: Tab[] = [
  { href: '/admin', label: 'Dashboard', short: 'Beranda', icon: HomeLine },
  { href: '/admin/tiket', label: 'Tiket & invoice', short: 'Tiket', icon: Receipt, akses: 'tiket' },
  { href: '/admin/keuangan', label: 'Keuangan', short: 'Keuangan', icon: Wallet02, akses: 'keuangan' },
  { href: '/admin/pendapatan', label: 'Pendapatan saya', short: 'Pendapatan', icon: CoinsHand, hanya: 'teknisi' },
  { href: '/admin/konten', label: 'Konten website', short: 'Konten', icon: LayoutGrid01, akses: 'konten' },
  { href: '/admin/akun', label: 'Akun & riwayat', short: 'Akun', icon: Users01, akses: 'akun' },
];

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const INGAT = 'mdf-sidebar';
// Disimpan di luar komponen supaya tidak berkedip saat pindah halaman.
let ciutTerakhir = false;
let kontenTerakhir: boolean | null = null;

interface FrameProps {
  title: string;
  crumbs?: { label: string; href: string }[]; // jejak halaman di depan judul
  badge?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  section?: string; // bagian konten yang sedang dibuka
  dirty?: string[]; // bagian dengan perubahan yang belum disimpan
}

export function AdminFrame({ title, crumbs = [], badge, actions, children, section, dirty = [] }: FrameProps) {
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const me = useMe();
  const { tanya } = useFeedback();
  const isKonten = pathname.startsWith('/admin/konten');
  const tabs = TABS.filter((t) => (t.akses ? me.bisa(t.akses) : t.hanya ? me.peran.includes(t.hanya) : true));
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href) || (href === '/admin/tiket' && pathname.startsWith('/admin/invoice')));

  const [ciut, setCiut] = useState(ciutTerakhir);
  const [kontenBuka, setKontenBuka] = useState(kontenTerakhir ?? isKonten);
  const [n, setN] = useState<Record<string, number>>({});
  const laci = useRef<HTMLDialogElement>(null);

  useIsoLayout(() => {
    try {
      ciutTerakhir = localStorage.getItem(INGAT) === '1';
      setCiut(ciutTerakhir);
    } catch {}
  }, []);
  // Angka di menu diambil dari salinan data yang sudah ada, tanpa permintaan tambahan ke Google.
  useEffect(() => {
    const hitung = () => {
      const d = peek<{ data: SemuaData }>('/api/admin/data')?.data;
      if (!d) return;
      setN({ '/admin/tiket': d.tiket.filter((t) => nomor(t.status) < 5).length, '/admin/keuangan': d.transfer.filter((t) => !t.lunas).length });
    };
    hitung();
    window.addEventListener('mdf-data', hitung);
    return () => window.removeEventListener('mdf-data', hitung);
  }, []);
  useEffect(() => {
    if (isKonten && !ciut) setKontenBuka(kontenTerakhir ?? true);
  }, [isKonten, ciut]);

  const lipat = () => {
    ciutTerakhir = !ciut;
    setCiut(ciutTerakhir);
    try {
      localStorage.setItem(INGAT, ciutTerakhir ? '1' : '0');
    } catch {}
  };

  // Pindah halaman akan membuang perubahan yang belum disimpan, jadi tanya dulu.
  const boleh = () => tanya({ judul: 'Keluar tanpa menyimpan?', isi: 'Perubahan di halaman ini belum disimpan dan akan hilang.', tombol: 'Keluar tanpa simpan', bahaya: true });
  const guard = async (e: MouseEvent<HTMLAnchorElement>) => {
    laci.current?.close();
    if (!dirty.length || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href')!;
    if (await boleh()) router.push(href);
  };
  const logout = async () => {
    laci.current?.close();
    if (dirty.length && !(await boleh())) return;
    forgetAll();
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/masuk';
  };

  const item = (on: boolean) => cx('group/item relative flex h-9 w-full items-center gap-2.5 rounded-sm px-2.5 text-body-s font-medium transition-colors', on ? 'bg-ink-100 text-ink-950' : 'text-ink-700 hover:bg-ink-50 hover:text-ink-950');
  const angka = (v?: number) => (v ? <span className="tabular rounded-full bg-ink-0 px-1.5 py-px text-[0.6875rem] font-medium text-ink-700 ring-1 ring-inset ring-ink-200">{v}</span> : null);
  const titik = <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" title="Belum disimpan" />;
  const subKonten = (
    <>
      {MENUS.map((m) => (
        <Fragment key={m}>
          <p className="px-2.5 pb-1 pt-2.5 text-[0.6875rem] font-medium text-ink-500">{m}</p>
          {SECTIONS.filter((s) => s.menu === m).map((s) => (
            <Link key={s.id} href={`/admin/konten?b=${s.id}`} onClick={isKonten ? () => laci.current?.close() : guard} className={cx(item(section === s.id), '!h-8')} aria-current={section === s.id ? 'page' : undefined}>
              <span className="flex-1 truncate">{s.label}</span>
              {dirty.includes(s.id) && titik}
            </Link>
          ))}
        </Fragment>
      ))}
    </>
  );

  const menu = (kecil: boolean) => (
    <nav aria-label="Menu admin" className={cx('flex-1 space-y-0.5 px-3 pb-4', !kecil && 'overflow-y-auto')}>
      {tabs.map((t) => {
        const on = active(t.href);
        const konten = t.href === '/admin/konten';
        const ikon = <t.icon className={cx('h-5 w-5 shrink-0', on ? 'text-ink-700' : 'text-ink-400 group-hover/item:text-ink-500')} />;
        if (kecil)
          return (
            <div key={t.href} className="group/tip relative">
              <Link href={t.href} onClick={konten && isKonten ? undefined : guard} className={cx(item(on), 'justify-center !px-0')} aria-current={on ? 'page' : undefined} aria-label={t.label}>
                {ikon}
                {(n[t.href] > 0 || (konten && dirty.length > 0)) && <span className={cx('absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full', konten ? 'bg-amber-500' : 'bg-blue-500')} />}
              </Link>
              {konten ? (
                <div className="invisible absolute left-full top-0 z-50 pl-3 opacity-0 transition-opacity group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100">
                  <div className="w-52 rounded-md bg-ink-0 p-1.5 shadow-pop ring-1 ring-ink-200">{subKonten}</div>
                </div>
              ) : (
                <span aria-hidden className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-ink-950 px-2.5 py-1.5 text-caption font-medium text-ink-0 opacity-0 transition-opacity group-focus-within/tip:opacity-100 group-hover/tip:opacity-100">
                  {t.label}
                  {n[t.href] > 0 && ` · ${n[t.href]}`}
                </span>
              )}
            </div>
          );
        if (konten)
          return (
            <div key={t.href}>
              <div className="relative">
                <Link href={t.href} onClick={(e) => { kontenTerakhir = true; setKontenBuka(true); if (isKonten) laci.current?.close(); else guard(e); }} className={cx(item(on && !section), '!pr-9')} aria-current={on && !section ? 'page' : undefined}>
                  {ikon}
                  <span className="flex-1 truncate">{t.label}</span>
                </Link>
                <button type="button" aria-expanded={kontenBuka} aria-label="Buka tutup menu konten website" onClick={() => { kontenTerakhir = !kontenBuka; setKontenBuka(!kontenBuka); }} className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-[6px] text-ink-400 hover:bg-ink-200/60 hover:text-ink-950">
                  <ChevronDown className={cx('h-4 w-4 transition-transform', kontenBuka && 'rotate-180')} />
                </button>
              </div>
              {kontenBuka && <div className="ml-5 border-l border-ink-200 pb-1 pl-2">{subKonten}</div>}
            </div>
          );
        return (
          <Link key={t.href} href={t.href} onClick={guard} className={item(on)} aria-current={on ? 'page' : undefined}>
            {ikon}
            <span className="flex-1 truncate">{t.label}</span>
            {angka(n[t.href])}
          </Link>
        );
      })}
    </nav>
  );

  const akun = (kecil: boolean) => (
    <div className="p-3">
      <MenuAksi
        label="Menu akun"
        placement={kecil ? 'right bottom' : 'top start'}
        className={cx('flex w-full items-center gap-2.5 rounded-sm text-left outline-none hover:bg-ink-50 data-[focus-visible]:ring-2 data-[focus-visible]:ring-blue-500', kecil ? 'justify-center p-1' : 'p-2 ring-1 ring-ink-200')}
        trigger={
          <>
            <Inisial nama={me.nama || 'Admin'} />
            {!kecil && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-s font-semibold text-ink-950">{me.nama || 'Admin'}</span>
                  <span className="block truncate text-caption text-ink-500">{me.peran.map((p) => ROLES[p].label).join(', ')}</span>
                </span>
                <ChevronSelectorVertical className="h-4 w-4 shrink-0 text-ink-400" />
              </>
            )}
          </>
        }
        items={[
          me.user !== '' && !me.user.startsWith('-') && { label: 'Ganti kata sandi', icon: Key01, onAction: () => (window.location.href = '/admin/pendapatan#sandi') },
          { label: 'Lihat website', icon: LinkExternal01, href: '/' },
          { label: 'Keluar', icon: LogOut01, onAction: logout, garis: true },
        ]}
      />
    </div>
  );

  const bawah = tabs.slice(0, 4);
  return (
    <div className="min-h-screen bg-ink-50 pb-24 transition-[padding] duration-200 lg:pb-10 lg:pl-[var(--side)]" style={{ '--side': ciut ? '4.25rem' : '16rem' } as CSSProperties}>
      {/* Menu samping (desktop) */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[var(--side)] flex-col border-r border-ink-200 bg-ink-0 transition-[width] duration-200 lg:flex">
        <Link href="/admin" onClick={guard} className={cx('flex h-14 shrink-0 items-center gap-2.5', ciut ? 'justify-center' : 'px-5')} aria-label="Dashboard MDFKINGPC">
          <Image src="/logo-mark.png" alt="" width={26} height={24} />
          {!ciut && <span className="truncate text-body-s font-bold">MDFKINGPC</span>}
        </Link>
        <div className="h-2" />
        {menu(ciut)}
        {akun(ciut)}
      </aside>

      <header className="no-print sticky top-0 z-30 border-b border-ink-200 bg-ink-0">
        <div className="flex h-14 items-center gap-2 px-4 lg:gap-3 lg:pl-4 lg:pr-6">
          <button type="button" onClick={lipat} className={cx(iconBtn, 'hidden lg:inline-flex')} aria-label={ciut ? 'Lebarkan menu' : 'Ciutkan menu'} aria-expanded={!ciut} title={ciut ? 'Lebarkan menu' : 'Ciutkan menu'}>
            <LayoutLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => laci.current?.showModal()} className={cx(iconBtn, '-ml-2 lg:hidden')} aria-label="Buka menu">
            <Menu02 className="h-5 w-5" />
          </button>
          <span className="hidden h-5 w-px bg-ink-200 lg:block" />
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {crumbs.map((c) => (
              <Fragment key={c.href}>
                <Link href={c.href} onClick={guard} className="shrink-0 text-body-s font-medium text-ink-500 hover:text-ink-950">{c.label}</Link>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-300" aria-hidden />
              </Fragment>
            ))}
            <h1 className="min-w-0 truncate text-body-s font-semibold">{title}</h1>
            {badge && <span className="ml-1 hidden shrink-0 sm:block">{badge}</span>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      </header>

      <div className="mx-auto max-w-[116rem] px-4 pt-4 lg:px-6 lg:pt-6">{children}</div>

      {/* Menu bawah (HP dan tablet) */}
      <nav aria-label="Menu cepat" className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-ink-0 lg:hidden">
        {bawah.map((t) => (
          <Link key={t.href} href={t.href} onClick={guard} className={cx('flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[0.6875rem] font-medium', active(t.href) ? 'text-ink-950' : 'text-ink-500')} aria-current={active(t.href) ? 'page' : undefined}>
            <t.icon className="h-5 w-5" />
            {t.short}
          </Link>
        ))}
        <button type="button" onClick={() => laci.current?.showModal()} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-[0.6875rem] font-medium text-ink-500">
          <Menu02 className="h-5 w-5" />
          Menu
        </button>
      </nav>
      <dialog ref={laci} onClick={(e) => e.target === e.currentTarget && laci.current?.close()} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-ink-0 p-0 text-ink-950 shadow-pop backdrop:bg-black/50 lg:hidden" aria-label="Menu admin">
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center gap-2.5 pl-5 pr-3">
            <Image src="/logo-mark.png" alt="" width={26} height={24} />
            <span className="flex-1 text-body-s font-bold">MDFKINGPC</span>
            <button type="button" onClick={() => laci.current?.close()} className={iconBtn} aria-label="Tutup menu"><X className="h-5 w-5" /></button>
          </div>
          {menu(false)}
          {/* Menu akun biasa: menu melayang tidak bisa tampil di atas laci. */}
          <div className="space-y-0.5 border-t border-ink-200 p-3">
            <div className="flex items-center gap-2.5 px-2.5 pb-2">
              <Inisial nama={me.nama || 'Admin'} />
              <span className="min-w-0"><span className="block truncate text-body-s font-semibold">{me.nama || 'Admin'}</span><span className="block truncate text-caption text-ink-500">{me.peran.map((p) => ROLES[p].label).join(', ')}</span></span>
            </div>
            {me.user !== '' && !me.user.startsWith('-') && <Link href="/admin/pendapatan#sandi" onClick={guard} className={item(false)}><Key01 className="h-5 w-5 text-ink-400" /> Ganti kata sandi</Link>}
            <a href="/" target="_blank" className={item(false)}><LinkExternal01 className="h-5 w-5 text-ink-400" /> Lihat website</a>
            <button type="button" onClick={logout} className={item(false)}><LogOut01 className="h-5 w-5 text-ink-400" /> Keluar</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode }) {
  return (
    <div
      className={cx(
        'rounded-md border px-3.5 py-2.5 text-body-s',
        tone === 'info' && 'border-blue-100 bg-blue-50 text-blue-700',
        tone === 'error' && 'border-red-100 bg-red-50 text-red-700',
        tone === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-800',
        tone === 'warn' && 'border-amber-200 bg-amber-50 text-amber-800',
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
