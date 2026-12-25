'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, FileCheck2, Gift, Loader2, Minus, Plus, Send, Tag, Trash2 } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { InvoicePreview } from '@/components/admin/InvoicePaper';
import { SendPanel } from '@/components/admin/SendPanel';
import { api, forget } from '@/components/admin/api';
import { ServisCard } from '@/components/admin/ServisCard';
import { DATA_URL } from '@/components/admin/useBisnis';
import { statusTone, type InvoiceItem, type Ticket } from '@/components/admin/types';
import { Segmented } from '@/components/site/Segmented';
import type { InvoicePreset } from '@/content/types';
import { cx, rupiah } from '@/lib/format';
import { invoiceDate, invoiceTotal, parseRp, phoneIntl, type InvoiceData } from '@/lib/invoice';

let seq = 0;
const newKey = () => `i${Date.now()}${seq++}`;
const isUrl = (s: string) => /^https?:/.test(s);

function categoryFor(kategori: string): string {
  const k = kategori.toLowerCase();
  if (k.includes('mouse')) return 'Mouse';
  if (k.includes('keyboard')) return 'Keyboard';
  if (k.includes('joystick') || k.includes('controller') || k.includes('stik')) return 'Joystick';
  if (k.includes('laptop') || k.includes('pc')) return 'Laptop & PC';
  return 'Umum';
}

/** Kata di form pelanggan → item cepat yang cocok. */
const HINTS: [RegExp, RegExp][] = [
  [/scroll|encoder/i, /scroll|encoder/i],
  [/switch|klik/i, /1 tombol|ganti switch/i],
  [/clean|kotor|panas|pasta/i, /clean/i],
  [/baterai|batre|battery/i, /baterai/i],
  [/\bled\b|lampu/i, /\bled\b/i],
  [/analog|drift/i, /analog/i],
  [/\bram\b/i, /\bram\b/i],
  [/\bssd\b/i, /\bssd\b/i],
  [/windows|instal/i, /windows/i],
];

function suggest(t: Ticket, presets: InvoicePreset[], cat: string) {
  const text = `${t.kendala} ${t.catatan}`;
  const pool = presets.filter((p) => p.category === cat || p.category === 'Umum');
  return pool.filter(
    (p) => HINTS.some(([a, b]) => a.test(text) && b.test(p.name)) || /bongkar/i.test(p.name) || (/^jasa antar/i.test(t.metode.trim()) && /antar/i.test(p.name)),
  );
}

