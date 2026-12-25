'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, Edit01, Loading01, Plus, ReverseLeft, Trash01 } from '@untitledui/icons';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { LunasForm } from '@/components/admin/LunasForm';
import { MoneyInput } from '@/components/admin/Fields';
import { useFeedback } from '@/components/admin/feedback';
import { useMe } from '@/components/admin/Me';
import { Cari, Field, Modal, MuatUlang, PilihOrang, Rangka, Stat, Unduh, daftarOrang } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { Badge, Inisial, MenuAksi, Tabs } from '@/components/untitled/base';
import { Sel, Tabel, type Kolom } from '@/components/untitled/table';
import { DANA, PERUSAHAAN, bagiHasil, hariIni, jumlah, namaBulan, saldo, tanggalPendek, type Persen, type SemuaData, type Transaksi, type Transfer } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';

const TAB = [
  { id: 'masuk', label: 'Pemasukan' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'keluar', label: 'Pengeluaran' },
  { id: 'bagi', label: 'Bagi hasil' },
];
type Kirim = (aksi: string, isi?: Record<string, unknown>) => Promise<Record<string, unknown>>;

export default function Keuangan() {
  const { d, loading, err, load, kirim } = useBisnis();
  const [tab, setTab] = useState('masuk');
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('t');
    if (t && TAB.some((x) => x.id === t)) setTab(t);
  }, []);
  const pindah = (t: string) => {
    setTab(t);
    window.history.replaceState(null, '', `/admin/keuangan?t=${t}`);
  };
  const belum = d ? jumlah(d.transfer.filter((t) => !t.lunas), (t) => t.jumlah) : 0;
  const s = d && saldo(d);
  return (
    <AdminFrame
      title="Keuangan"
      actions={<MuatUlang loading={loading} onClick={() => load(true)} />}
    >
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d || !s ? (
        !err && <Rangka />
      ) : d.siap === false ? (
        <Notice tone="warn">Menu keuangan aktif setelah Bisnis.gs dipasang di Apps Script. Langkahnya ada di PANDUAN-ADMIN.md bagian 1.</Notice>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Kas" value={rupiah(s.kas)} note={s.talangan ? `belum dikurangi talangan ${rupiah(s.talangan)}` : 'setelah pengeluaran'} tone={s.kas < s.talangan ? 'danger' : undefined} />
            <Stat label="Dana liburan" value={rupiah(s.liburan)} />
            <Stat label="Dana darurat" value={rupiah(s.darurat)} />
            <Stat label="Harus ditransfer" value={rupiah(belum)} tone={belum ? 'danger' : undefined} note="ke teknisi dan yang menalangi" />
          </div>
          <div className="mb-4 mt-5">
            <Tabs items={TAB.map((t) => ({ ...t, n: t.id === 'transfer' ? d.transfer.filter((x) => !x.lunas).length : undefined }))} value={tab} onChange={pindah} label="Bagian keuangan" />
          </div>
          {tab === 'masuk' && <Masuk d={d} kirim={kirim} />}
          {tab === 'transfer' && <DaftarTransfer d={d} kirim={kirim} />}
          {tab === 'keluar' && <Keluar d={d} kirim={kirim} />}
          {tab === 'bagi' && <Bagi d={d} kirim={kirim} />}
        </>
      )}
    </AdminFrame>
  );
}

function useBulan(tanggal: string[]) {
  const [b, setB] = useState('');
  const semua = Array.from(new Set(tanggal.map((t) => t.slice(0, 7)))).filter(Boolean).sort().reverse();
  return {
    b,
    pilih: (
      <select className="input !w-auto" value={b} onChange={(e) => setB(e.target.value)} aria-label="Pilih bulan">
        <option value="">Semua waktu</option>
        {semua.map((x) => (
          <option key={x} value={x}>{namaBulan(x)}</option>
        ))}
      </select>
    ),
  };
}

/** Jalankan perubahan, lalu tampilkan hasilnya di pesan bawah layar. */
function useAksi(kirim: Kirim) {
  const [busy, setBusy] = useState('');
  const { pesan } = useFeedback();
  const jalan = async (kunci: string, aksi: string, isi: Record<string, unknown>, sukses: string, urungkan?: () => void) => {
    setBusy(kunci);
    try {
      await kirim(aksi, isi);
      pesan({ teks: sukses, urungkan });
      return true;
    } catch (e) {
      pesan({ teks: `Belum tersimpan. ${(e as Error).message}`, salah: true });
      return false;
    } finally {
      setBusy('');
    }
  };
  return { busy, jalan };
}

