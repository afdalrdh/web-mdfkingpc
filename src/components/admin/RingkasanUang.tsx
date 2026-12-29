'use client';

import { useMemo, type ReactNode } from 'react';
import { ChevronRight } from '@untitledui/icons';
import { jumlah, type SemuaData } from '@/lib/bisnis';
import { buku, persenDari, posisi } from '@/lib/buku';
import { cx, rupiah } from '@/lib/format';
import { Notice } from './AdminFrame';
import { useBulan } from './ui';

/** Halaman pertama Keuangan: uangnya ada berapa, milik siapa, dan datang dari mana. */
export function RingkasanUang({ d, onBuku, onTransfer }: { d: SemuaData; onBuku: (dana: string) => void; onTransfer: () => void }) {
  const p = useMemo(() => posisi(d), [d]);
  const asal = (dana: string, persen: number) => {
    const keluar = jumlah(buku(d, dana), (m) => m.keluar);
    return `${persen.toLocaleString('id-ID')}% dari laba tiap servis, ${keluar ? `terpakai ${rupiah(keluar)}` : 'belum terpakai'}`;
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="card overflow-hidden">
        <div className="border-b border-ink-200 p-4">
          <h2 className="text-body-s font-medium text-ink-500">Uang yang seharusnya ada</h2>
          <p className="tabular mt-0.5 font-title text-h2">{rupiah(p.total)}</p>
          <p className="mt-1 text-caption text-ink-500">Cocokkan dengan saldo rekening ditambah uang tunai.</p>
        </div>
        <ul className="divide-y divide-ink-200">
          <Milik label="Kas" ket={asal('Kas', d.persen.kas)} n={p.kas} onClick={() => onBuku('Kas')} />
          <Milik label="Dana liburan" ket={asal('Dana Liburan', d.persen.liburan)} n={p.liburan} onClick={() => onBuku('Dana Liburan')} />
          <Milik label="Dana darurat" ket={asal('Dana Darurat', d.persen.darurat)} n={p.darurat} onClick={() => onBuku('Dana Darurat')} />
          {p.titipan > 0 && <Milik label="Belum ditransfer" ket={`Bagian ${p.milik} dari servis yang sudah dibayar`} n={p.titipan} onClick={onTransfer} />}
        </ul>
        {p.talangan > 0 && (
          <div className="border-t border-ink-200 p-4">
            <Notice tone="warn">
              <span className="font-semibold">Talangan {p.penalang} sebesar {rupiah(p.talangan)} belum diganti.</span>{' '}
              {p.kurang.length ? p.kurang.map((k) => `${k.dana} hanya ${rupiah(k.saldo)}, jadi masih kurang ${rupiah(k.talangan - k.saldo)}.`).join(' ') : 'Saldonya cukup untuk mengganti sekarang.'}{' '}
              <button type="button" onClick={onTransfer} className="font-semibold underline">
                Lihat talangan
              </button>
            </Notice>
          </div>
        )}
      </section>
      <Alur d={d} />
    </div>
  );
}

function Milik({ label, ket, n, onClick }: { label: string; ket: string; n: number; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ink-50">
        <span className="min-w-0 flex-1">
          <span className="block text-body-s font-semibold">{label}</span>
          <span className="block text-caption text-ink-500">{ket}</span>
        </span>
        <span className={cx('tabular text-body-s font-semibold', n < 0 && 'text-red-600')}>{rupiah(n)}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ink-400" />
      </button>
    </li>
  );
}

/** Laporan sederhana: dari uang masuk sampai sisa untuk toko. */
function Alur({ d }: { d: SemuaData }) {
  const lunas = useMemo(() => d.transaksi.filter((x) => x.status === 'Lunas'), [d]);
  const { b, pilih } = useBulan([...lunas, ...d.pengeluaran].map((x) => x.tanggal));
  const trx = lunas.filter((x) => x.tanggal.startsWith(b));
  const belanja = d.pengeluaran.filter((x) => x.tanggal.startsWith(b));
  const laba = jumlah(trx, (x) => x.laba);
  const teknisi = jumlah(trx, (x) => x.bagian.teknisi);
  const keluar = jumlah(belanja, (x) => x.total);
  const kategori = Array.from(new Set(belanja.map((x) => x.kategori))).map((k) => ({ k, n: jumlah(belanja.filter((x) => x.kategori === k), (x) => x.total) })).sort((x, y) => y.n - x.n);
  const bagian = (['kas', 'liburan', 'darurat'] as const).map((k) => ({ k, label: { kas: 'Kas', liburan: 'Dana liburan', darurat: 'Dana darurat' }[k], n: jumlah(trx, (x) => x.bagian[k]) }));
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-200 p-4">
        <h2 className="font-title text-h4">Dari mana dan ke mana</h2>
        {pilih}
      </div>
      <dl className="p-4 text-body-s">
        <Baris label={`Uang masuk (${trx.length} pembayaran)`} n={jumlah(trx, (x) => x.pemasukan)} />
        <Baris label="Sparepart" n={-jumlah(trx, (x) => x.modal)} />
        <Baris label="Antar jemput" n={-jumlah(trx, (x) => x.ongkir)} />
        <Baris tebal label="Laba bersih" n={laba} />
        <Judul>Dibagi menjadi</Judul>
        <Baris label="Teknisi" ket={persenDari(teknisi, laba)} n={teknisi} />
        {bagian.map((x) => (
          <Baris key={x.k} label={x.label} ket={persenDari(x.n, laba)} n={x.n} />
        ))}
        <Judul>Belanja toko</Judul>
        {kategori.map((x) => (
          <Baris key={x.k} label={x.k} n={-x.n} />
        ))}
        {!kategori.length && <Baris label="Tidak ada belanja" n={0} />}
        <Baris tebal label="Sisa untuk toko" ket="laba dikurangi bagian teknisi dan belanja" n={laba - teknisi - keluar} />
      </dl>
    </section>
  );
}

const Judul = ({ children }: { children: ReactNode }) => <div className="pb-1 pt-4 text-caption font-medium text-ink-500">{children}</div>;

function Baris({ label, ket, n, tebal }: { label: string; ket?: string; n: number; tebal?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-4 py-1.5', tebal && 'mt-1.5 border-t border-ink-300 pt-2.5 font-semibold text-ink-950')}>
      <dt className="min-w-0">
        {label}
        {ket && <span className="ml-1.5 text-caption font-normal text-ink-500">{ket}</span>}
      </dt>
      <dd className={cx('tabular shrink-0 whitespace-nowrap', tebal && n < 0 && 'text-red-600')}>{rupiah(n)}</dd>
    </div>
  );
}
