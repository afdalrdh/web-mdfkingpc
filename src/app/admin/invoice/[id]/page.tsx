'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, Gift, Loader2, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { api } from '@/components/admin/api';
import { statusTone, type InvoiceItem, type Ticket } from '@/components/admin/types';
import type { InvoicePreset } from '@/content/types';
import { cx, normalizePhone, rupiah } from '@/lib/format';

let seq = 0;
const newKey = () => `i${Date.now()}${seq++}`;

function categoryFor(kategori: string): string {
  const k = kategori.toLowerCase();
  if (k.includes('mouse')) return 'Mouse';
  if (k.includes('keyboard')) return 'Keyboard';
  if (k.includes('joystick') || k.includes('controller') || k.includes('stik')) return 'Joystick';
  if (k.includes('laptop') || k.includes('pc')) return 'Laptop & PC';
  return 'Umum';
}

export default function InvoicePage({ params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [presets, setPresets] = useState<InvoicePreset[]>([]);
  const [statusOptions, setStatusOptions] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [tindakan, setTindakan] = useState('');
  const [tindakanEdited, setTindakanEdited] = useState(false);
  const [invoiceUrl, setInvoiceUrl] = useState('');
  const [presetCat, setPresetCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [t, c] = await Promise.all([
          api<{ data: { ticket: Ticket; items: Omit<InvoiceItem, 'key'>[]; statusOptions: string[] }; invoiceUrl: string }>(`/api/admin/ticket?id=${encodeURIComponent(id)}`),
          api<{ content: { presets: InvoicePreset[] } }>('/api/admin/content').catch(() => ({ content: { presets: [] as InvoicePreset[] } })),
        ]);
        setTicket(t.data.ticket);
        setItems(t.data.items.map((i) => ({ ...i, key: newKey() })));
        setStatusOptions(t.data.statusOptions || []);
        setStatus(t.data.ticket.status);
        setTindakan(t.data.ticket.tindakan);
        setTindakanEdited(Boolean(t.data.ticket.tindakan));
        setInvoiceUrl(t.invoiceUrl);
        setPresets(c.content.presets || []);
        setPresetCat(categoryFor(t.data.ticket.kategori));
      } catch (e) {
        setErr((e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const total = useMemo(() => items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0), [items]);
  const promo = /^ya/i.test(ticket?.promo || '');
  const group = ticket?.perangkat?.trim() || 'Lainnya';
  const presetCats = useMemo(() => Array.from(new Set(presets.map((p) => p.category))), [presets]);
  const shownPresets = presets.filter((p) => p.category === presetCat || (presetCat !== 'Umum' && p.category === 'Umum'));

  useEffect(() => {
    if (!tindakanEdited) setTindakan(items.map((i) => (i.qty > 1 ? `${i.name} x${i.qty}` : i.name)).join(', '));
  }, [items, tindakanEdited]);

  const update = (key: string, patch: Partial<InvoiceItem>) => {
    setSaved(false);
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  };
  const add = (p?: InvoicePreset) => {
    setSaved(false);
    setItems((list) => {
      if (p) {
        const exist = list.find((i) => i.name === p.name && i.price === p.price);
        if (exist) return list.map((i) => (i === exist ? { ...i, qty: i.qty + 1 } : i));
      }
      const isOther = p && /antar|jemput|ongkir/i.test(p.name);
      return [...list, { key: newKey(), group: isOther ? 'Lainnya' : group, name: p?.name || '', qty: 1, price: p?.price || 0 }];
    });
  };
  const remove = (key: string) => {
    setSaved(false);
    setItems((list) => list.filter((i) => i.key !== key));
  };
  const applyPromo = () => {
    setSaved(false);
    setItems((list) => {
      const has = list.some((i) => /bongkar/i.test(i.name));
      if (!has) return [...list, { key: newKey(), group, name: 'Bongkar pasang (promo testimoni)', qty: 1, price: 0 }];
      return list.map((i) => (/bongkar/i.test(i.name) ? { ...i, price: 0, name: i.name.includes('promo') ? i.name : `${i.name} (promo testimoni)` } : i));
    });
  };

  const save = async () => {
    setErr('');
    if (!items.some((i) => i.name.trim() && i.qty > 0)) {
      setErr('Tambahkan minimal satu item.');
      return;
    }
    setSaving(true);
    try {
      await api('/api/admin/invoice', { method: 'POST', body: JSON.stringify({ id, items, status, tindakan }) });
      setSaved(true);
      setTicket((t) => (t ? { ...t, status, total: `Rp ${total.toLocaleString('en-US')}` } : t));
      setTimeout(() => document.getElementById('hasil')?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const waText = ticket
    ? `Halo ${ticket.nama}, servis ${ticket.perangkat} (tiket ${id}) sudah selesai.\n\nTotal biaya: ${rupiah(total)}\nInvoice: ${invoiceUrl}\n\nSilakan kirim bukti transfer setelah melakukan pembayaran. Terima kasih - MDFKINGPC`
    : '';

  const copy = async () => {
    await navigator.clipboard.writeText(invoiceUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AdminFrame
      title={id}
      back={
        <Link href="/admin" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Kembali">
          <ArrowLeft className="h-4 w-4" />
        </Link>
      }
    >
      {loading ? (
        <div className="flex justify-center py-20 text-ink-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : !ticket ? (
        <Notice tone="error">{err || 'Tiket tidak ditemukan.'}</Notice>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Info tiket */}
          <section className="card h-fit min-w-0 p-5 lg:col-span-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-caption font-bold">{ticket.id}</span>
              <span className={cx('rounded-full px-2 py-0.5 text-caption font-semibold', statusTone(ticket.status))}>{ticket.status || '-'}</span>
            </div>
            <p className="mt-3 font-display text-h3 uppercase">{ticket.perangkat}</p>
            <p className="text-caption text-ink-500">{ticket.kategori}</p>
            <dl className="mt-4 space-y-3 text-body-s">
              <div>
                <dt className="text-caption text-ink-500">Pelanggan</dt>
                <dd className="font-semibold">{ticket.nama}</dd>
                <dd>
                  <a className="text-caption text-blue-700 underline" href={`https://wa.me/${normalizePhone(ticket.whatsapp)}`} target="_blank" rel="noopener noreferrer">
                    {ticket.whatsapp}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Penyerahan</dt>
                <dd>{ticket.metode}</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Kendala</dt>
                <dd>{ticket.kendala}</dd>
                {ticket.catatan && <dd className="mt-1 text-caption text-ink-500">Catatan: {ticket.catatan}</dd>}
              </div>
              {ticket.teknisi && (
                <div>
                  <dt className="text-caption text-ink-500">Teknisi</dt>
                  <dd>{ticket.teknisi}</dd>
                </div>
              )}
            </dl>
            {promo && (
              <div className="mt-4 rounded-sm bg-green-500/10 p-3 text-caption text-green-600">
                <p className="font-semibold">Pelanggan ikut promo gratis bongkar pasang.</p>
                <button type="button" onClick={applyPromo} className="mt-2 inline-flex items-center gap-1.5 font-semibold underline">
                  <Gift className="h-3.5 w-3.5" /> Gratiskan bongkar pasang
                </button>
              </div>
            )}
          </section>

          {/* Item invoice */}
          <section className="min-w-0 space-y-5 lg:col-span-8">
            <div className="card p-5">
              <h2 className="font-display text-h4 uppercase">Tambah cepat</h2>
              <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto">
                {presetCats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPresetCat(c)}
                    className={cx('shrink-0 rounded-full border px-3 py-1 text-caption font-semibold', presetCat === c ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200')}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {shownPresets.map((p) => (
                  <button key={p.category + p.name} type="button" onClick={() => add(p)} className="rounded-sm border border-ink-200 bg-ink-50 px-3 py-2 text-left text-caption hover:border-ink-950">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="text-ink-500">{rupiah(p.price)}</span>
                  </button>
                ))}
                <button type="button" onClick={() => add()} className="flex items-center gap-1 rounded-sm border border-dashed border-ink-300 px-3 py-2 text-caption font-semibold">
                  <Plus className="h-3.5 w-3.5" /> Item lain
                </button>
              </div>
            </div>

            <div className="card divide-y divide-ink-200">
              <div className="flex items-center justify-between p-5">
                <h2 className="font-display text-h4 uppercase">Rincian invoice</h2>
                <span className="text-caption text-ink-500">{items.length} item</span>
              </div>
              {items.length === 0 && <p className="p-5 text-body-s text-ink-500">Belum ada item. Pilih dari tambah cepat atau tambahkan item lain.</p>}
              {items.map((it) => (
                <div key={it.key} className="grid gap-3 p-4 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-5">
                    <label className="label">Nama barang / jasa</label>
                    <input className="input" value={it.name} onChange={(e) => update(it.key, { name: e.target.value })} placeholder="mis. Ganti switch" />
                    <input
                      className="mt-1.5 w-full bg-transparent text-caption italic text-ink-500 focus:outline-none"
                      value={it.group}
                      onChange={(e) => update(it.key, { group: e.target.value })}
                      aria-label="Kelompok item"
                      title="Kelompok item (nama perangkat atau 'Lainnya')"
                    />
                  </div>
                  <div className="flex items-end gap-3 sm:col-span-7">
                    <div>
                      <span className="label">Qty</span>
                      <div className="flex items-center rounded-sm border border-ink-200">
                        <button type="button" className="flex h-10 w-9 items-center justify-center" onClick={() => update(it.key, { qty: Math.max(1, it.qty - 1) })} aria-label="Kurangi">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-body-s font-semibold">{it.qty}</span>
                        <button type="button" className="flex h-10 w-9 items-center justify-center" onClick={() => update(it.key, { qty: it.qty + 1 })} aria-label="Tambah">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="label">Harga satuan</label>
                      <input
                        className="input"
                        inputMode="numeric"
                        value={it.price ? it.price.toLocaleString('id-ID') : '0'}
                        onChange={(e) => update(it.key, { price: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                      />
                    </div>
                    <div className="hidden w-28 text-right sm:block">
                      <span className="label">Subtotal</span>
                      <p className="py-2.5 text-body-s font-bold">{rupiah(it.qty * it.price)}</p>
                    </div>
                    <button type="button" onClick={() => remove(it.key)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-ink-400 hover:bg-red-50 hover:text-red-500" aria-label="Hapus item">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card grid gap-4 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="tindakan">
                  Tindakan & suku cadang (ringkasan di Master_Servis)
                </label>
                <textarea
                  id="tindakan"
                  className="input min-h-20"
                  value={tindakan}
                  onChange={(e) => {
                    setTindakan(e.target.value);
                    setTindakanEdited(true);
                  }}
                />
              </div>
              <div>
                <label className="label" htmlFor="status">
                  Status pengerjaan
                </label>
                <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {!statusOptions.includes(status) && <option value={status}>{status || '-'}</option>}
                  {statusOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {err && <Notice tone="error">{err}</Notice>}

            {saved && (
              <div id="hasil" className="card border-ink-950 p-5">
                <p className="flex items-center gap-2 text-body-s font-semibold text-green-600">
                  <Check className="h-4 w-4" /> Invoice tersimpan ke Google Sheets.
                </p>
                <p className="mt-1 text-caption text-ink-500">Buka invoice untuk memeriksa, mencetak, atau mengunduh PDF, lalu kirim ke pelanggan.</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <a href={invoiceUrl} target="_blank" rel="noopener noreferrer" className="btn-dark">
                    Buka invoice <ExternalLink className="h-4 w-4" />
                  </a>
                  <a href={`https://wa.me/${normalizePhone(ticket.whatsapp)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    Kirim WA <MessageCircle className="h-4 w-4" />
                  </a>
                  <button type="button" onClick={copy} className="btn-outline">
                    {copied ? 'Tersalin' : 'Salin link'} <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {!saved && ticket.total && invoiceUrl && (
              <p className="text-caption text-ink-500">
                Invoice sudah pernah dibuat ({ticket.total}).{' '}
                <a href={invoiceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline">
                  Lihat invoice saat ini
                </a>
              </p>
            )}
          </section>

          {/* Total menempel */}
          <div className="fixed inset-x-0 bottom-16 z-20 border-t border-ink-200 bg-ink-0 px-4 py-3 sm:bottom-0 lg:col-span-12">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <div>
                <p className="text-caption text-ink-500">Total</p>
                <p className="font-display text-h3">{rupiah(total)}</p>
              </div>
              <button type="button" onClick={save} disabled={saving} className="btn-primary px-6">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {saved ? 'Simpan ulang' : 'Simpan invoice'}
              </button>
            </div>
          </div>
          <div className="h-24 lg:col-span-12" aria-hidden />
        </div>
      )}
    </AdminFrame>
  );
}
