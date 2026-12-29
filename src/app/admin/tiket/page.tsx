'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Copy01, Eye, LinkExternal01, MessageChatCircle, Receipt, Send01, SlashCircle01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { BatalForm } from '@/components/admin/BatalForm';
import { useFeedback } from '@/components/admin/feedback';
import { useMe } from '@/components/admin/Me';
import { Cari, MuatUlang, Unduh, daftarTeknisi } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { Badge, MenuAksi, StatusServis, Tabs } from '@/components/untitled/base';
import { Sel, Tabel, type Kolom } from '@/components/untitled/table';
import { bacaBatal, batal, nomor, punyaInvoice, sla, tanggalPendek, type Tiket } from '@/lib/bisnis';
import { rupiah, waLink } from '@/lib/format';
import { chatMessage, invoiceMessage, parseRp, phoneIntl } from '@/lib/invoice';

const FILTERS = [
  { id: 'aktif', label: 'Aktif' },
  { id: 'saya', label: 'Tugas saya' },
  { id: 'invoice', label: 'Belum ada invoice' },
  { id: 'bayar', label: 'Belum dibayar' },
  { id: 'semua', label: 'Semua' },
  { id: 'batal', label: 'Dibatalkan' },
];
const nilai = (t: Tiket) => t.nilai ?? parseRp(t.total);

