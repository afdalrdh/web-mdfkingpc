'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ChevronLeft, ChevronRight, ChevronSelectorVertical } from '@untitledui/icons';
import { cx } from '@/lib/format';

export interface Kolom<T> {
  id: string;
  label: string;
  cell: (row: T) => ReactNode;
  sort?: (row: T) => string | number; // kolom bisa diurutkan
  kanan?: boolean; // rata kanan, untuk angka
  lebar?: string; // contoh: 'w-32'
  mulai?: 'md' | 'lg' | 'xl' | '2xl'; // disembunyikan di layar yang lebih sempit
  total?: ReactNode; // isi baris jumlah di bawah
}

const TAMPIL = { md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell', '2xl': 'hidden 2xl:table-cell' };

interface Props<T> {
  label: string;
  rows: T[];
  kolom: Kolom<T>[];
  kunci: (row: T) => string;
  /** Tampilan satu data di HP. Tanpa ini, tabel digeser ke samping. */
  hp?: (row: T) => ReactNode;
  onBuka?: (row: T) => void;
  kosong?: ReactNode;
  memuat?: boolean;
  urut?: { id: string; turun: boolean };
  atas?: ReactNode; // alat pencarian dan filter
  perHalaman?: number;
  redup?: (row: T) => boolean;
}

/** Tabel data: urutkan lewat judul kolom, halaman, baris jumlah, dan versi daftar untuk HP. */
export function Tabel<T>({ label, rows, kolom, kunci, hp, onBuka, kosong, memuat, urut, atas, perHalaman = 20, redup }: Props<T>) {
  const [u, setU] = useState(urut || null);
  const [hal, setHal] = useState(0);
  const [per, setPer] = useState(perHalaman);

  const list = useMemo(() => {
    const k = u && kolom.find((x) => x.id === u.id);
    if (!k?.sort) return rows;
    const f = k.sort;
    return [...rows].sort((a, b) => {
      const x = f(a);
      const y = f(b);
      const n = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true });
      return u!.turun ? -n : n;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, u]);
  const banyak = Math.max(1, Math.ceil(list.length / per));
  useEffect(() => {
    if (hal >= banyak) setHal(banyak - 1);
  }, [hal, banyak]);
  const isi = list.slice(hal * per, hal * per + per);
  const pilih = (id: string) => {
    setHal(0);
    setU((v) => (v?.id === id ? { id, turun: !v.turun } : { id, turun: false }));
  };
  const adaTotal = kolom.some((k) => k.total !== undefined) && rows.length > 0;
  const padat = 'px-3 first:pl-4 last:pr-4';

  return (
    <div className="card overflow-hidden">
      {atas && <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">{atas}</div>}
      <div className={cx('overflow-x-auto', hp && 'hidden md:block')}>
        <table className="w-full text-left text-body-s" aria-label={label} aria-busy={memuat}>
          <thead>
            <tr className="h-9 border-b border-ink-200 bg-ink-50">
              {kolom.map((k) => {
                const on = u?.id === k.id;
                return (
                  <th key={k.id} scope="col" aria-sort={on ? (u!.turun ? 'descending' : 'ascending') : undefined} className={cx(padat, 'whitespace-nowrap text-caption font-medium text-ink-500', k.kanan && 'text-right', k.lebar, k.mulai && TAMPIL[k.mulai])}>
                    {k.sort ? (
                      <button type="button" onClick={() => pilih(k.id)} className={cx('inline-flex items-center gap-1 rounded-[4px] py-1 hover:text-ink-950', on && 'text-ink-950', k.kanan && 'flex-row-reverse')}>
                        {k.label}
                        {on ? <ArrowDown className={cx('h-3 w-3 transition-transform', !u!.turun && 'rotate-180')} /> : <ChevronSelectorVertical className="h-3 w-3 opacity-60" />}
                      </button>
                    ) : (
                      k.label || <span className="sr-only">Aksi</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-200">
            {memuat && !rows.length
              ? Array.from({ length: 8 }, (_, i) => (
                  <tr key={i} className="h-[3.25rem]">
                    {kolom.map((k) => (
                      <td key={k.id} className={cx(padat, k.mulai && TAMPIL[k.mulai])}>
                        <span className={cx('block h-3 max-w-32 animate-pulse rounded-full bg-ink-200/80', k.kanan && 'ml-auto')} />
                      </td>
                    ))}
                  </tr>
                ))
              : isi.map((r) => (
                  <tr
                    key={kunci(r)}
                    // Baris bisa diklik di mana saja; tautan di kolom pertama tetap ada untuk keyboard dan tab baru.
                    onClick={(e) => onBuka && !(e.target as HTMLElement).closest('a,button,input,select,label,[role=menu]') && !window.getSelection()?.toString() && onBuka(r)}
                    className={cx('h-[3.25rem] transition-colors', onBuka && 'cursor-pointer hover:bg-ink-50', redup?.(r) && 'opacity-55')}
                  >
                    {kolom.map((k) => (
                      <td key={k.id} className={cx(padat, 'py-2 text-ink-500', k.kanan && 'tabular whitespace-nowrap text-right', k.mulai && TAMPIL[k.mulai])}>
                        {k.cell(r)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
          {adaTotal && (
            <tfoot>
              <tr className="h-10 border-t border-ink-200 bg-ink-50 font-semibold text-ink-950">
                {kolom.map((k) => (
                  <td key={k.id} className={cx(padat, 'whitespace-nowrap', k.kanan && 'tabular text-right', k.mulai && TAMPIL[k.mulai])}>
                    {k.total}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {hp && (
        <ul className="divide-y divide-ink-200 md:hidden">
          {memuat && !rows.length
            ? Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="space-y-2 p-4">
                  <span className="block h-3 w-1/2 animate-pulse rounded-full bg-ink-200/80" />
                  <span className="block h-3 w-3/4 animate-pulse rounded-full bg-ink-200/80" />
                </li>
              ))
            : isi.map((r) => <li key={kunci(r)} className={cx(redup?.(r) && 'opacity-55')}>{hp(r)}</li>)}
        </ul>
      )}
      {!rows.length && !memuat && <div className="px-4 py-12 text-center text-body-s text-ink-500">{kosong || 'Belum ada data.'}</div>}
      {list.length > 10 && (
        <div className="flex items-center justify-between gap-3 border-t border-ink-200 px-4 py-2 text-caption text-ink-500">
          <span className="tabular">
            {hal * per + 1}–{Math.min(list.length, (hal + 1) * per)} dari {list.length}
          </span>
          <span className="flex items-center gap-2">
            <label className="hidden items-center gap-2 sm:flex">
              Per halaman
              <select className="input !min-h-0 !w-auto !py-1 !pl-2 !pr-7 !text-caption" value={per} onChange={(e) => { setPer(Number(e.target.value)); setHal(0); }}>
                {[10, 20, 50, 100].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <button type="button" className="btn-outline !min-h-0 !px-2 !py-1.5" disabled={hal === 0} onClick={() => setHal(hal - 1)} aria-label="Halaman sebelumnya">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" className="btn-outline !min-h-0 !px-2 !py-1.5" disabled={hal >= banyak - 1} onClick={() => setHal(hal + 1)} aria-label="Halaman berikutnya">
              <ChevronRight className="h-4 w-4" />
            </button>
          </span>
        </div>
      )}
    </div>
  );
}

/** Dua baris teks dalam satu sel. */
export function Sel({ a, b }: { a: ReactNode; b?: ReactNode }) {
  return (
    <span className="block min-w-0">
      <span className="block truncate font-medium text-ink-950">{a}</span>
      {b && <span className="block truncate text-caption text-ink-500">{b}</span>}
    </span>
  );
}