const hapusIkon = (sibuk: boolean) => (sibuk ? Loading01 : Trash01);

function Masuk({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const semua = useMemo(() => d.transaksi.filter((x) => x.status === 'Lunas'), [d]);
  const { b, pilih } = useBulan(semua.map((x) => x.tanggal));
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const list = semua.filter((x) => x.tanggal.startsWith(b) && (!s || [x.pelanggan, x.tiket, x.teknisi, x.catatan].some((v) => String(v).toLowerCase().includes(s))));
  const [form, setForm] = useState<{ trx?: Transaksi } | null>(null);
  const { busy, jalan } = useAksi(kirim);
  const { tanya } = useFeedback();
  const hapus = async (x: Transaksi) =>
    (await tanya({ judul: 'Hapus catatan pembayaran?', isi: `${x.tiket || x.pelanggan}, ${rupiah(x.pemasukan)}. Bagi hasil dan transfernya ikut dibatalkan.`, tombol: 'Hapus', bahaya: true })) && jalan(x.id, 'batalLunas', { idTransaksi: x.id }, 'Catatan pembayaran dihapus.');
  const tiket = (x: Transaksi) => x.tiket.split(/,\s*/).filter(Boolean).map((t) => <Link key={t} href={`/admin/invoice/${t}`} className="mr-1.5 whitespace-nowrap text-blue-700 hover:underline">{t}</Link>);
  const aksi = (x: Transaksi) => <MenuAksi label={`Aksi ${x.pelanggan}`} items={[{ label: 'Ubah', icon: Edit01, onAction: () => setForm({ trx: x }) }, { label: 'Hapus', icon: hapusIkon(busy === x.id), danger: true, onAction: () => hapus(x) }]} />;
  const kolom: Kolom<Transaksi>[] = [
    { id: 'tanggal', label: 'Tanggal', sort: (x) => x.tanggal, total: 'Jumlah', cell: (x) => <span className="whitespace-nowrap">{tanggalPendek(x.tanggal)}</span> },
    { id: 'pelanggan', label: 'Pelanggan', sort: (x) => x.pelanggan, total: '', cell: (x) => <span className="block max-w-[14rem]" title={x.catatan}><Sel a={x.pelanggan} b={x.catatan} /></span> },
    { id: 'tiket', label: 'Tiket', sort: (x) => x.tiket, total: '', cell: (x) => (x.tiket ? tiket(x) : <span className="text-ink-300">-</span>) },
    { id: 'teknisi', label: 'Teknisi', mulai: 'lg', sort: (x) => x.teknisi, total: '', cell: (x) => x.teknisi || <span className="text-ink-300">-</span> },
    { id: 'metode', label: 'Cara bayar', mulai: '2xl', sort: (x) => x.metode, total: '', cell: (x) => x.metode },
    { id: 'modal', label: 'Sparepart', mulai: 'xl', kanan: true, sort: (x) => x.modal, total: rupiah(jumlah(list, (x) => x.modal)), cell: (x) => (x.modal ? rupiah(x.modal) : '-') },
    { id: 'ongkir', label: 'Antar jemput', mulai: 'xl', kanan: true, sort: (x) => x.ongkir, total: rupiah(jumlah(list, (x) => x.ongkir)), cell: (x) => (x.ongkir ? rupiah(x.ongkir) : '-') },
    { id: 'masuk', label: 'Uang masuk', kanan: true, sort: (x) => x.pemasukan, total: rupiah(jumlah(list, (x) => x.pemasukan)), cell: (x) => <span className="font-medium text-ink-950">{rupiah(x.pemasukan)}</span> },
    { id: 'laba', label: 'Laba bersih', kanan: true, sort: (x) => x.laba, total: rupiah(jumlah(list, (x) => x.laba)), cell: (x) => <span className={x.laba < 0 ? 'text-red-600' : ''}>{rupiah(x.laba)}</span> },
    { id: 'aksi', label: '', lebar: 'w-12', kanan: true, total: '', cell: aksi },
  ];
  return (
    <>
      <Tabel
        label="Pemasukan"
        rows={list}
        kolom={kolom}
        kunci={(x) => x.id}
        urut={{ id: 'tanggal', turun: true }}
        onBuka={(x) => setForm({ trx: x })}
        kosong={s || b ? 'Tidak ada pembayaran yang cocok.' : 'Belum ada pembayaran. Catat dari halaman tiket, lewat tombol Catat lunas.'}
        atas={
          <>
            <Cari value={q} onChange={setQ} placeholder="Cari pelanggan, tiket, atau teknisi" />
            {pilih}
            <Unduh nama={`pemasukan-mdfkingpc${b && `-${b}`}`} baris={() => [['Tanggal', 'Tiket', 'Pelanggan', 'Teknisi', 'Pemasukan', 'Sparepart', 'Antar jemput', 'Laba', 'Bagian teknisi', 'Kas', 'Liburan', 'Darurat', 'Cara bayar', 'Catatan'], ...list.map((x) => [x.tanggal, x.tiket, x.pelanggan, x.teknisi, x.pemasukan, x.modal, x.ongkir, x.laba, x.bagian.teknisi, x.bagian.kas, x.bagian.liburan, x.bagian.darurat, x.metode, x.catatan])]} />
            <button type="button" onClick={() => setForm({})} className="btn-primary"><Plus className="h-4 w-4" /> Pemasukan tanpa tiket</button>
          </>
        }
        hp={(x) => (
          <div className="flex items-center gap-2 py-3 pl-4 pr-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-s font-semibold">{x.pelanggan}</p>
              <p className="truncate text-caption text-ink-500">{tanggalPendek(x.tanggal)}{x.teknisi && ` · ${x.teknisi}`} {tiket(x)}</p>
            </div>
            <div className="tabular shrink-0 text-right"><p className="text-body-s font-semibold">{rupiah(x.pemasukan)}</p><p className="text-caption text-ink-500">laba {rupiah(x.laba)}</p></div>
            {aksi(x)}
          </div>
        )}
      />
      {form && <LunasForm d={d} trx={form.trx} tiket={form.trx?.tiket && !form.trx.tiket.includes(',') ? d.tiket.find((t) => t.id === form.trx!.tiket) : null} kirim={kirim} onClose={() => setForm(null)} />}
    </>
  );
}

function DaftarTransfer({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const [riwayat, setRiwayat] = useState(false);
  const [orang, setOrang] = useState('');
  const { busy, jalan } = useAksi(kirim);
  const { tanya } = useFeedback();
  const asal = (t: Transfer) => {
    const x = d.transaksi.find((k) => k.id === t.sumber);
    const p = d.pengeluaran.find((k) => k.id === t.sumber);
    return { nama: x ? x.pelanggan : p ? p.nama : '-', tiket: x?.tiket || '' };
  };
  const bagian = d.transfer.filter((t) => t.lunas === riwayat);
  const list = bagian.filter((t) => !orang || t.orang === orang);
  const semua = Array.from(new Set(bagian.map((t) => t.orang))).sort((a, b) => a.localeCompare(b));
  const tandai = (ids: string[], sudah: boolean, teks: string, kunci: string) => jalan(kunci, 'transfer', { ids, sudah }, teks, () => jalan(kunci, 'transfer', { ids, sudah: !sudah }, 'Dikembalikan seperti semula.'));
  const semuanya = async (o: string) => {
    const milik = d.transfer.filter((t) => t.orang === o && !t.lunas);
    const total = rupiah(jumlah(milik, (t) => t.jumlah));
    if (await tanya({ judul: `Sudah transfer ${total} ke ${o}?`, isi: `${milik.length} catatan akan ditandai sudah ditransfer.`, tombol: 'Ya, sudah' })) tandai(milik.map((t) => t.id), true, `${total} ke ${o} ditandai sudah ditransfer.`, o);
  };
  const tombol = (t: Transfer) => (
    <button type="button" disabled={Boolean(busy)} onClick={() => tandai([t.id], !riwayat, riwayat ? 'Tanda transfer dibatalkan.' : `${rupiah(t.jumlah)} ke ${t.orang} ditandai sudah ditransfer.`, t.id)} className="btn-outline !min-h-0 !py-1.5" aria-label={riwayat ? 'Batalkan tanda transfer' : 'Tandai sudah ditransfer'}>
      {busy === t.id ? <Loading01 className="h-4 w-4 animate-spin" /> : riwayat ? <ReverseLeft className="h-4 w-4 text-ink-400" /> : <Check className="h-4 w-4 text-ink-400" />} {riwayat ? 'Batalkan' : 'Sudah'}
    </button>
  );
  const kolom: Kolom<Transfer>[] = [
    { id: 'orang', label: 'Untuk siapa', sort: (t) => t.orang, total: 'Jumlah', cell: (t) => <span className="flex items-center gap-2 font-medium text-ink-950"><Inisial nama={t.orang} kecil /> {t.orang}</span> },
    { id: 'jenis', label: 'Jenis', sort: (t) => t.jenis, total: '', cell: (t) => <Badge color={/teknisi/i.test(t.jenis) ? 'blue' : 'gray'}>{t.jenis}</Badge> },
    { id: 'asal', label: 'Dari', sort: (t) => asal(t).nama, total: '', cell: (t) => { const x = asal(t); return <span className="block max-w-xs"><Sel a={x.nama} b={x.tiket} /></span>; } },
    ...(riwayat ? [{ id: 'tanggal', label: 'Ditransfer', sort: (t: Transfer) => t.tanggal, total: '' as const, cell: (t: Transfer) => <span className="whitespace-nowrap">{t.tanggal ? tanggalPendek(t.tanggal) : '-'}</span> }] : []),
    { id: 'jumlah', label: 'Jumlah', kanan: true, sort: (t) => t.jumlah, total: rupiah(jumlah(list, (t) => t.jumlah)), cell: (t) => <span className="font-medium text-ink-950">{rupiah(t.jumlah)}</span> },
    { id: 'aksi', label: '', kanan: true, lebar: 'w-32', total: '', cell: tombol },
  ];
  return (
    <div className="space-y-4">
      {!riwayat && semua.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {semua.map((o) => {
            const milik = bagian.filter((t) => t.orang === o);
            return (
              <li key={o} className="card flex items-center gap-3 p-3">
                <Inisial nama={o} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-caption text-ink-500">{o} · {milik.length} catatan</p>
                  <p className="tabular text-body-s font-semibold">{rupiah(jumlah(milik, (t) => t.jumlah))}</p>
                </div>
                <button type="button" disabled={Boolean(busy)} onClick={() => semuanya(o)} className="btn-outline" aria-label={`Sudah ditransfer semua ke ${o}`}>{busy === o ? <Loading01 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 text-ink-400" />} Semua</button>
              </li>
            );
          })}
        </ul>
      )}
      <Tabel
        key={String(riwayat)}
        label="Transfer"
        rows={list}
        kolom={kolom}
        kunci={(t) => t.id}
        urut={riwayat ? { id: 'tanggal', turun: true } : { id: 'orang', turun: false }}
        kosong={riwayat ? 'Belum ada transfer.' : 'Tidak ada yang harus ditransfer.'}
        atas={
          <>
            <select className="input !w-auto" value={riwayat ? '1' : ''} onChange={(e) => { setRiwayat(Boolean(e.target.value)); setOrang(''); }} aria-label="Status transfer">
              <option value="">Belum ditransfer</option>
              <option value="1">Sudah ditransfer</option>
            </select>
            <select className="input !w-auto" value={orang} onChange={(e) => setOrang(e.target.value)} aria-label="Pilih orang">
              <option value="">Semua orang</option>
              {semua.map((o) => <option key={o}>{o}</option>)}
            </select>
          </>
        }
        hp={(t) => {
          const x = asal(t);
          return (
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-s font-semibold">{t.orang} · {rupiah(t.jumlah)}</p>
                <p className="truncate text-caption text-ink-500">{t.jenis} · {x.nama} {x.tiket}</p>
              </div>
              {tombol(t)}
            </div>
          );
        }}
      />
    </div>
  );
}

const KATEGORI = ['Alat kerja', 'Stok sparepart', 'Promosi & website', 'Operasional', 'Lainnya'];

function Keluar({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const semua = useMemo(() => [...d.pengeluaran].sort((a, b) => b.tanggal.localeCompare(a.tanggal)), [d]);
  const { b, pilih } = useBulan(semua.map((x) => x.tanggal));
  const list = semua.filter((x) => x.tanggal.startsWith(b));
  const kosong = () => ({ tanggal: hariIni(), nama: '', jumlah: 1, total: 0, kategori: KATEGORI[0], dana: DANA[0], dibayar: PERUSAHAAN, catatan: '' });
  const [f, setF] = useState<ReturnType<typeof kosong> | null>(null);
  const { busy, jalan } = useAksi(kirim);
  const { tanya } = useFeedback();
  const set = (p: Partial<ReturnType<typeof kosong>>) => setF((v) => v && { ...v, ...p });
  const diganti = (id: string) => d.transfer.find((t) => t.sumber === id);
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const tampil = list.filter((x) => !s || [x.nama, x.kategori, x.oleh].some((v) => String(v).toLowerCase().includes(s)));
  type Baris = (typeof list)[number];
  const hapus = async (x: Baris) => (await tanya({ judul: `Hapus ${x.nama}?`, isi: `Pengeluaran ${rupiah(x.total)} dikembalikan ke ${x.dana}.`, tombol: 'Hapus', bahaya: true })) && jalan(x.id, 'hapusPengeluaran', { id: x.id }, 'Pengeluaran dihapus.');
  const aksi = (x: Baris) => <MenuAksi label={`Aksi ${x.nama}`} items={[{ label: 'Hapus', icon: hapusIkon(busy === x.id), danger: true, onAction: () => hapus(x) }]} />;
  const bayar = (x: Baris) => {
    const t = diganti(x.id);
    return t ? <Badge color={t.lunas ? 'green' : 'amber'} dot>{x.oleh}, {t.lunas ? 'sudah diganti' : 'belum diganti'}</Badge> : 'Perusahaan';
  };
  const kolom: Kolom<Baris>[] = [
    { id: 'tanggal', label: 'Tanggal', sort: (x) => x.tanggal, total: 'Jumlah', cell: (x) => <span className="whitespace-nowrap">{tanggalPendek(x.tanggal)}</span> },
    { id: 'nama', label: 'Keperluan', sort: (x) => x.nama, total: '', cell: (x) => <span className="block max-w-xs"><Sel a={x.nama} b={x.catatan} /></span> },
    { id: 'kategori', label: 'Kategori', sort: (x) => x.kategori, total: '', cell: (x) => <Badge>{x.kategori}</Badge> },
    { id: 'jumlah', label: 'Banyak', mulai: 'xl', kanan: true, sort: (x) => x.jumlah, total: '', cell: (x) => x.jumlah },
    { id: 'dana', label: 'Diambil dari', mulai: 'lg', sort: (x) => x.dana, total: '', cell: (x) => x.dana },
    { id: 'oleh', label: 'Dibayar oleh', mulai: 'lg', sort: (x) => x.oleh, total: '', cell: bayar },
    { id: 'total', label: 'Total', kanan: true, sort: (x) => x.total, total: rupiah(jumlah(tampil, (x) => x.total)), cell: (x) => <span className="font-medium text-ink-950">{rupiah(x.total)}</span> },
    { id: 'aksi', label: '', lebar: 'w-12', kanan: true, total: '', cell: aksi },
  ];
  return (
    <>
      <Tabel
        label="Pengeluaran"
        rows={tampil}
        kolom={kolom}
        kunci={(x) => x.id}
        urut={{ id: 'tanggal', turun: true }}
        kosong={s || b ? 'Tidak ada pengeluaran yang cocok.' : 'Belum ada pengeluaran.'}
        atas={
          <>
            <Cari value={q} onChange={setQ} placeholder="Cari keperluan atau kategori" />
            {pilih}
            <Unduh nama={`pengeluaran-mdfkingpc${b && `-${b}`}`} baris={() => [['Tanggal', 'Nama', 'Jumlah', 'Total', 'Kategori', 'Dana', 'Dibayar oleh', 'Catatan'], ...tampil.map((x) => [x.tanggal, x.nama, x.jumlah, x.total, x.kategori, x.dana, x.oleh, x.catatan])]} />
            <button type="button" onClick={() => setF(kosong())} className="btn-primary"><Plus className="h-4 w-4" /> Tambah pengeluaran</button>
          </>
        }
        hp={(x) => (
          <div className="flex items-center gap-2 py-3 pl-4 pr-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-s font-semibold">{x.nama}{x.jumlah > 1 && ` × ${x.jumlah}`}</p>
              <p className="truncate text-caption text-ink-500">{tanggalPendek(x.tanggal)} · {x.kategori}</p>
              {diganti(x.id) && <span className="mt-1 block">{bayar(x)}</span>}
            </div>
            <p className="tabular text-body-s font-semibold">{rupiah(x.total)}</p>
            {aksi(x)}
          </div>
        )}
      />
      <Modal
        title="Tambah pengeluaran"
        open={Boolean(f)}
        onClose={() => setF(null)}
        submit="Simpan pengeluaran"
        onSubmit={async () => {
          if (!f!.nama.trim() || f!.total <= 0) throw new Error('Isi nama dan total harganya.');
          if (!f!.dibayar.trim()) throw new Error('Pilih siapa yang membayar.');
          await kirim('simpanPengeluaran', f!);
        }}
      >
        {f && (
          <>
            <p className="text-body-s text-ink-500">Untuk belanja toko, misalnya alat atau iklan. Sparepart milik servis pelanggan dicatat di tiketnya.</p>
            <Field label="Nama barang atau keperluan"><input className="input" value={f.nama} onChange={(e) => set({ nama: e.target.value })} required /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Total harga"><MoneyInput value={f.total} onChange={(v) => set({ total: v })} label="Total harga" /></Field>
              <Field label="Jumlah barang"><input type="number" min={1} className="input" value={f.jumlah} onChange={(e) => set({ jumlah: Number(e.target.value) || 1 })} /></Field>
              <Field label="Tanggal"><input type="date" className="input" value={f.tanggal} max={hariIni()} onChange={(e) => set({ tanggal: e.target.value })} required /></Field>
              <Field label="Kategori"><select className="input" value={f.kategori} onChange={(e) => set({ kategori: e.target.value })}>{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select></Field>
              <Field label="Diambil dari"><select className="input" value={f.dana} onChange={(e) => set({ dana: e.target.value })}>{DANA.map((k) => <option key={k}>{k}</option>)}</select></Field>
              <Field label="Dibayar oleh"><PilihOrang value={f.dibayar} onChange={(v) => set({ dibayar: v })} orang={daftarOrang(d)} label="Dibayar oleh" perusahaan="Perusahaan" /></Field>
            </div>
            {f.dibayar !== PERUSAHAAN && <Notice tone="info">Dicatat sebagai talangan. {f.dibayar || 'Orang ini'} akan muncul di menu Transfer sampai uangnya diganti.</Notice>}
          </>
        )}
      </Modal>
    </>
  );
}

const BAGIAN: [keyof Persen, string, string][] = [
  ['teknisi', 'Teknisi', 'Diberikan ke teknisi yang mengerjakan'],
  ['kas', 'Kas', 'Untuk belanja alat, promosi, dan operasional'],
  ['liburan', 'Dana liburan', 'Disimpan untuk liburan tim'],
  ['darurat', 'Dana darurat', 'Disimpan untuk keadaan mendesak'],
];

function Bagi({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const me = useMe();
  const ubah = me.bisa('akun');
  const [p, setP] = useState<Persen>(d.persen);
  const { busy, jalan } = useAksi(kirim);
  const total = BAGIAN.reduce((s, [k]) => s + p[k], 0);
  const sama = JSON.stringify(BAGIAN.map(([k]) => p[k])) === JSON.stringify(BAGIAN.map(([k]) => d.persen[k]));
  const contoh = bagiHasil(100_000, 0, 0, p, true);
  return (
    <div className="card max-w-2xl p-5">
      <h2 className="font-title text-h4">Persentase bagi hasil</h2>
      <p className="mt-1 text-body-s text-ink-500">Dihitung dari laba bersih, yaitu uang masuk dikurangi sparepart dan antar jemput. Perubahan hanya berlaku untuk pembayaran yang dicatat sesudahnya.</p>
      <ul className="mt-4 divide-y divide-ink-200">
        {BAGIAN.map(([k, label, ket]) => (
          <li key={k} className="flex items-center justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block text-body-s font-semibold">{label}</span>
              <span className="block text-caption text-ink-500">{ket}. Contoh dari laba Rp100.000: {rupiah(contoh[k])}</span>
            </span>
            <span className="relative w-24 shrink-0">
              <input type="number" min={0} max={100} step="any" className="input pr-8 text-right" value={p[k]} disabled={!ubah} aria-label={`Persentase ${label}`} onFocus={(e) => e.target.select()} onChange={(e) => { setP({ ...p, [k]: Math.max(0, Number(e.target.value) || 0) }); }} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-body-s text-ink-500">%</span>
            </span>
          </li>
        ))}
      </ul>
      <p className={cx('mt-2 text-right text-body-s font-semibold', Math.abs(total - 100) > 0.001 && 'text-red-500')}>Total {Number(total.toFixed(2))}%{Math.abs(total - 100) > 0.001 && ', harus 100%'}</p>
      {ubah ? (
        <button type="button" disabled={sama || Math.abs(total - 100) > 0.001 || Boolean(busy)} onClick={() => jalan('persen', 'simpanPersen', { persen: p }, 'Persentase baru tersimpan. Catatan lama tidak berubah.')} className="btn-primary mt-4">
          {busy && <Loading01 className="h-4 w-4 animate-spin" />} Simpan persentase
        </button>
      ) : (
        <p className="mt-4 text-caption text-ink-500">Hanya super admin yang bisa mengubahnya.</p>
      )}
    </div>
  );
}