export default function DaftarTiket() {
  const { d, loading, err, load, kirim } = useBisnis();
  const { nama, peran } = useMe();
  const { pesan } = useFeedback();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('aktif');
  const [tek, setTek] = useState('');
  const [mauBatal, setMauBatal] = useState<Tiket | null>(null);
  const tickets = useMemo(() => d?.tiket || [], [d]);
  const teknisi = peran.includes('teknisi');
  const siap = d?.siap !== false;
  const lunas = useMemo(() => new Set((d?.transaksi || []).filter((x) => x.status === 'Lunas').flatMap((x) => x.tiket.split(/,\s*/))), [d]);
  const cocok = useMemo<Record<string, (t: Tiket) => boolean>>(
    () => ({
      aktif: (t) => nomor(t.status) < 5,
      saya: (t) => t.teknisi === nama && nomor(t.status) < 5,
      invoice: (t) => !punyaInvoice(t) && !batal(t),
      bayar: (t) => punyaInvoice(t) && nomor(t.status) >= 4 && !batal(t) && !lunas.has(t.id),
      semua: () => true,
      batal,
    }),
    [nama, lunas],
  );
  const filters = FILTERS.filter((f) => (f.id === 'saya' ? teknisi : f.id === 'bayar' ? siap : true));

  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get('f');
    if (f && FILTERS.some((x) => x.id === f)) setFilter(f);
  }, []);
  const pindah = (f: string) => {
    setFilter(f);
    window.history.replaceState(null, '', f === 'aktif' ? '/admin/tiket' : `/admin/tiket?f=${f}`);
  };

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tickets.filter((t) => cocok[filter](t) && (!tek || t.teknisi === tek) && (!s || [t.id, t.nama, t.perangkat, t.whatsapp, t.kategori, t.teknisi, t.kendala].some((v) => String(v || '').toLowerCase().includes(s))));
  }, [tickets, q, filter, cocok, tek]);

  const url = (t: Tiket) => `/admin/invoice/${encodeURIComponent(t.id)}`;
  const invoice = (t: Tiket) => (batal(t) && !punyaInvoice(t) ? <span className="text-ink-300">-</span> : punyaInvoice(t) ? <span className="font-medium text-ink-950">{nilai(t) ? rupiah(nilai(t)!) : 'Sudah ada'}</span> : <span className="text-amber-800">Belum dibuat</span>);
  const waktu = (t: Tiket) => {
    const s = sla(t);
    return s ? <Badge color={s.telat ? 'red' : 'gray'}>{s.teks}</Badge> : null;
  };
  const aksi = (t: Tiket) => (
    <MenuAksi
      label={`Aksi tiket ${t.id}`}
      items={[
        { label: 'Lihat detail servis', icon: Eye, onAction: () => router.push(url(t)) },
        { label: punyaInvoice(t) ? 'Buka invoice' : 'Buat invoice', icon: Receipt, onAction: () => router.push(`${url(t)}?t=invoice`) },
        phoneIntl(t.whatsapp) &&
          /^https?:/.test(t.linkInvoice) &&
          !batal(t) &&
          !lunas.has(t.id) && {
            label: 'Kirim invoice ke WA',
            icon: Send01,
            href: waLink(t.whatsapp, invoiceMessage({ id: t.id, nama: t.nama, perangkat: t.perangkat || t.kategori, total: nilai(t) || 0, pdfUrl: t.linkInvoice })),
          },
        phoneIntl(t.whatsapp) && { label: 'Chat WhatsApp', icon: MessageChatCircle, href: waLink(t.whatsapp, chatMessage({ id: t.id, nama: t.nama, perangkat: t.perangkat || t.kategori })) },
        { label: 'Salin ID tiket', icon: Copy01, onAction: () => navigator.clipboard.writeText(t.id).then(() => pesan({ teks: `${t.id} disalin.` })) },
        { label: 'Buka di tab baru', icon: LinkExternal01, href: url(t) },
        siap && !batal(t) && !lunas.has(t.id) && { label: 'Batalkan pesanan', icon: SlashCircle01, danger: true, garis: true, onAction: () => setMauBatal(t) },
      ]}
    />
  );
  const kolom: Kolom<Tiket>[] = [
    { id: 'id', label: 'Tiket', sort: (t) => t.id, cell: (t) => <Link href={url(t)} className="whitespace-nowrap font-medium text-ink-950 hover:underline">{t.id}</Link> },
    { id: 'perangkat', label: 'Perangkat', sort: (t) => t.perangkat, cell: (t) => <span className="block max-w-[16rem] 2xl:max-w-sm" title={t.kendala}><Sel a={t.perangkat || '-'} b={t.kendala || t.kategori} /></span> },
    { id: 'nama', label: 'Pelanggan', sort: (t) => t.nama, cell: (t) => <span className="block max-w-[10rem]"><Sel a={t.nama} b={t.whatsapp} /></span> },
    { id: 'status', label: 'Status', sort: (t) => nomor(t.status), cell: (t) => <StatusServis status={t.status} /> },
    filter === 'batal'
      ? { id: 'alasan', label: 'Alasan batal', cell: (t) => <span className="block max-w-[16rem] truncate">{bacaBatal(t.tindakan)?.alasan || <span className="text-ink-300">Tidak dicatat</span>}</span> }
      : { id: 'waktu', label: 'Batas waktu', mulai: 'xl', sort: (t) => t.deadline || '9', cell: (t) => waktu(t) || <span className="text-ink-300">-</span> },
    { id: 'teknisi', label: 'Teknisi', mulai: 'lg', sort: (t) => t.teknisi, cell: (t) => t.teknisi || <span className="text-amber-800">Belum ada</span> },
    { id: 'masuk', label: 'Masuk', mulai: '2xl', sort: (t) => t.masuk, cell: (t) => <span className="whitespace-nowrap">{tanggalPendek(t.masuk)}</span> },
    { id: 'invoice', label: 'Invoice', kanan: true, sort: (t) => (punyaInvoice(t) ? nilai(t) || 0 : -1), cell: invoice },
    ...(siap ? [{ id: 'bayar', label: 'Pembayaran', mulai: 'lg' as const, sort: (t: Tiket) => (lunas.has(t.id) ? 1 : 0), cell: (t: Tiket) => (lunas.has(t.id) ? <Badge color="green" dot>Lunas</Badge> : punyaInvoice(t) && !batal(t) ? <Badge color="amber" dot>Belum</Badge> : <span className="text-ink-300">-</span>) }] : []),
    { id: 'aksi', label: '', lebar: 'w-12', kanan: true, cell: aksi },
  ];

  return (
    <AdminFrame title="Tiket & invoice" actions={<MuatUlang loading={loading} onClick={() => load(true)} />}>
      <div className="space-y-4">
        <Tabs label="Saring tiket" value={filter} onChange={pindah} items={filters.map((f) => ({ ...f, n: d ? tickets.filter(cocok[f.id]).length : undefined }))} />
        {err && <Notice tone="error">{err}</Notice>}
        <Tabel
          key={filter}
          label="Daftar tiket"
          rows={list}
          kolom={kolom}
          kunci={(t) => t.id}
          memuat={loading}
          redup={(t) => filter !== 'batal' && batal(t)}
          onBuka={(t) => router.push(url(t))}
          kosong={
            q || tek ? (
              <>
                Tidak ada tiket yang cocok.{' '}
                <button type="button" className="font-semibold text-blue-700" onClick={() => { setQ(''); setTek(''); }}>Hapus pencarian</button>
              </>
            ) : filter === 'semua' ? 'Belum ada tiket. Pesanan dari form akan muncul di sini.' : filter === 'batal' ? 'Tidak ada pesanan yang dibatalkan.' : 'Tidak ada tiket di bagian ini.'
          }
          atas={
            <>
              <Cari value={q} onChange={setQ} placeholder="Cari tiket, nama, perangkat, atau nomor WA" />
              <select className="input !w-auto" value={tek} onChange={(e) => setTek(e.target.value)} aria-label="Saring teknisi">
                <option value="">Semua teknisi</option>
                {daftarTeknisi(d).map((o) => <option key={o}>{o}</option>)}
              </select>
              <span className="hidden sm:block">
                <Unduh nama="tiket-mdfkingpc" baris={() => [['Tiket', 'Masuk', 'Pelanggan', 'WhatsApp', 'Perangkat', 'Kendala', 'Status', 'Teknisi', 'Invoice', 'Pembayaran'], ...list.map((t) => [t.id, t.masuk, t.nama, t.whatsapp, t.perangkat, t.kendala, t.status, t.teknisi, nilai(t) || 0, lunas.has(t.id) ? 'Lunas' : 'Belum'])]} />
              </span>
            </>
          }
          hp={(t) => (
            <Link href={url(t)} className="block px-4 py-3">
              <span className="flex items-center justify-between gap-3"><span className="truncate text-body-s font-semibold">{t.perangkat || '-'}</span><StatusServis status={t.status} /></span>
              <span className="mt-0.5 block truncate text-caption text-ink-500">{t.id} · {t.nama}{t.teknisi && ` · ${t.teknisi}`}</span>
              <span className="mt-1.5 flex items-center gap-2 text-caption">{batal(t) ? <span className="text-ink-500">{bacaBatal(t.tindakan)?.alasan || 'Alasan tidak dicatat'}</span> : invoice(t)}{lunas.has(t.id) && <Badge color="green" dot>Lunas</Badge>}{waktu(t)}</span>
            </Link>
          )}
        />
      </div>
      {mauBatal && <BatalForm t={mauBatal} tindakan={mauBatal.tindakan} onClose={() => setMauBatal(null)} onBatal={(isi) => kirim('ubahTiket', { id: mauBatal.id, isi }).then(() => pesan({ teks: `${mauBatal.id} dibatalkan. Bisa dilihat di tab Dibatalkan.` }))} />}
    </AdminFrame>
  );
}
