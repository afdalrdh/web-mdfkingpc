'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Check, Loader2, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { AdminFrame, Notice } from '@/components/admin/AdminFrame';
import { LunasForm } from '@/components/admin/LunasForm';
import { MoneyInput } from '@/components/admin/Fields';
import { useMe } from '@/components/admin/Me';
import { Field, Kosong, Modal, PilihOrang, Rangka, Stat, Unduh, daftarOrang } from '@/components/admin/ui';
import { useBisnis } from '@/components/admin/useBisnis';
import { Segmented } from '@/components/site/Segmented';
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
  const belum = d ? jumlah(d.transfer.filter((t) => !t.lunas), (t) => t.jumlah) : 0;
  const s = d && saldo(d);
  return (
    <AdminFrame
      title="Keuangan"
      actions={
        <button type="button" onClick={() => load(true)} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200" aria-label="Muat ulang">
          <RotateCcw className={cx('h-4 w-4', loading && 'animate-spin')} />
        </button>
      }
    >
      {err && <div className="mb-4"><Notice tone="error">{err}</Notice></div>}
      {!d || !s ? (
        !err && <Rangka />
      ) : d.siap === false ? (
        <Notice tone="warn">Menu keuangan aktif setelah Bisnis.gs dipasang di Apps Script. Langkahnya ada di PANDUAN-ADMIN.md bagian 1.</Notice>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <Stat label="Kas" value={rupiah(s.kas)} note={s.talangan ? `belum dikurangi talangan ${rupiah(s.talangan)}` : 'setelah pengeluaran'} tone={s.kas < s.talangan ? 'danger' : undefined} />
            <Stat label="Dana liburan" value={rupiah(s.liburan)} />
            <Stat label="Dana darurat" value={rupiah(s.darurat)} />
            <Stat label="Harus ditransfer" value={rupiah(belum)} tone={belum ? 'danger' : undefined} note="ke teknisi dan yang menalangi" />
          </div>
          <div className="my-5">
            <Segmented items={TAB} value={tab} onChange={setTab} label="Bagian keuangan" />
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
      <select className="input !w-auto !py-2" value={b} onChange={(e) => setB(e.target.value)} aria-label="Pilih bulan">
        <option value="">Semua waktu</option>
        {semua.map((x) => (
          <option key={x} value={x}>{namaBulan(x)}</option>
        ))}
      </select>
    ),
  };
}

function useAksi(kirim: Kirim) {
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const jalan = async (kunci: string, aksi: string, isi: Record<string, unknown>) => {
    setBusy(kunci);
    setErr('');
    try {
      await kirim(aksi, isi);
      return true;
    } catch (e) {
      setErr((e as Error).message);
      return false;
    } finally {
      setBusy('');
    }
  };
  return { busy, jalan, pesan: err && <div className="mb-4"><Notice tone="error">{err}</Notice></div> };
}

