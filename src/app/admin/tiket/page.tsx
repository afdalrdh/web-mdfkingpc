'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, RefreshCw, Search } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { useMe } from '@/components/admin/Me';
import { statusTone } from '@/components/admin/types';
import { useBisnis } from '@/components/admin/useBisnis';
import { nomor, punyaInvoice, sla, tanggalPendek, type Tiket } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';
import { parseRp } from '@/lib/invoice';

const FILTERS = [
  { id: 'aktif', label: 'Aktif' },
  { id: 'saya', label: 'Tugas saya' },
  { id: 'invoice', label: 'Belum ada invoice' },
  { id: 'bayar', label: 'Belum dibayar' },
  { id: 'semua', label: 'Semua' },
];

export default function DaftarTiket() {
  const { d, loading, err, load } = useBisnis();
  const { nama, peran } = useMe();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('aktif');
  const tickets = useMemo(() => d?.tiket || [], [d]);
  const teknisi = peran.includes('teknisi');
  const lunas = useMemo(() => new Set((d?.transaksi || []).filter((x) => x.status === 'Lunas').flatMap((x) => x.tiket.split(/,\s*/))), [d]);
  const cocok = useMemo<Record<string, (t: Tiket) => boolean>>(
    () => ({
      aktif: (t) => nomor(t.status) < 5,
      saya: (t) => t.teknisi === nama && nomor(t.status) < 5,
      invoice: (t) => !punyaInvoice(t),
      bayar: (t) => punyaInvoice(t) && nomor(t.status) >= 4 && !lunas.has(t.id),
      semua: () => true,
    }),
    [nama, lunas],
  );
  const filters = FILTERS.filter((f) => (f.id === 'saya' ? teknisi : f.id === 'bayar' ? d?.siap !== false : true));

  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get('f');
    if (f && FILTERS.some((x) => x.id === f)) setFilter(f);
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tickets.filter((t) => cocok[filter](t) && (!s || [t.id, t.nama, t.perangkat, t.whatsapp, t.kategori, t.teknisi].some((v) => v.toLowerCase().includes(s))));
  }, [tickets, q, filter, cocok]);

  return (
    <AdminFrame
      title="Tiket & Invoice"
      actions={
        <button type="button" onClick={() => load(true)} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Muat ulang">
          <RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} />
        </button>
      }
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input className="input pl-9" placeholder="Cari ID tiket, nama, perangkat, atau nomor WA" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cx('shrink-0 rounded-full border px-3.5 py-1.5 text-caption font-semibold', filter === f.id ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0')}
          >
            {f.label} {tickets.length > 0 && <span className="opacity-60">{tickets.filter(cocok[f.id]).length}</span>}
          </button>
        ))}
        {loading && tickets.length > 0 && <span className="shrink-0 self-center text-caption text-ink-500">Memperbarui data…</span>}
      </div>

      {err && (
        <div className="mt-4">
          <Notice tone="error">{err}</Notice>
        </div>
      )}

      {loading && !tickets.length ? (
        <div className="mt-4 grid animate-pulse gap-3 md:grid-cols-2" role="status" aria-label="Memuat tiket">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-32 rounded-lg bg-ink-200/70" />
          ))}
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/invoice/${encodeURIComponent(t.id)}`} className="card flex items-start gap-3 p-4 transition-colors hover:border-ink-400">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-caption font-bold">{t.id}</span>
                    <span className={cx('rounded-full px-2 py-0.5 text-caption font-semibold', statusTone(t.status))}>{t.status || 'Belum ada status'}</span>
                  </div>
                  <p className="mt-1.5 truncate text-body-s font-semibold">{t.perangkat || '-'}</p>
                  <p className="truncate text-caption text-ink-500">
                    {t.nama} · {t.kategori}
                    {t.teknisi && ` · ${t.teknisi}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption">
                    {punyaInvoice(t) ? <span className="font-bold text-ink-950">{t.nilai ?? parseRp(t.total) ? rupiah(t.nilai ?? parseRp(t.total)) : 'Invoice sudah ada'}</span> : <span className="font-semibold text-red-500">Invoice belum dibuat</span>}
                    {lunas.has(t.id) && <span className="font-semibold text-green-600">Lunas</span>}
                    {sla(t) && <span className={sla(t)!.telat ? 'font-semibold text-red-500' : 'text-ink-500'}>{sla(t)!.teks}</span>}
                    <span className="text-ink-500">Masuk {tanggalPendek(t.masuk)}</span>
                    {/^ya/i.test(t.promo) && <span className="text-green-600">Ikut promo</span>}
                  </div>
                </div>
                <span className={cx('mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full py-1.5 pl-3 pr-2 text-caption font-semibold', punyaInvoice(t) ? 'border border-ink-200' : 'bg-ink-950 text-ink-0')}>
                  {punyaInvoice(t) ? 'Buka' : 'Buat invoice'} <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </li>
          ))}
          {!list.length && !err && <li className="py-16 text-center text-body-s text-ink-500 md:col-span-2">Tidak ada tiket.</li>}
        </ul>
      )}
    </AdminFrame>
  );
}