export default function InvoicePage({ params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [presets, setPresets] = useState<InvoicePreset[]>([]);
  const [tindakan, setTindakan] = useState('');
  const [tindakanEdited, setTindakanEdited] = useState(false);
  const [presetCat, setPresetCat] = useState('');
  const [view, setView] = useState('isi');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [pdf, setPdf] = useState<{ url: string; date: string; emailReady: boolean } | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfErr, setPdfErr] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const run = useRef(0);

  const lines = useMemo(() => items.map(({ group, name, qty, price }) => ({ group, name, qty, price })), [items]);
  const itemKey = JSON.stringify(lines);
  const dirty = !loading && Boolean(ticket) && JSON.stringify([itemKey, tindakan]) !== savedKey;
  const itemsDirty = !savedKey || JSON.parse(savedKey)[0] !== itemKey;

  const toSend = () => document.getElementById('kirim')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  /** Buat PDF di Apps Script. Kalau isinya tidak berubah, PDF lama yang dipakai. */
  const makePdf = async (scroll = false) => {
    const n = ++run.current;
    setPdfErr('');
    setPdfBusy(true);
    try {
      const { data } = await api<{ data: { pdfUrl: string; date?: string; emailReady: boolean } }>('/api/admin/invoice/pdf', { method: 'POST', body: JSON.stringify({ id }) });
      if (n !== run.current) return;
      setPdf({ url: data.pdfUrl, date: data.date || invoiceDate(), emailReady: data.emailReady });
      if (scroll) setTimeout(toSend, 60);
    } catch (e) {
      if (n === run.current) setPdfErr((e as Error).message);
    } finally {
      if (n === run.current) setPdfBusy(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const [t, c] = await Promise.all([
          api<{ data: { ticket: Ticket; items: Omit<InvoiceItem, 'key'>[]; statusOptions: string[] } }>(`/api/admin/ticket?id=${encodeURIComponent(id)}`),
          api<{ content: { presets: InvoicePreset[] } }>('/api/admin/content?cepat=1').catch(() => ({ content: { presets: [] as InvoicePreset[] } })),
        ]);
        const tk = t.data.ticket;
        const had = isUrl(tk.linkInvoice);
        let list = t.data.items.map((i) => ({ key: newKey(), group: i.group.trim() || 'Lainnya', name: i.name.trim(), qty: i.qty || 1, price: i.price }));
        // Sama dengan Apps Script: tiket lama tanpa rincian memakai ringkasan dari Master_Servis.
        if (!list.length && (had || parseRp(tk.total)))
          list = [{ key: newKey(), group: [tk.kategori, tk.perangkat].filter(Boolean).join(' - ') || 'Servis', name: tk.tindakan || tk.kendala || 'Jasa Servis', qty: 1, price: parseRp(tk.total) }];
        setTicket(tk);
        setItems(list);
        setTindakan(tk.tindakan);
        setTindakanEdited(Boolean(tk.tindakan));
        setPresets(c.content.presets || []);
        setPresetCat(categoryFor(tk.kategori));
        setSavedKey(JSON.stringify([JSON.stringify(list.map(({ group, name, qty, price }) => ({ group, name, qty, price }))), tk.tindakan]));
        // Sama dengan "View Invoice": pastikan PDF cocok dengan isi spreadsheet terbaru.
        if (had) makePdf();
      } catch (e) {
        setErr((e as Error).message);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const total = invoiceTotal(lines);
  const promo = /^ya/i.test(ticket?.promo || '');
  const group = ticket?.perangkat?.trim() || 'Lainnya';
  const presetCats = useMemo(() => Array.from(new Set(presets.map((p) => p.category))), [presets]);
  const suggested = useMemo(() => (ticket ? suggest(ticket, presets, categoryFor(ticket.kategori)) : []), [ticket, presets]);
  const groups = useMemo(() => Array.from(new Set([group, 'Lainnya', ...items.map((i) => i.group)])).filter(Boolean), [items, group]);

  const setRingkasan = (list: InvoiceItem[]) => {
    if (!tindakanEdited) setTindakan(list.filter((i) => i.price >= 0 && i.name).map((i) => (i.qty > 1 ? `${i.name} x${i.qty}` : i.name)).join(', '));
  };
  const change = (fn: (list: InvoiceItem[]) => InvoiceItem[]) => {
    const next = fn(items);
    setErr('');
    setItems(next);
    setRingkasan(next);
  };
  const update = (key: string, patch: Partial<InvoiceItem>) => change((l) => l.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const add = (p?: InvoicePreset) =>
    change((l) => {
      const same = p && l.find((i) => i.name === p.name && i.price === p.price);
      if (same) return l.map((i) => (i === same ? { ...i, qty: i.qty + 1 } : i));
      const other = p && /antar|jemput|ongkir/i.test(p.name);
      return [...l, { key: newKey(), group: other ? 'Lainnya' : group, name: p?.name || '', qty: 1, price: p?.price || 0 }];
    });
  const addDiscount = () => change((l) => [...l, { key: newKey(), group, name: 'Potongan harga', qty: 1, price: 0, discount: true }]);
  const applyPromo = () =>
    change((l) => {
      if (!l.some((i) => /bongkar/i.test(i.name))) return [...l, { key: newKey(), group, name: 'Bongkar pasang (promo testimoni)', qty: 1, price: 0 }];
      return l.map((i) => (/bongkar/i.test(i.name) && i.price >= 0 ? { ...i, price: 0, name: /promo/i.test(i.name) ? i.name : `${i.name} (promo testimoni)` } : i));
    });

  const save = async () => {
    setErr('');
    if (!lines.some((i) => i.name.trim())) return setErr('Tambahkan minimal satu item.');
    if (lines.some((i) => !i.name.trim())) return setErr('Ada item yang belum diberi nama. Isi namanya atau hapus barisnya.');
    if (total < 0) return setErr('Potongan lebih besar dari total. Periksa lagi harganya.');
    setSaving(true);
    try {
      await api('/api/admin/invoice', { method: 'POST', body: JSON.stringify({ id, items: lines, tindakan }) });
      forget(DATA_URL);
      setSavedKey(JSON.stringify([itemKey, tindakan]));
      setTicket((t) => (t ? { ...t, tindakan, total: `Rp ${total.toLocaleString('en-US')}` } : t));
      setSaving(false);
      setView('isi');
      await makePdf(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const data: InvoiceData | null = ticket && { id, nama: ticket.nama, whatsapp: ticket.whatsapp, metode: ticket.metode, date: (!itemsDirty && pdf?.date) || invoiceDate(), items: lines };
  const canSend = Boolean(pdf) && !itemsDirty && !pdfBusy && !pdfErr;
  const busy = saving || pdfBusy;

  const presetBtn = (p: InvoicePreset, hot = false) => {
    const n = items.find((i) => i.name === p.name && i.price === p.price)?.qty;
    return (
      <button
        key={(hot ? 's' : '') + p.category + p.name}
        type="button"
        onClick={() => add(p)}
        className={cx('relative rounded-sm border px-3 py-2 text-left text-caption transition-colors hover:border-ink-950', hot ? 'border-blue-500 bg-blue-50' : 'border-ink-200 bg-ink-50')}
      >
        <span className="block font-semibold">{p.name}</span>
        <span className="text-ink-500">{rupiah(p.price)}</span>
        {n ? <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink-950 px-1 text-caption font-semibold text-ink-0">{n}</span> : null}
      </button>
    );
  };

  return (
    <AdminFrame
      title={`Invoice ${id}`}
      dirty={dirty ? ['invoice'] : []}
      back={
        <Link
          href="/admin/tiket"
          onClick={(e) => dirty && !window.confirm('Invoice belum disimpan. Tetap keluar?') && e.preventDefault()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink-200"
          aria-label="Kembali ke daftar tiket"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
      }
    >
      {loading ? (
        <div className="grid animate-pulse gap-5 lg:grid-cols-12" aria-label="Memuat tiket">
          <div className="space-y-5 lg:col-span-7">
            <div className="h-36 rounded-lg bg-ink-200/70" />
            <div className="h-56 rounded-lg bg-ink-200/70" />
          </div>
          <div className="hidden h-96 rounded-lg bg-ink-200/70 lg:col-span-5 lg:block" />
        </div>
      ) : !ticket || !data ? (
        <Notice tone="error">{err || 'Tiket tidak ditemukan.'}</Notice>
      ) : (
        <>
          <div className="mb-4 lg:hidden">
            <Segmented items={[{ id: 'isi', label: 'Isi invoice' }, { id: 'lihat', label: 'Pratinjau' }]} value={view} onChange={setView} label="Tampilan" />
          </div>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className={cx('min-w-0 space-y-5 lg:col-span-7 lg:block', view === 'lihat' && 'hidden')}>
              {/* Data dari form pemesanan */}
              <section className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cx('rounded-full px-2 py-0.5 text-caption font-semibold', statusTone(ticket.status))}>{ticket.status || 'Belum ada status'}</span>
                  <span className="text-caption text-ink-500">{ticket.kategori}</span>
                </div>
                <h2 className="mt-2 font-title text-h3">{ticket.perangkat || '-'}</h2>
                <dl className="mt-3 grid gap-x-6 gap-y-3 text-body-s sm:grid-cols-2">
                  <div className="min-w-0">
                    <dt className="text-caption text-ink-500">Pelanggan</dt>
                    <dd className="font-semibold">{ticket.nama}</dd>
                    <dd className="text-caption">
                      <a className="text-blue-700 underline" href={`https://wa.me/${phoneIntl(ticket.whatsapp)}`} target="_blank" rel="noopener noreferrer">
                        {ticket.whatsapp}
                      </a>
                    </dd>
                    <dd className="truncate text-caption text-ink-500">{ticket.email || 'Email kosong'}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-caption text-ink-500">Penyerahan</dt>
                    <dd className="break-words">{ticket.metode || '-'}</dd>
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-caption text-ink-500">Permintaan di form</dt>
                    <dd>{ticket.kendala || '-'}</dd>
                    {ticket.catatan && <dd className="mt-1 break-words text-caption text-ink-500">{ticket.catatan}</dd>}
                  </div>
                </dl>
                {promo && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-sm bg-green-500/10 p-3 text-caption">
                    <p className="font-semibold text-ink-800">Pelanggan ikut promo gratis bongkar pasang.</p>
                    <button type="button" onClick={applyPromo} className="inline-flex items-center gap-1.5 font-semibold text-ink-950 underline">
                      <Gift className="h-3.5 w-3.5" /> Gratiskan bongkar pasang
                    </button>
                  </div>
                )}
              </section>

              <ServisCard id={id} items={lines} total={total} itemsDirty={itemsDirty} onStatus={(s) => setTicket((t) => (t ? { ...t, status: s } : t))} />

              {/* Tambah item */}
              <section className="card p-5">
                <h2 className="font-title text-h4">Tambah item</h2>
                {suggested.length > 0 && (
                  <>
                    <p className="mt-3 text-caption font-semibold text-ink-700">Disarankan dari form pelanggan</p>
                    <div className="mt-2 flex flex-wrap gap-2">{suggested.map((p) => presetBtn(p, true))}</div>
                  </>
                )}
                <div className="scrollbar-none mt-4 flex gap-2 overflow-x-auto">
                  {presetCats.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPresetCat(c)}
                      aria-pressed={presetCat === c}
                      className={cx('shrink-0 rounded-full border px-3.5 py-1.5 text-caption font-semibold', presetCat === c ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200')}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {presets.filter((p) => p.category === presetCat && !suggested.includes(p)).map((p) => presetBtn(p))}
                  <button type="button" onClick={() => add()} className="flex items-center gap-1.5 rounded-sm border border-dashed border-ink-400 px-3 py-2.5 text-caption font-semibold">
                    <Plus className="h-3.5 w-3.5" /> Item lain
                  </button>
                  <button type="button" onClick={addDiscount} className="flex items-center gap-1.5 rounded-sm border border-dashed border-ink-400 px-3 py-2.5 text-caption font-semibold">
                    <Tag className="h-3.5 w-3.5" /> Potongan harga
                  </button>
                </div>
              </section>

              {/* Rincian */}
              <section className="card divide-y divide-ink-200">
                <div className="flex items-center justify-between p-5">
                  <h2 className="font-title text-h4">Rincian invoice</h2>
                  <span className="text-caption text-ink-500">{items.length} item</span>
                </div>
                {items.length === 0 && <p className="p-5 text-body-s text-ink-500">Belum ada item. Tekan salah satu item di atas.</p>}
                {items.map((it) => {
                  const minus = it.discount || it.price < 0;
                  return (
                    <div key={it.key} className="space-y-3 p-4 sm:px-5">
                      <div className="flex items-start gap-2">
                        <input className="input flex-1 font-semibold" value={it.name} onChange={(e) => update(it.key, { name: e.target.value })} placeholder="Nama barang atau jasa" aria-label="Nama barang atau jasa" />
                        <button type="button" onClick={() => change((l) => l.filter((i) => i.key !== it.key))} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-ink-500 hover:bg-red-50 hover:text-red-500" aria-label={`Hapus ${it.name || 'item'}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="flex items-center rounded-sm border border-ink-200">
                          <button type="button" className="flex h-10 w-10 items-center justify-center" onClick={() => update(it.key, { qty: Math.max(1, it.qty - 1) })} aria-label="Kurangi jumlah">
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-body-s font-semibold">{it.qty}</span>
                          <button type="button" className="flex h-10 w-10 items-center justify-center" onClick={() => update(it.key, { qty: it.qty + 1 })} aria-label="Tambah jumlah">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="relative w-36 flex-1 sm:flex-none">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-body-s text-ink-500">{minus ? '−Rp' : 'Rp'}</span>
                          <input
                            className={cx('input text-right', minus ? 'pl-12 text-red-700' : 'pl-10')}
                            inputMode="numeric"
                            value={it.price ? Math.abs(it.price).toLocaleString('id-ID') : ''}
                            placeholder="0"
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => update(it.key, { price: (Number(e.target.value.replace(/\D/g, '')) || 0) * (minus ? -1 : 1), discount: minus })}
                            aria-label={minus ? 'Besar potongan' : 'Harga satuan'}
                          />
                        </div>
                        <p className="ml-auto text-body-s font-bold">{minus ? `−${rupiah(Math.abs(it.qty * it.price))}` : it.price ? rupiah(it.qty * it.price) : 'Gratis'}</p>
                      </div>
                      <label className="flex items-center gap-2 text-caption text-ink-500">
                        Kelompok
                        <select className="min-w-0 max-w-full truncate rounded-sm border border-ink-200 bg-ink-0 px-2 py-1.5 text-caption text-ink-700" value={it.group} onChange={(e) => update(it.key, { group: e.target.value })}>
                          {groups.map((g) => (
                            <option key={g}>{g}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  );
                })}
              </section>

              <section className="card p-5">
                <label className="label" htmlFor="tindakan">Ringkasan tindakan (tidak tampil di invoice)</label>
                <textarea
                  id="tindakan"
                  className="input min-h-20"
                  value={tindakan}
                  onChange={(e) => {
                    setTindakan(e.target.value);
                    setTindakanEdited(true);
                  }}
                />
              </section>
            </div>

            {/* Pratinjau + kirim */}
            <aside className="min-w-0 space-y-5 lg:col-span-5">
              {canSend && pdf && <SendPanel data={data} total={total} perangkat={ticket.perangkat || ticket.kategori || 'perangkat'} email={ticket.email.trim()} pdfUrl={pdf.url} emailReady={pdf.emailReady} />}
              {pdfBusy && (
                <div className="card flex items-center gap-3 p-5 text-body-s" role="status">
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin" /> Menyiapkan PDF di Google Drive. Biasanya beberapa detik.
                </div>
              )}
              {pdfErr && !pdfBusy && (
                <Notice tone="error">
                  Data invoice aman di spreadsheet, tapi PDF belum jadi. {pdfErr}{' '}
                  <button type="button" onClick={() => makePdf(true)} className="font-semibold underline">Coba lagi</button>
                </Notice>
              )}
              <div className={cx('lg:block', view === 'isi' && 'hidden')}>
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-title text-h4">Pratinjau</h2>
                  <span className="text-caption text-ink-500">Sama dengan PDF yang dikirim</span>
                </div>
                <InvoicePreview data={data} />
              </div>
            </aside>
          </div>

          {/* Total dan simpan */}
          <div className="fixed inset-x-0 bottom-16 z-20 border-t border-ink-200 bg-ink-0 px-4 py-3 lg:bottom-0 lg:left-60 lg:px-8">
            <div className="mx-auto max-w-6xl">
              {err && <p className="mb-2 text-caption font-semibold text-red-700" role="alert">{err}</p>}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-caption text-ink-500">Total</p>
                  <p className="font-title text-h3">{rupiah(total)}</p>
                </div>
                {canSend && !dirty ? (
                  <button type="button" onClick={toSend} className="btn-dark px-6">
                    <Send className="h-4 w-4" /> Kirim invoice
                  </button>
                ) : (
                  <button type="button" onClick={save} disabled={busy} className="btn-primary px-6 disabled:opacity-50">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck2 className="h-4 w-4" />}
                    {saving ? 'Menyimpan' : pdfBusy ? 'Membuat PDF' : 'Simpan & buat PDF'}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="h-28" aria-hidden />
        </>
      )}
    </AdminFrame>
  );
}