function Masuk({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const semua = useMemo(() => d.transaksi.filter((x) => x.status === 'Lunas').sort((a, b) => b.tanggal.localeCompare(a.tanggal)), [d]);
  const { b, pilih } = useBulan(semua.map((x) => x.tanggal));
  const list = semua.filter((x) => x.tanggal.startsWith(b));
  const [form, setForm] = useState<{ trx?: Transaksi } | null>(null);
  const { busy, jalan, pesan } = useAksi(kirim);
  const hapus = (x: Transaksi) => window.confirm(`Hapus catatan ${x.tiket || x.pelanggan} ${rupiah(x.pemasukan)}?`) && jalan(x.id, 'batalLunas', { idTransaksi: x.id });
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {pilih}
        <Unduh nama={`pemasukan-mdfkingpc${b && `-${b}`}`} baris={() => [['Tanggal', 'Tiket', 'Pelanggan', 'Teknisi', 'Pemasukan', 'Sparepart', 'Antar jemput', 'Laba', 'Bagian teknisi', 'Kas', 'Liburan', 'Darurat', 'Cara bayar', 'Catatan'], ...list.map((x) => [x.tanggal, x.tiket, x.pelanggan, x.teknisi, x.pemasukan, x.modal, x.ongkir, x.laba, x.bagian.teknisi, x.bagian.kas, x.bagian.liburan, x.bagian.darurat, x.metode, x.catatan])]} />
        <button type="button" onClick={() => setForm({})} className="btn-dark ml-auto">
          <Plus className="h-4 w-4" /> Pemasukan tanpa tiket
        </button>
      </div>
      <p className="mb-4 text-caption text-ink-500">Pembayaran servis dicatat dari halaman tiketnya, lewat tombol Catat lunas.</p>
      {pesan}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-3 gap-3 border-b border-ink-200 bg-ink-50 px-5 py-3 text-caption">
          <p>Pemasukan<b className="block text-body-s">{rupiah(jumlah(list, (x) => x.pemasukan))}</b></p>
          <p>Biaya<b className="block text-body-s">{rupiah(jumlah(list, (x) => x.modal + x.ongkir))}</b></p>
          <p>Laba bersih<b className="block text-body-s">{rupiah(jumlah(list, (x) => x.laba))}</b></p>
        </div>
        {!list.length && <Kosong>Belum ada pembayaran yang dicatat.</Kosong>}
        <ul className="divide-y divide-ink-200">
          {list.map((x) => (
            <li key={x.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-s font-semibold">
                  {x.pelanggan}
                  {x.tiket && x.tiket.split(/,\s*/).map((t) => <Link key={t} href={`/admin/invoice/${t}`} className="ml-2 text-caption font-normal text-blue-700 underline">{t}</Link>)}
                </p>
                <p className="text-caption text-ink-500">
                  {tanggalPendek(x.tanggal)} · {x.teknisi || 'Tanpa teknisi'}
                  {x.modal > 0 && ` · sparepart ${rupiah(x.modal)}`}
                  {x.ongkir > 0 && ` · antar jemput ${rupiah(x.ongkir)}`}
                </p>
                {x.catatan && <p className="truncate text-caption text-ink-500">{x.catatan}</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-body-s font-semibold">{rupiah(x.pemasukan)}</p>
                <p className="text-caption text-ink-500">laba {rupiah(x.laba)}</p>
              </div>
              <div className="flex shrink-0">
                <button type="button" onClick={() => setForm({ trx: x })} className="flex h-9 w-8 items-center justify-center text-ink-500 hover:text-ink-950" aria-label={`Ubah ${x.pelanggan}`}><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => hapus(x)} disabled={Boolean(busy)} className="flex h-9 w-8 items-center justify-center text-ink-500 hover:text-red-500" aria-label={`Hapus ${x.pelanggan}`}>{busy === x.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {form && <LunasForm d={d} trx={form.trx} tiket={form.trx?.tiket && !form.trx.tiket.includes(',') ? d.tiket.find((t) => t.id === form.trx!.tiket) : null} kirim={kirim} onClose={() => setForm(null)} />}
    </>
  );
}

function DaftarTransfer({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const [riwayat, setRiwayat] = useState(false);
  const { busy, jalan, pesan } = useAksi(kirim);
  const asal = (t: Transfer) => {
    const x = d.transaksi.find((k) => k.id === t.sumber);
    const p = d.pengeluaran.find((k) => k.id === t.sumber);
    return x ? `${x.pelanggan}${x.tiket ? ` (${x.tiket})` : ''}` : p ? p.nama : '-';
  };
  const list = d.transfer.filter((t) => t.lunas === riwayat);
  const orang = Array.from(new Set(list.map((t) => t.orang))).sort((a, b) => a.localeCompare(b));
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" onClick={() => setRiwayat(v)} aria-pressed={riwayat === v} className={cx('rounded-full border px-3.5 py-1.5 text-caption font-semibold', riwayat === v ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0')}>
            {v ? 'Sudah ditransfer' : 'Belum ditransfer'}
          </button>
        ))}
      </div>
      {pesan}
      {!list.length && <div className="card"><Kosong>{riwayat ? 'Belum ada transfer.' : 'Tidak ada yang harus ditransfer.'}</Kosong></div>}
      <div className="grid gap-4 lg:grid-cols-2">
        {orang.map((o) => {
          const milik = list.filter((t) => t.orang === o);
          const total = jumlah(milik, (t) => t.jumlah);
          return (
            <section key={o} className="card min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 p-5">
                <div>
                  <h3 className="font-title text-h4">{o}</h3>
                  <p className="text-body-s font-semibold">{rupiah(total)}</p>
                </div>
                {!riwayat && (
                  <button type="button" disabled={Boolean(busy)} onClick={() => window.confirm(`Tandai ${rupiah(total)} ke ${o} sudah ditransfer?`) && jalan(o, 'transfer', { ids: milik.map((t) => t.id), sudah: true })} className="btn-dark px-4">
                    {busy === o ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Sudah ditransfer semua
                  </button>
                )}
              </div>
              <ul className="max-h-96 divide-y divide-ink-200 overflow-y-auto">
                {milik.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-s">{asal(t)}</p>
                      <p className="text-caption text-ink-500">{t.jenis}{t.tanggal && ` · ${tanggalPendek(t.tanggal)}`}</p>
                    </div>
                    <p className="text-body-s font-semibold">{rupiah(t.jumlah)}</p>
                    <button type="button" disabled={Boolean(busy)} onClick={() => jalan(t.id, 'transfer', { ids: [t.id], sudah: !riwayat })} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 hover:border-ink-950" aria-label={riwayat ? 'Batalkan tanda transfer' : 'Tandai sudah ditransfer'} title={riwayat ? 'Batalkan tanda transfer' : 'Tandai sudah ditransfer'}>
                      {busy === t.id ? <Loader2 className="h-4 w-4 animate-spin" /> : riwayat ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}

const KATEGORI = ['Alat kerja', 'Stok sparepart', 'Promosi & website', 'Operasional', 'Lainnya'];

function Keluar({ d, kirim }: { d: SemuaData; kirim: Kirim }) {
  const semua = useMemo(() => [...d.pengeluaran].sort((a, b) => b.tanggal.localeCompare(a.tanggal)), [d]);
  const { b, pilih } = useBulan(semua.map((x) => x.tanggal));
  const list = semua.filter((x) => x.tanggal.startsWith(b));
  const kosong = () => ({ tanggal: hariIni(), nama: '', jumlah: 1, total: 0, kategori: KATEGORI[0], dana: DANA[0], dibayar: PERUSAHAAN, catatan: '' });
  const [f, setF] = useState<ReturnType<typeof kosong> | null>(null);
  const { busy, jalan, pesan } = useAksi(kirim);
  const set = (p: Partial<ReturnType<typeof kosong>>) => setF((v) => v && { ...v, ...p });
  const diganti = (id: string) => d.transfer.find((t) => t.sumber === id);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {pilih}
        <Unduh nama={`pengeluaran-mdfkingpc${b && `-${b}`}`} baris={() => [['Tanggal', 'Nama', 'Jumlah', 'Total', 'Kategori', 'Dana', 'Dibayar oleh', 'Catatan'], ...list.map((x) => [x.tanggal, x.nama, x.jumlah, x.total, x.kategori, x.dana, x.oleh, x.catatan])]} />
        <button type="button" onClick={() => setF(kosong())} className="btn-dark ml-auto"><Plus className="h-4 w-4" /> Tambah pengeluaran</button>
      </div>
      {pesan}
      <div className="card overflow-hidden">
        <p className="border-b border-ink-200 bg-ink-50 px-5 py-3 text-caption">Total<b className="block text-body-s">{rupiah(jumlah(list, (x) => x.total))}</b></p>
        {!list.length && <Kosong>Belum ada pengeluaran.</Kosong>}
        <ul className="divide-y divide-ink-200">
          {list.map((x) => {
            const t = diganti(x.id);
            return (
              <li key={x.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-s font-semibold">{x.nama}{x.jumlah > 1 && <span className="font-normal text-ink-500"> × {x.jumlah}</span>}</p>
                  <p className="text-caption text-ink-500">{tanggalPendek(x.tanggal)} · {x.kategori} · dari {x.dana}</p>
                  {t && <p className={cx('text-caption', t.lunas ? 'text-green-600' : 'text-red-500')}>Ditalangi {x.oleh}, {t.lunas ? 'sudah diganti' : 'belum diganti'}</p>}
                </div>
                <p className="text-body-s font-semibold">{rupiah(x.total)}</p>
                <button type="button" disabled={Boolean(busy)} onClick={() => window.confirm(`Hapus pengeluaran ${x.nama}?`) && jalan(x.id, 'hapusPengeluaran', { id: x.id })} className="flex h-9 w-8 items-center justify-center text-ink-500 hover:text-red-500" aria-label={`Hapus ${x.nama}`}>{busy === x.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button>
              </li>
            );
          })}
        </ul>
      </div>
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
  const { busy, jalan, pesan } = useAksi(kirim);
  const [ok, setOk] = useState(false);
  const total = BAGIAN.reduce((s, [k]) => s + p[k], 0);
  const sama = JSON.stringify(BAGIAN.map(([k]) => p[k])) === JSON.stringify(BAGIAN.map(([k]) => d.persen[k]));
  const contoh = bagiHasil(100_000, 0, 0, p, true);
  return (
    <div className="card max-w-2xl p-5">
      <h2 className="font-title text-h4">Persentase bagi hasil</h2>
      <p className="mt-1 text-body-s text-ink-500">Dihitung dari laba bersih, yaitu uang masuk dikurangi sparepart dan antar jemput. Perubahan hanya berlaku untuk pembayaran yang dicatat sesudahnya.</p>
      {pesan && <div className="mt-4">{pesan}</div>}
      <ul className="mt-4 divide-y divide-ink-200">
        {BAGIAN.map(([k, label, ket]) => (
          <li key={k} className="flex items-center justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block text-body-s font-semibold">{label}</span>
              <span className="block text-caption text-ink-500">{ket}. Contoh dari laba Rp100.000: {rupiah(contoh[k])}</span>
            </span>
            <span className="relative w-24 shrink-0">
              <input type="number" min={0} max={100} step="any" className="input pr-8 text-right" value={p[k]} disabled={!ubah} aria-label={`Persentase ${label}`} onFocus={(e) => e.target.select()} onChange={(e) => { setOk(false); setP({ ...p, [k]: Math.max(0, Number(e.target.value) || 0) }); }} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-body-s text-ink-500">%</span>
            </span>
          </li>
        ))}
      </ul>
      <p className={cx('mt-2 text-right text-body-s font-semibold', Math.abs(total - 100) > 0.001 && 'text-red-500')}>Total {Number(total.toFixed(2))}%{Math.abs(total - 100) > 0.001 && ', harus 100%'}</p>
      {ubah ? (
        <button type="button" disabled={sama || Math.abs(total - 100) > 0.001 || Boolean(busy)} onClick={async () => setOk(await jalan('persen', 'simpanPersen', { persen: p }))} className="btn-primary mt-4">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Simpan persentase
        </button>
      ) : (
        <p className="mt-4 text-caption text-ink-500">Hanya super admin yang bisa mengubahnya.</p>
      )}
      {ok && <div className="mt-4"><Notice tone="success">Persentase baru tersimpan. Catatan lama tidak berubah.</Notice></div>}
    </div>
  );
}
