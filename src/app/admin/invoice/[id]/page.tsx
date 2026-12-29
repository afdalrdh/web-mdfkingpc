'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { File02, Gift01, Loading01, Plus, Printer, Save01, Send01, Tag01, Trash01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { useFeedback } from '@/components/admin/feedback';
import { InvoicePreview, printInvoice } from '@/components/admin/InvoicePaper';
import { KepalaKelompok } from '@/components/admin/KepalaKelompok';
import { useMe } from '@/components/admin/Me';
import { PilihItem } from '@/components/admin/PilihItem';
import { SendPanel } from '@/components/admin/SendPanel';
import { api, forget } from '@/components/admin/api';
import { ServisCard } from '@/components/admin/ServisCard';
import { ServisDetail, type IsiTiket } from '@/components/admin/ServisDetail';
import { DATA_URL, useBisnis } from '@/components/admin/useBisnis';
import { type InvoiceItem, type Ticket } from '@/components/admin/types';
import { Badge, MenuAksi, StatusServis, Tabs } from '@/components/untitled/base';
import type { InvoicePreset, PriceGroup } from '@/content/types';
import { daftarHarga, hargaWeb, saranHarga, urutkanUntuk, type ItemHarga } from '@/lib/harga';
import { batal, punyaInvoice, tanpaBatal, transaksiTiket } from '@/lib/bisnis';
import { cx, rupiah, waLink } from '@/lib/format';
import { chatMessage, invoiceDate, invoiceMessage, invoiceTotal, parseRp, phoneIntl, type InvoiceData } from '@/lib/invoice';

const KOLOM_ITEM = 'grid-cols-[3rem_minmax(0,1fr)_5rem_3.5rem] gap-2 sm:grid-cols-[minmax(0,1fr)_3.25rem_7rem_5.75rem_3.5rem]';

const LAIN = 'Lainnya';
let seq = 0;
const newKey = () => `i${Date.now()}${seq++}`;
const isUrl = (s: string) => /^https?:/.test(s);

function Rangka2() {
  return (
    <div className="grid animate-pulse gap-5 lg:grid-cols-2" role="status" aria-label="Memuat tiket">
      <div className="h-[32rem] rounded-lg bg-ink-200/70" />
      <div className="hidden h-[32rem] rounded-lg bg-ink-200/70 lg:block" />
    </div>
  );
}

