'use client';

import { useMemo, useState } from 'react';
import { PERUSAHAAN, STATUS_SERVIS, bagiHasil, batal, hariIni, jumlah, type Biaya, type SemuaData, type Tiket, type Transaksi } from '@/lib/bisnis';
import { rupiah } from '@/lib/format';
import type { Line } from '@/lib/invoice';
import { Toggle, MoneyInput } from './Fields';
import { BiayaServis, Field, Modal, cekBiaya, daftarOrang, daftarTeknisi } from './ui';

const ANTAR = /antar|jemput|ongkir/i;
const JASA = /jasa|servis|service|perbaik|repair|clean|bongkar|pasang|ganti|instal|cek|rusak|rakit|upgrade|pindah|promo|potongan|diskon|backup/i;

/** Tebak biaya dari rincian invoice: item antar jemput, dan item yang bukan jasa. Selalu bisa diubah. */
export function tebakBiaya(items: Line[], teknisi: string): { sparepart: Biaya[]; antar: Biaya[] } {
  const ada = items.filter((i) => i.price > 0 && i.qty > 0);
  return {
    antar: ada.filter((i) => ANTAR.test(i.name)).map((i) => ({ nama: i.name, harga: i.price * i.qty, oleh: teknisi })),
    sparepart: ada.filter((i) => !ANTAR.test(i.name) && !JASA.test(i.name)).map((i) => ({ nama: i.name, harga: i.price * i.qty, oleh: PERUSAHAAN })),
  };
}

interface Props {
  d: SemuaData;
  tiket?: Tiket | null; // kosong = pemasukan tanpa tiket
  trx?: Transaksi;
  items?: Line[];
  total?: number;
  onClose: () => void;
  kirim: (aksi: string, isi: Record<string, unknown>) => Promise<unknown>;
}

/** Catat uang masuk. Bagi hasilnya langsung terlihat sebelum disimpan. */
export function LunasForm({ d, tiket, trx, items = [], total = 0, onClose, kirim }: Props) {
  const lama = trx?.status === 'Lunas' ? trx : undefined;
  const awal = useMemo(() => {
    const tek = trx?.teknisi || tiket?.teknisi || '';
    return { teknisi: tek, ...(trx ? { sparepart: trx.sparepart, antar: trx.antar } : tebakBiaya(items, tek)) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [masuk, setMasuk] = useState(lama?.pemasukan ?? total);
  const [tanggal, setTanggal] = useState(lama?.tanggal || hariIni());
  const [pelanggan, setPelanggan] = useState(lama?.pelanggan || tiket?.nama.trim() || '');
  const [teknisi, setTeknisi] = useState(awal.teknisi);
  const [biaya, setBiaya] = useState({ sparepart: awal.sparepart, antar: awal.antar });
  const [metode, setMetode] = useState(lama ? lama.metode : 'Transfer bank');
  const [catatan, setCatatan] = useState(lama?.catatan || '');
  const belumTutup = Boolean(tiket && !tiket.status.startsWith('5') && !batal(tiket));
  const [tutup, setTutup] = useState(belumTutup && !lama);
  const ps = lama?.persen || d.persen;
  const h = bagiHasil(masuk, jumlah(biaya.sparepart, (x) => x.harga), jumlah(biaya.antar, (x) => x.harga), ps, Boolean(teknisi));
  const orang = daftarOrang(d);

  const simpan = async () => {
    if (masuk <= 0) throw new Error('Isi jumlah uang yang diterima.');
    if (!pelanggan.trim()) throw new Error('Isi nama pelanggan atau keterangan.');
    cekBiaya(biaya);
    await kirim('lunas', { idTransaksi: trx?.id, tiket: lama?.tiket || tiket?.id || '', pemasukan: masuk, tanggal, pelanggan, teknisi, ...biaya, metode, catatan, tutup: tutup && belumTutup ? STATUS_SERVIS[4] : undefined });
  };

  return (
    <Modal wide open onClose={onClose} onSubmit={simpan} title={lama ? 'Ubah catatan pembayaran' : tiket ? `Pembayaran ${tiket.id}` : 'Pemasukan tanpa tiket'} submit={lama ? 'Simpan perubahan' : 'Catat lunas'}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Uang diterima">
          <MoneyInput value={masuk} onChange={setMasuk} label="Uang diterima" />
        </Field>
        <Field label="Tanggal bayar">
          <input type="date" className="input" value={tanggal} max={hariIni()} onChange={(e) => setTanggal(e.target.value)} required />
        </Field>
        <Field label={tiket ? 'Pelanggan' : 'Pelanggan atau keterangan'}>
          <input className="input" value={pelanggan} onChange={(e) => setPelanggan(e.target.value)} />
        </Field>
        <Field label="Cara bayar">
          <select className="input" value={metode} onChange={(e) => setMetode(e.target.value)}>
            {['Transfer bank', 'Tunai', 'QRIS / e-wallet', 'Tokopedia'].map((m) => (
              <option key={m}>{m}</option>
            ))}
            {lama && !lama.metode && <option value="">Belum dicatat</option>}
            {metode && !['Transfer bank', 'Tunai', 'QRIS / e-wallet', 'Tokopedia'].includes(metode) && <option>{metode}</option>}
          </select>
        </Field>
        <Field label="Dikerjakan oleh" hint={teknisi ? undefined : 'Tanpa teknisi, bagiannya masuk ke kas.'}>
          <select className="input" value={teknisi} onChange={(e) => setTeknisi(e.target.value)}>
            <option value="">Tanpa teknisi</option>
            {daftarTeknisi(d, teknisi).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Catatan (opsional)">
          <input className="input" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </Field>
      </div>
      <BiayaServis {...biaya} onChange={setBiaya} orang={orang} />
      <div className="rounded-md bg-ink-50 p-4" aria-live="polite">
        <p className="flex justify-between text-body-s font-semibold">
          <span>Laba bersih</span>
          <span className={h.laba < 0 ? 'text-red-500' : ''}>{rupiah(h.laba)}</span>
        </p>
        <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-caption text-ink-500">
          {([['Teknisi', h.teknisi, ps.teknisi], ['Kas', h.kas, ps.kas], ['Dana liburan', h.liburan, ps.liburan], ['Dana darurat', h.darurat, ps.darurat]] as const).map(([l, v, p]) => (
            <div key={l} className="flex justify-between gap-2">
              <dt>
                {l} {p}%
              </dt>
              <dd className="font-semibold text-ink-950">{rupiah(v)}</dd>
            </div>
          ))}
        </dl>
        {h.laba < 0 && <p className="mt-2 text-caption text-red-500">Biaya lebih besar dari uang yang diterima. Kerugiannya mengurangi kas.</p>}
      </div>
      {belumTutup && (
        <div className="flex items-center justify-between gap-3 text-body-s">
          <span>Sekalian ubah status menjadi sudah diantar</span>
          <Toggle on={tutup} onChange={setTutup} label="Ubah status menjadi sudah diantar" />
        </div>
      )}
    </Modal>
  );
}

