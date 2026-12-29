'use client';

import type { ComponentType, ReactNode } from 'react';
import { DotsVertical } from '@untitledui/icons';
import { Button as AriaButton, Menu, MenuItem, MenuTrigger, Popover, Separator } from 'react-aria-components';
import { cx } from '@/lib/format';

export type Icon = ComponentType<{ className?: string }>;

const WARNA = {
  gray: 'bg-ink-50 text-ink-700 ring-ink-200',
  red: 'bg-red-50 text-red-700 ring-red-100',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-100',
  purple: 'bg-violet-50 text-violet-700 ring-violet-200',
} as const;
export type Warna = keyof typeof WARNA;

export function Badge({ color = 'gray', dot, children }: { color?: Warna; dot?: boolean; children: ReactNode }) {
  return (
    <span className={cx('inline-flex w-max items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-caption font-medium ring-1 ring-inset', WARNA[color])}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />}
      {children}
    </span>
  );
}

/** Status servis di spreadsheet, tanpa nomor urutnya. */
export function StatusServis({ status }: { status: string }) {
  const n = parseInt(status, 10) || 0;
  const teks = ['Baru', 'Menunggu barang', 'Barang sampai', 'Dikerjakan', 'Selesai', 'Sudah diantar', 'Dibatalkan'][n] || status;
  const warna: Warna[] = ['gray', 'amber', 'blue', 'purple', 'green', 'gray', 'red'];
  return (
    <Badge color={warna[n] || 'gray'} dot>
      {teks}
    </Badge>
  );
}

export const iconBtn = 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-950 disabled:opacity-40';

export interface MenuEntry {
  label: string;
  icon?: Icon;
  onAction?: () => void;
  href?: string; // membuka tab baru
  danger?: boolean;
  garis?: boolean; // garis pemisah di atasnya
}

/** Menu titik tiga untuk aksi yang jarang dipakai, supaya baris tabel tidak penuh tombol. */
export function MenuAksi({ label, items, trigger, className, placement = 'bottom end' }: { label: string; items: (MenuEntry | false | null | undefined | '')[]; trigger?: ReactNode; className?: string; placement?: 'bottom end' | 'top start' | 'right bottom' }) {
  const list = items.filter(Boolean) as MenuEntry[];
  return (
    <MenuTrigger>
      <AriaButton aria-label={label} className={className || iconBtn}>
        {trigger || <DotsVertical className="h-4 w-4" />}
      </AriaButton>
      <Popover placement={placement} offset={4} className="z-50 min-w-48 overflow-hidden rounded-md bg-ink-0 py-1 shadow-pop ring-1 ring-ink-200">
        <Menu className="outline-none" aria-label={label}>
          {list.flatMap((m) => [
            m.garis ? <Separator key={`${m.label}-g`} className="my-1 border-t border-ink-200" /> : null,
            <MenuItem
              key={m.label}
              onAction={m.onAction}
              href={m.href}
              target={m.href ? '_blank' : undefined}
              rel={m.href ? 'noopener noreferrer' : undefined}
              className={cx('mx-1 flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-body-s font-medium outline-none data-[focused]:bg-ink-100', m.danger ? 'text-red-600' : 'text-ink-700')}
            >
              {m.icon && <m.icon className={cx('h-4 w-4 shrink-0', m.danger ? 'text-red-500' : 'text-ink-400')} />}
              {m.label}
            </MenuItem>,
          ])}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

/** Tab garis bawah dengan jumlah data. */
export function Tabs({ items, value, onChange, label }: { items: { id: string; label: string; n?: number }[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="scrollbar-none flex gap-4 overflow-x-auto border-b border-ink-200">
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(t.id)} className={cx('-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-0.5 pb-2.5 pt-1 text-body-s font-semibold transition-colors', on ? 'border-ink-950 text-ink-950' : 'border-transparent text-ink-500 hover:text-ink-950')}>
            {t.label}
            {t.n !== undefined && <span className={cx('tabular rounded-full px-1.5 py-px text-[0.6875rem] font-medium', on ? 'bg-ink-950 text-ink-0' : 'bg-ink-100 text-ink-500')}>{t.n}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Inisial({ nama, kecil }: { nama: string; kecil?: boolean }) {
  return <span className={cx('flex shrink-0 items-center justify-center rounded-full bg-ink-100 font-semibold text-ink-700 ring-1 ring-inset ring-ink-200', kecil ? 'h-6 w-6 text-[0.6875rem]' : 'h-9 w-9 text-body-s')}>{(nama.trim()[0] || '?').toUpperCase()}</span>;
}
