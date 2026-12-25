'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { SearchLg } from '@untitledui/icons';
import { cx, rupiah } from '@/lib/format';
import type { ItemHarga } from '@/lib/harga';

const judul = (p: ItemHarga) => (p.id === 'lain' && p.kategori !== 'Umum' ? `${p.kategori}, di luar daftar website` : p.id === 'lain' ? 'Lainnya' : p.kategori);

/** Kotak cari jasa dan barang. Ketik, pilih dengan panah atau klik. Kata yang tidak ada di daftar bisa langsung dijadikan item. */
export function PilihItem({ list: semua, onPilih, onBaru }: { list: ItemHarga[]; onPilih: (p: ItemHarga) => void; onBaru: (nama: string) => void }) {
  const id = useId();
  const [q, setQ] = useState('');
  const [buka, setBuka] = useState(false);
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useMemo(() => {
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
    return semua.filter((p) => kata.every((k) => `${p.name} ${p.kategori}`.toLowerCase().includes(k)));
  }, [semua, q]);
  const n = list.length + (q.trim() ? 1 : 0);
  useEffect(() => setI(0), [q]);
  useEffect(() => {
    if (buka) document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: 'nearest' });
  }, [i, buka, id]);

  const pilih = (k: number) => {
    if (k < list.length) onPilih(list[k]);
    else if (q.trim()) onBaru(q.trim());
    setQ('');
    setI(0);
  };
  return (
    <div ref={box} className="relative min-w-0 flex-1 basis-56" onBlur={(e) => !box.current?.contains(e.relatedTarget as Node) && setBuka(false)}>
      <SearchLg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
      <input
        className="input !pl-9"
        role="combobox"
        aria-expanded={buka}
        aria-controls={`${id}-list`}
        aria-activedescendant={buka && n ? `${id}-${i}` : undefined}
        aria-label="Tambah jasa atau barang"
        placeholder="Tambah jasa atau barang"
        autoComplete="off"
        value={q}
        onFocus={() => setBuka(true)}
        onClick={() => setBuka(true)}
        onChange={(e) => { setQ(e.target.value); setBuka(true); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setBuka(true);
            if (n) setI((i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n);
          } else if (e.key === 'Enter' && buka && n) {
            e.preventDefault();
            pilih(i);
          } else if (e.key === 'Escape') setBuka(false);
        }}
      />
      {buka && n > 0 && (
        <ul id={`${id}-list`} role="listbox" aria-label="Jasa dan barang" className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-md bg-ink-0 p-1 shadow-pop ring-1 ring-ink-200">
          {list.map((p, k) => (
            <li key={p.id + p.kategori + p.name + k} role="presentation">
              {(k === 0 || judul(list[k - 1]) !== judul(p)) && <p className="px-2.5 pb-1 pt-2 text-[0.6875rem] font-medium text-ink-500">{judul(p)}</p>}
              {/* mousedown, bukan click, supaya kotak cari tidak kehilangan fokus lebih dulu */}
              <div id={`${id}-${k}`} role="option" aria-selected={i === k} onMouseEnter={() => setI(k)} onMouseDown={(e) => { e.preventDefault(); pilih(k); }} className={cx('flex cursor-pointer justify-between gap-3 rounded-[6px] px-2.5 py-1.5 text-body-s', i === k && 'bg-ink-100')}>
                <span className="min-w-0 truncate">{p.name}</span>
                <span className="tabular shrink-0 text-ink-500">{p.label || rupiah(p.price)}</span>
              </div>
            </li>
          ))}
          {q.trim() && (
            <li id={`${id}-${list.length}`} role="option" aria-selected={i === list.length} onMouseEnter={() => setI(list.length)} onMouseDown={(e) => { e.preventDefault(); pilih(list.length); }} className={cx('cursor-pointer rounded-[6px] px-2.5 py-1.5 text-body-s', i === list.length && 'bg-ink-100')}>
              Tambah <b className="font-semibold">{q.trim()}</b> sebagai item baru
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