export default function InvoicePage({ params }: { params: { id: string } }) {
  const id = decodeURIComponent(params.id);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [semuaHarga, setSemuaHarga] = useState<ItemHarga[]>([]);
  const [tindakan, setTindakan] = useState('');
  const [tindakanEdited, setTindakanEdited] = useState(false);
  const [kosong, setKosong] = useState<string[]>([]); // kelompok yang dibuat sendiri, boleh belum berisi
  const [aktif, setAktif] = useState(''); // kelompok tujuan item baru
  const [barusan, setBarusan] = useState(''); // kelompok yang baru dibuat, namanya langsung disorot
  const [kirim, setKirim] = useState(false);
  const [salah, setSalah] = useState(false);
  const [kecil, setKecil] = useState(false); // layar sempit: pratinjau jadi tab sendiri
  const { pesan } = useFeedback();
  const me = useMe();
  const { d, loading: muatTiket, err: errTiket, kirim: kirimBisnis } = useBisnis();
  const [view, setViewState] = useState('servis');
  // Bagian yang dibuka ikut di alamat, jadi link dari daftar tiket bisa langsung ke invoice.
  const setView = (v: string) => {
    setViewState(v);
    window.history.replaceState(null, '', v === 'servis' ? window.location.pathname : `?t=${v === 'isi' ? 'invoice' : v}`);
  };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [pdf, setPdf] = useState<{ url: string; date: string; emailReady: boolean } | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfErr, setPdfErr] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const run = useRef(0);

  const lines = useMemo(() => items.map(({ group, name, qty, price }) => ({ group, name, qty: qty || 1, price })), [items]);
  const itemKey = JSON.stringify(lines);
  const dirty = !loading && Boolean(ticket) && JSON.stringify([itemKey, tindakan]) !== savedKey;
  const itemsDirty = !savedKey || JSON.parse(savedKey)[0] !== itemKey;
  const itemsBerubah = Boolean(savedKey) && itemsDirty;

  /** Buat PDF di Apps Script. Kalau isinya tidak berubah, PDF lama yang dipakai. Hasilnya link PDF, kosong kalau gagal. */
  const makePdf = async (baru = false): Promise<string | void> => {
    const n = ++run.current;
    setPdfErr('');
    setPdfBusy(true);
    try {
      const { data } = await api<{ data: { pdfUrl: string; date?: string; emailReady: boolean } }>('/api/admin/invoice/pdf', { method: 'POST', body: JSON.stringify({ id }) });
      if (n !== run.current) return;
      setPdf({ url: data.pdfUrl, date: data.date || invoiceDate(), emailReady: data.emailReady });
      if (baru) pesan({ teks: 'Invoice tersimpan dan PDF siap. Tekan Kirim invoice untuk mengirim.' });
      return data.pdfUrl;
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
          api<{ content: { prices: PriceGroup[]; presets: InvoicePreset[] } }>('/api/admin/content?cepat=1').catch(() => null),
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
        if (c) setSemuaHarga(daftarHarga(c.content.prices || [], c.content.presets || []));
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
    const v = new URLSearchParams(window.location.search).get('t');
    if (v === 'invoice') setViewState('isi');
    if (v === 'bayar') setViewState('bayar');
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  useEffect(() => {
    const m = window.matchMedia('(max-width: 1023px)');
    const f = () => {
      setKecil(m.matches);
      if (!m.matches) setViewState((v) => (v === 'lihat' ? 'isi' : v));
    };
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  const simpanBaru = useRef(() => {});
  useEffect(() => {
    simpanBaru.current = () => {
      if (!dirty) return;
      if (itemsBerubah) return void save();
      // Hanya catatan pengerjaan yang berubah: tidak perlu membuat PDF baru.
      simpanTiket({ tindakan }).then(
        () => pesan({ teks: 'Catatan tersimpan.' }),
        (e: Error) => pesan({ teks: e.message, salah: true }),
      );
    };
  });
  // Ctrl/Cmd + S menyimpan, sama seperti di halaman konten.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
      e.preventDefault();
      // Nama perangkat yang sedang diketik dipakai dulu sebelum disimpan.
      (document.activeElement as HTMLElement | null)?.blur();
      setTimeout(() => simpanBaru.current(), 0);
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  const total = invoiceTotal(lines);
  const promo = /^ya/i.test(ticket?.promo || '');
  const groups = useMemo(() => {
    const semua = Array.from(new Set([...items.map((i) => i.group), ...kosong]));
    const alat = semua.filter((g) => g !== LAIN);
    // Selalu ada satu kelompok perangkat; "Lainnya" di bawah.
    return [...(alat.length ? alat : [ticket?.perangkat?.trim() || 'Perangkat']), ...(semua.includes(LAIN) ? [LAIN] : [])];
  }, [items, kosong, ticket?.perangkat]);
  const tujuan = groups.includes(aktif) ? aktif : groups[0];
  // Perangkat kedua bisa beda jenis. Kalau namanya menyebut jenisnya, daftar harganya menyesuaikan.
  const jenis = /mouse|keyboard|joystick|controller|stik|laptop|rakit|\bpc\b/i.test(tujuan) ? tujuan : ticket?.kategori || '';
  const { list: harga, dekat } = useMemo(() => urutkanUntuk(semuaHarga, jenis), [semuaHarga, jenis]);
  const suggested = useMemo(() => (ticket ? saranHarga(harga, dekat, ticket) : []), [ticket, harga, dekat]);

  const setRingkasan = (list: InvoiceItem[]) => {
    if (tindakanEdited) return;
    const teks = (l: InvoiceItem[]) =>
      l
        .filter((i) => i.price >= 0 && i.name)
        .map((i) => (i.qty > 1 ? `${i.name} x${i.qty}` : i.name))
        .join(', ');
    const alat = Array.from(new Set(list.map((i) => i.group)));
    // Dua perangkat atau lebih: tulis perangkatnya juga.
    setTindakan(
      alat.filter((g) => g !== LAIN).length > 1
        ? alat
            .map((g) => [g, teks(list.filter((i) => i.group === g))])
            .filter(([, t]) => t)
            .map(([g, t]) => `${g}: ${t}`)
            .join('; ')
        : teks(list),
    );
  };
  const change = (fn: (list: InvoiceItem[]) => InvoiceItem[]) => {
    const isi = fn(items);
    // Item satu kelompok selalu berurutan dan "Lainnya" paling bawah, sama dengan urutan di PDF.
    const urut = Array.from(new Set([...groups, ...isi.map((i) => i.group)]))
      .filter((g) => g !== LAIN)
      .concat(LAIN);
    const next = isi
      .map((i, n) => ({ i, n }))
      .sort((a, b) => urut.indexOf(a.i.group) - urut.indexOf(b.i.group) || a.n - b.n)
      .map((x) => x.i);
    setErr('');
    setSalah(false);
    setItems(next);
    setRingkasan(next);
  };
  const update = (key: string, patch: Partial<InvoiceItem>) => change((l) => l.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const add = (p?: { name: string; price: number }) =>
    change((l) => {
      const ke = p && /antar|jemput|ongkir/i.test(p.name) ? LAIN : tujuan;
      const same = p && l.find((i) => i.name === p.name && i.group === ke);
      if (same) return l.map((i) => (i === same ? { ...i, qty: i.qty + 1 } : i));
      return [...l, { key: newKey(), group: ke, name: p?.name || '', qty: 1, price: p?.price || 0 }];
    });
  const addDiscount = () => change((l) => [...l, { key: newKey(), group: tujuan, name: 'Potongan harga', qty: 1, price: 0, discount: true }]);
  const hapus = (key: string) => {
    const before = items;
    const it = items.find((i) => i.key === key);
    change((l) => l.filter((i) => i.key !== key));
    if (it?.name)
      pesan({
        teks: `${it.name} dihapus.`,
        urungkan: () => {
          setItems(before);
          setRingkasan(before);
        },
      });
  };
  const tambahAlat = () => {
    let n = groups.filter((g) => g !== LAIN).length + 1;
    while (groups.includes(`Perangkat ${n}`)) n++;
    const nama = `Perangkat ${n}`;
    // Kelompok pertama ikut dicatat supaya tidak hilang selagi belum berisi.
    setKosong((k) => Array.from(new Set([...groups.filter((g) => g !== LAIN), ...k, nama])));
    setAktif(nama);
    setBarusan(nama);
  };
  const gantiNama = (lama: string, baru: string) => {
    setKosong((k) => Array.from(new Set((k.includes(lama) ? k : [...k, lama]).map((g) => (g === lama ? baru : g)))));
    if (tujuan === lama) setAktif(baru);
    setBarusan('');
    const next = items.map((i) => (i.group === lama ? { ...i, group: baru } : i));
    setItems(next);
    setRingkasan(next);
  };
  const hapusAlat = (nama: string) => {
    const before = items;
    const dulu = kosong;
    const n = items.filter((i) => i.group === nama).length;
    setKosong((k) => k.filter((g) => g !== nama));
    if (n) {
      change((l) => l.filter((i) => i.group !== nama));
      pesan({
        teks: `${nama} dan ${n} itemnya dihapus.`,
        urungkan: () => {
          setItems(before);
          setKosong(dulu);
          setRingkasan(before);
        },
      });
    }
  };
  const applyPromo = () =>
    change((l) => {
      if (!l.some((i) => /bongkar/i.test(i.name))) return [...l, { key: newKey(), group: tujuan, name: 'Bongkar pasang (promo testimoni)', qty: 1, price: 0 }];
      return l.map((i) => (/bongkar/i.test(i.name) && i.price >= 0 ? { ...i, price: 0, name: /promo/i.test(i.name) ? i.name : `${i.name} (promo testimoni)` } : i));
    });

  const save = async (): Promise<string | void> => {
    if (saving || pdfBusy) return;
    setErr('');
    if (view !== 'lihat') setView('isi');
    if (!lines.some((i) => i.name.trim())) return setErr('Tambahkan minimal satu item.');
    const tanpaNama = items.find((i) => !i.name.trim());
    if (tanpaNama) {
      setSalah(true);
      setView('isi');
      setTimeout(() => document.getElementById(tanpaNama.key)?.focus(), 50);
      return setErr('Ada item yang belum diberi nama. Isi namanya atau hapus barisnya.');
    }
    if (total < 0) return setErr('Potongan lebih besar dari total. Periksa lagi harganya.');
    setSaving(true);
    try {
      await api('/api/admin/invoice', { method: 'POST', body: JSON.stringify({ id, items: lines, tindakan }) });
      forget(DATA_URL);
      setSavedKey(JSON.stringify([itemKey, tindakan]));
      setTicket((t) => (t ? { ...t, tindakan, total: `Rp ${total.toLocaleString('en-US')}` } : t));
      setSaving(false);
      return await makePdf(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const data: InvoiceData | null = ticket && { id, nama: ticket.nama, whatsapp: ticket.whatsapp, metode: ticket.metode, date: (!itemsDirty && pdf?.date) || invoiceDate(), items: lines };
  const canSend = Boolean(pdf) && !itemsDirty && !pdfBusy && !pdfErr;
  const busy = saving || pdfBusy;
  const saran = suggested.filter((p) => !items.some((i) => i.name === p.name && (i.group === tujuan || i.group === LAIN)));
  const potongan = lines.reduce((n, l) => n + (l.price < 0 ? l.price * l.qty : 0), 0);
  const alat = groups.filter((g) => g !== LAIN);

  // Data servis dari salinan daftar tiket, jadi langsung tampil tanpa menunggu data invoice.
  const info = d?.tiket.find((x) => x.id === id);
  const status = info?.status ?? ticket?.status;
  const adaInvoice = ticket ? Boolean(pdf) || isUrl(ticket.linkInvoice) || (Boolean(savedKey) && JSON.parse(savedKey)[0] !== '[]') : Boolean(info && punyaInvoice(info));
  const lunas = Boolean(d && transaksiTiket(d.transaksi, id)?.status === 'Lunas');
  const simpanTiket = async (isi: IsiTiket) => {
    const rapi = isi.tindakan === undefined ? isi : { ...isi, tindakan: isi.tindakan.trim() };
    await kirimBisnis('ubahTiket', { id, isi: rapi });
    if (rapi.tindakan === undefined) return;
    setTindakan(rapi.tindakan);
    setTindakanEdited(Boolean(rapi.tindakan));
    setSavedKey((k) => (k ? JSON.stringify([JSON.parse(k)[0], rapi.tindakan]) : k));
  };

  // Chat ke pelanggan: pesan tagihan kalau PDF sudah siap, selain itu pembuka chat saja.
  const orang = ticket || info;
  const nomorWa = phoneIntl(orang?.whatsapp || '');
  const perangkat = alat.length > 1 ? alat.join(' dan ') : orang?.perangkat || orang?.kategori || 'perangkat';
  const waTagihan = (pdfUrl: string) => waLink(nomorWa, invoiceMessage({ id, nama: orang?.nama || '', perangkat, total, pdfUrl }));
  const waSalam = waLink(nomorWa, chatMessage({ id, nama: orang?.nama || '', perangkat }));
  const waChat = canSend && pdf ? waTagihan(pdf.url) : waSalam;
  /** Sekali tekan: simpan kalau ada perubahan, buat PDF, lalu buka WhatsApp dengan pesan tagihannya. */
  const simpanLaluWa = async () => {
    // Tab dibuka saat tombol ditekan supaya tidak diblokir browser.
    const w = window.open('', '_blank');
    w?.document.write('<title>Menyiapkan WhatsApp</title><p style="font-family:Arial;padding:24px">Menyimpan invoice dan membuat PDF. WhatsApp terbuka sebentar lagi.</p>');
    const url = await (itemsDirty ? save() : makePdf());
    if (!url) return w?.close();
    if (!w || w.closed) return pesan({ teks: 'PDF siap. Tekan Kirim WA sekali lagi untuk membuka WhatsApp.' });
    w.opener = null;
    w.location.href = waTagihan(url);
  };

  const simpan =
    dirty || !canSend ? (
      <button type="button" onClick={save} disabled={busy} className="btn-primary" title="Ctrl + S">
        {busy ? <Loading01 className="h-4 w-4 animate-spin" /> : <Save01 className="h-4 w-4" />}
        {saving ? (
          'Menyimpan'
        ) : pdfBusy ? (
          'Membuat PDF'
        ) : (
          <span>
            Simpan<span className="hidden sm:inline"> & buat PDF</span>
          </span>
        )}
      </button>
    ) : (
      <button type="button" onClick={() => setKirim(true)} className="btn-primary">
        <Send01 className="h-4 w-4" />{' '}
        <span>
          Kirim<span className="hidden sm:inline"> invoice</span>
        </span>
      </button>
    );

  return (
    <AdminFrame
      title={id}
      crumbs={[{ label: 'Tiket', href: '/admin/tiket' }]}
      badge={
        status !== undefined && (
          <span className="flex items-center gap-2">
            <StatusServis status={status} />
            {dirty && (
              <Badge color="amber" dot>
                Belum disimpan
              </Badge>
            )}
          </span>
        )
      }
      dirty={dirty ? ['invoice'] : []}
      actions={ticket && (view === 'isi' || view === 'lihat' || itemsBerubah) && simpan}
    >
      <div className="mb-4">
        <Tabs
          label="Bagian tiket"
          value={view}
          onChange={setView}
          items={[
            { id: 'servis', label: 'Detail servis' },
            { id: 'isi', label: 'Invoice' },
            { id: 'bayar', label: 'Pembayaran' },
            { id: 'lihat', label: 'Pratinjau' },
          ].filter((t) => t.id !== 'lihat' || kecil)}
        />
      </div>

      {view === 'servis' &&
        (info ? (
          <ServisDetail
            t={info}
            d={d}
            bisaUbah={d?.siap !== false}
            tindakan={loading || !ticket ? info.tindakan : tindakan}
            tersimpan={savedKey ? JSON.parse(savedKey)[1] : info.tindakan}
            onTindakan={
              loading || !ticket
                ? null
                : (v) => {
                    setTindakan(v);
                    setTindakanEdited(Boolean(v));
                  }
            }
            simpan={simpanTiket}
            waLink={nomorWa && waSalam}
            invoice={{ ada: adaInvoice, total: ticket ? total : info.nilai ?? parseRp(info.total), lunas }}
            onInvoice={() => setView('isi')}
          />
        ) : muatTiket ? (
          <Rangka2 />
        ) : (
          <Notice tone="error">{errTiket || 'Tiket tidak ditemukan.'}</Notice>
        ))}

      {view === 'bayar' &&
        (d?.siap === false ? (
          <Notice tone="info">Biaya dan pembayaran bisa dicatat di sini setelah Bisnis.gs dipasang. Langkahnya ada di PANDUAN-ADMIN.md.</Notice>
        ) : info && d && !loading ? (
          <div className="max-w-3xl">
            <ServisCard t={info} d={d} kirim={kirimBisnis} items={lines} total={total} itemsDirty={itemsBerubah} />
          </div>
        ) : muatTiket || loading ? (
          <Rangka2 />
        ) : (
          <Notice tone="error">{errTiket || err || 'Tiket tidak ditemukan.'}</Notice>
        ))}

      {view !== 'isi' && view !== 'lihat' ? null : loading ? (
        <Rangka2 />
      ) : !ticket || !data ? (
        <Notice tone="error">{err || 'Tiket tidak ditemukan.'}</Notice>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            {status && batal({ status }) && <Notice tone="warn">Pesanan ini sudah dibatalkan. Buat invoice hanya kalau ada biaya yang tetap ditagih.</Notice>}
            {err && <Notice tone="error">{err}</Notice>}
            {pdfErr && !pdfBusy && (
              <Notice tone="error">
                Data invoice aman di spreadsheet, tapi PDF belum jadi. {pdfErr}{' '}
                <button type="button" onClick={() => makePdf()} className="font-semibold underline">
                  Coba lagi
                </button>
              </Notice>
            )}

            <div className={cx('card divide-y divide-ink-200', view !== 'isi' && 'hidden')}>
              {/* Data dari form pemesanan */}
              <section className="p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="min-w-0 truncate font-title text-h4">{ticket.perangkat || '-'}</h2>
                  <span className="shrink-0 text-caption text-ink-500">{ticket.kategori}</span>
                </div>
                <dl className="mt-2.5 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-body-s">
                  <dt className="text-ink-500">Pelanggan</dt>
                  <dd className="min-w-0">
                    {ticket.nama} ·{' '}
                    {nomorWa ? (
                      <a className="text-blue-700 hover:underline" href={waChat} target="_blank" rel="noopener noreferrer" title={canSend ? 'Chat WhatsApp dengan pesan tagihan' : 'Chat WhatsApp dengan pesan pembuka'}>
                        {ticket.whatsapp}
                      </a>
                    ) : (
                      <span className="text-ink-500">{ticket.whatsapp || 'Nomor WA kosong'}</span>
                    )}
                    <span className="block truncate text-caption text-ink-500">{ticket.email || 'Email kosong'}</span>
                  </dd>
                  <dt className="text-ink-500">Permintaan</dt>
                  <dd className="min-w-0 break-words">
                    {ticket.kendala || '-'}
                    {ticket.catatan && <span className="block text-caption text-ink-500">{ticket.catatan}</span>}
                  </dd>
                  <dt className="text-ink-500">Penyerahan</dt>
                  <dd className="min-w-0 break-words">{ticket.metode || '-'}</dd>
                  {tindakanEdited && tanpaBatal(tindakan) && (
                    <>
                      <dt className="text-ink-500">Dikerjakan</dt>
                      <dd className="min-w-0 whitespace-pre-line break-words">{tanpaBatal(tindakan)}</dd>
                    </>
                  )}
                </dl>
                {promo && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-sm bg-emerald-50 px-3 py-2 text-caption text-emerald-800">
                    <p>Pelanggan ikut promo gratis bongkar pasang.</p>
                    <button type="button" onClick={applyPromo} className="inline-flex items-center gap-1.5 font-semibold underline">
                      <Gift01 className="h-3.5 w-3.5" /> Gratiskan bongkar pasang
                    </button>
                  </div>
                )}
              </section>

              {/* Item */}
              <section className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-title text-h4">Item</h2>
                  <button type="button" onClick={tambahAlat} className="inline-flex items-center gap-1 text-caption font-semibold text-blue-700 hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Tambah perangkat
                  </button>
                </div>
                <div role="table" aria-label="Item invoice" className="mt-2">
                  <div role="row" className={cx(KOLOM_ITEM, 'hidden border-b border-ink-200 pb-1.5 text-caption font-medium text-ink-500 sm:grid')}>
                    <span role="columnheader">Nama</span>
                    <span role="columnheader">Qty</span>
                    <span role="columnheader">Harga</span>
                    <span role="columnheader" className="text-right">
                      Jumlah
                    </span>
                    <span role="columnheader" className="sr-only">
                      Hapus
                    </span>
                  </div>
                  {groups.map((g) => (
                    <div key={g} role="rowgroup" className="mt-2">
                      <KepalaKelompok nama={g} baru={barusan === g} onNama={(v) => gantiNama(g, v)} onHapus={groups.length > 1 && (alat.length > 1 || g === LAIN) ? () => hapusAlat(g) : undefined} />
                      {!items.some((i) => i.group === g) && (
                        <p className="px-3 py-2 text-body-s text-ink-500">
                          Belum ada item.{' '}
                          {tujuan === g ? (
                            'Tekan saran atau cari jasanya di bawah, harganya langsung terisi.'
                          ) : (
                            <button type="button" className="font-semibold text-blue-700" onClick={() => setAktif(g)}>
                              Tambah item ke sini
                            </button>
                          )}
                        </p>
                      )}
                      {items
                        .filter((i) => i.group === g)
                        .map((it) => {
                          const minus = it.discount || it.price < 0;
                          const web = minus ? undefined : hargaWeb(harga, it.name);
                          return (
                            <div role="row" key={it.key} className={cx(KOLOM_ITEM, 'grid items-center border-b border-ink-200 py-2 last:border-0 sm:border-0 sm:py-1')}>
                              <span role="cell" className="col-span-full min-w-0 sm:col-span-1">
                                <input
                                  id={it.key}
                                  className={cx('input', salah && !it.name.trim() && '!border-red-500')}
                                  aria-invalid={salah && !it.name.trim()}
                                  value={it.name}
                                  onChange={(e) => update(it.key, { name: e.target.value })}
                                  placeholder="Nama barang atau jasa"
                                  aria-label="Nama barang atau jasa"
                                />
                              </span>
                              <input
                                type="number"
                                min={1}
                                inputMode="numeric"
                                className="input !px-2 text-center"
                                value={it.qty || ''}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => update(it.key, { qty: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                                onBlur={() => !it.qty && update(it.key, { qty: 1 })}
                                aria-label={`Jumlah ${it.name}`}
                              />
                              <span className="relative">
                                <span className={cx('pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-body-s', minus ? 'text-red-600' : 'hidden text-ink-400 sm:block')}>{minus ? '−Rp' : 'Rp'}</span>
                                <input
                                  className={cx('input tabular !pr-2.5 text-right', minus ? '!pl-10 text-red-700' : '!pl-2 sm:!pl-8')}
                                  inputMode="numeric"
                                  value={it.price ? Math.abs(it.price).toLocaleString('id-ID') : ''}
                                  placeholder="0"
                                  onFocus={(e) => e.target.select()}
                                  onChange={(e) => update(it.key, { price: (Number(e.target.value.replace(/\D/g, '')) || 0) * (minus ? -1 : 1), discount: minus })}
                                  aria-label={minus ? 'Besar potongan' : `Harga ${it.name}`}
                                />
                              </span>
                              <span role="cell" className={cx('tabular truncate text-right text-body-s font-medium', minus && 'text-red-700')}>
                                {minus ? `−${rupiah(Math.abs(it.qty * it.price))}` : it.price ? rupiah(it.qty * it.price) : 'Gratis'}
                              </span>
                              <span role="cell" className="flex">
                                <MenuAksi
                                  label={`Pindahkan ${it.name || 'item'}`}
                                  className="flex h-9 w-7 items-center justify-center rounded-sm text-ink-400 hover:text-ink-950"
                                  items={Array.from(new Set([...groups, LAIN]))
                                    .filter((x) => x !== it.group)
                                    .map((x) => ({ label: `Pindah ke ${x}`, onAction: () => update(it.key, { group: x }) }))}
                                />
                                <button
                                  type="button"
                                  onClick={() => hapus(it.key)}
                                  className="flex h-9 w-7 items-center justify-center rounded-sm text-ink-400 hover:text-red-600"
                                  aria-label={`Hapus ${it.name || 'item'}`}
                                >
                                  <Trash01 className="h-4 w-4" />
                                </button>
                              </span>
                              {web && (web.price !== web.max || !web.price) && (
                                <span className="col-span-full -mt-0.5 flex flex-wrap items-center gap-1.5 pl-3 text-caption text-ink-500">
                                  {web.price ? (
                                    <>
                                      Harga di website {web.label}. Pakai
                                      {[web.price, web.max].map((h) => (
                                        <button
                                          key={h}
                                          type="button"
                                          aria-pressed={it.price === h}
                                          onClick={() => update(it.key, { price: h })}
                                          className={cx(
                                            'tabular rounded-full px-2 py-0.5 font-medium ring-1 ring-inset',
                                            it.price === h ? 'bg-ink-950 text-ink-0 ring-ink-950' : 'text-ink-700 ring-ink-200 hover:ring-ink-400',
                                          )}
                                        >
                                          {h.toLocaleString('id-ID')}
                                        </button>
                                      ))}
                                    </>
                                  ) : (
                                    <span className={it.price ? '' : 'text-amber-800'}>Di website tertulis &ldquo;{web.label}&rdquo;, jadi harganya diisi manual.</span>
                                  )}
                                </span>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  ))}
                </div>
                {saran.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-caption text-ink-500">Saran untuk tiket ini:</span>
                    {saran.map((p) => (
                      <button
                        key={p.id + p.name}
                        type="button"
                        onClick={() => add(p)}
                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-caption font-medium text-blue-700 ring-1 ring-inset ring-blue-100 hover:ring-blue-500"
                      >
                        <Plus className="h-3 w-3" /> {p.name} <span className="tabular opacity-75">{p.label || rupiah(p.price)}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {groups.length > 1 && (
                    <label className="flex w-full items-center gap-2 text-caption text-ink-500">
                      Tambah ke
                      <select className="input !w-auto max-w-[16rem]" value={tujuan} onChange={(e) => setAktif(e.target.value)}>
                        {groups.map((g) => (
                          <option key={g}>{g}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <PilihItem list={harga} onPilih={(p) => add(p)} onBaru={(nama) => add({ name: nama, price: 0 })} />
                  <button type="button" onClick={addDiscount} className="btn-outline">
                    <Tag01 className="h-4 w-4 text-ink-400" /> Potongan harga
                  </button>
                </div>
                <p className="mt-2 text-caption text-ink-500">
                  Harga diambil dari daftar harga website.{' '}
                  {me.bisa('konten') && (
                    <a href="/admin/konten?b=harga" target="_blank" className="font-semibold text-blue-700 hover:underline">
                      Ubah daftar harga
                    </a>
                  )}
                </p>
              </section>

              <section className="space-y-1 p-4 text-body-s">
                {potongan < 0 && (
                  <>
                    <p className="tabular flex justify-between text-ink-500">
                      <span>Subtotal</span>
                      <span>{rupiah(total - potongan)}</span>
                    </p>
                    <p className="tabular flex justify-between text-red-700">
                      <span>Potongan</span>
                      <span>{rupiah(potongan)}</span>
                    </p>
                  </>
                )}
                <p className="tabular flex items-baseline justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-h3">{rupiah(total)}</span>
                </p>
              </section>
            </div>
          </div>

          {/* Pratinjau */}
          <aside className={cx('min-w-0 lg:sticky lg:top-20 lg:block', view !== 'lihat' && 'hidden')}>
            <div className="mb-2 flex min-h-9 flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-h4">Pratinjau</h2>
                <p className="text-caption text-ink-500" role="status">
                  {pdfBusy ? 'Menyiapkan PDF di Google Drive…' : canSend ? 'PDF sudah siap' : 'Sama dengan PDF yang dikirim'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {nomorWa &&
                  (canSend ? (
                    <a href={waChat} target="_blank" rel="noopener noreferrer" className="btn-wa">
                      Kirim WA
                    </a>
                  ) : (
                    <button type="button" onClick={simpanLaluWa} disabled={busy || !lines.length} className="btn-wa" title="Simpan, buat PDF, lalu buka WhatsApp">
                      Kirim WA
                    </button>
                  ))}
                <button type="button" onClick={() => printInvoice(data) || pesan({ teks: 'Jendela cetak diblokir browser. Izinkan pop-up untuk situs ini.', salah: true })} className="btn-outline">
                  <Printer className="h-4 w-4 text-ink-400" /> Print
                </button>
                {canSend && pdf && (
                  <a href={pdf.url} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    <File02 className="h-4 w-4 text-ink-400" /> Buka PDF
                  </a>
                )}
              </div>
            </div>
            <div className="lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto lg:rounded-md">
              <InvoicePreview data={data} />
            </div>
          </aside>
          {pdf && (
            <SendPanel
              open={kirim}
              onClose={() => setKirim(false)}
              data={data}
              total={total}
              perangkat={perangkat}
              email={ticket.email.trim()}
              pdfUrl={pdf.url}
              emailReady={pdf.emailReady}
            />
          )}
        </div>
      )}
    </AdminFrame>
  );
}
