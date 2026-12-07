'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Loader2, RefreshCw, Search } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api } from '@/components/admin/api';
import { statusTone, type Ticket } from '@/components/admin/types';
import { cx } from '@/lib/format';

const FILTERS = [
  { id: 'aktif', label: 'Aktif' },
  { id: 'invoice', label: 'Belum ada invoice' },
  { id: 'semua', label: 'Semua' },
];

export default function AdminHome() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('aktif');

  const load = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await api<{ data: { tickets: Ticket[] } }>('/api/admin/tickets');
      setTickets(res.data.tickets);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tickets.filter((t) => {
      const n = parseInt(t.status, 10) || 0;
      if (filter === 'aktif' && n >= 5) return false;
      if (filter === 'invoice' && t.total) return false;
      if (!s) return true;
      return [t.id, t.nama, t.perangkat, t.whatsapp, t.kategori].some((v) => v.toLowerCase().includes(s));
    });
  }, [tickets, q, filter]);

  const counts = useMemo(
    () => ({
      aktif: tickets.filter((t) => (parseInt(t.status, 10) || 0) < 5).length,
      invoice: tickets.filter((t) => !t.total).length,
      semua: tickets.length,
    }),
    [tickets],
  );

  return (
    <AdminFrame
      title="Tiket & Invoice"
      actions={
        <button type="button" onClick={load} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Muat ulang">
          <RefreshCw className={cx('h-4 w-4', loading && 'animate-spin')} />
        </button>
      }
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input className="input pl-9" placeholder="Cari ID tiket, nama, perangkat, atau nomor WA" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cx('shrink-0 rounded-full border px-3.5 py-1.5 text-caption font-semibold', filter === f.id ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0')}
          >
            {f.label} <span className="opacity-60">{counts[f.id as keyof typeof counts]}</span>
          </button>
        ))}
      </div>

      {err && (
        <div className="mt-4">
          <Notice tone="error">{err}</Notice>
        </div>
      )}

      {loading && !tickets.length ? (
        <div className="flex justify-center py-20 text-ink-500">
          <Loader2 className="h-6 w-6 animate-spin" />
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
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption">
                    {t.total ? <span className="font-bold text-ink-950">{t.total}</span> : <span className="font-semibold text-red-500">Invoice belum dibuat</span>}
                    {t.sla && <span className="text-ink-500">SLA: {t.sla}</span>}
                    {/^ya/i.test(t.promo) && <span className="text-green-600">Ikut promo</span>}
                  </div>
                </div>
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ink-400" />
              </Link>
            </li>
          ))}
          {!list.length && !err && <li className="py-16 text-center text-body-s text-ink-500 md:col-span-2">Tidak ada tiket.</li>}
        </ul>
      )}
    </AdminFrame>
  );
}
