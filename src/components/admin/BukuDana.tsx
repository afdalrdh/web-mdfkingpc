'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Tabel, type Kolom } from '@/components/untitled/table';
import { jumlah, tanggalPendek, type SemuaData } from '@/lib/bisnis';
import { BUKU, SEMUA_UANG, buku, type Mutasi } from '@/lib/buku';
import { cx, rupiah } from '@/lib/format';
import { Unduh, useBulan } from './ui';

const LABEL: Record<string, string> = { 'Dana Liburan': 'Dana liburan', 'Dana Darurat': 'Dana darurat' };

/** Buku mutasi seperti di bank: tanggal, keterangan, masuk, keluar, saldo. */
export function BukuDana({ d, dana, onDana, onTransfer }: { d: SemuaData; dana: string; onDana: (dana: string) => void; onTransfer: () => void }) {
  const semua = useMemo(() => buku(d, dana), [d, dana]);
  const { b, pilih } = useBulan(semua.map((m) => m.tanggal));
  const isi = useMemo(() => semua.filter((m) => m.tanggal.startsWith(b)), [semua, b]);
  const terbaru = useMemo(() => [...isi].reverse(), [isi]);
  const masuk = jumlah(isi, (m) => m.masuk);
  const keluar = jumlah(isi, (m) => m.keluar);
  const akhir = isi.length ? isi[isi.length - 1].saldo : 0;
  const menunggu = d.transfer.filter((t) => !t.lunas && t.jenis === 'Ganti talangan' && (dana === SEMUA_UANG || d.pengeluaran.find((p) => p.id === t.sumber)?.dana === dana));

  const tiket = (m: Mutasi) =>
    m.tiket.map((t) => (
      <Link key={t} href={`/admin/invoice/${t}?t=bayar`} className="ml-2 whitespace-nowrap text-caption text-blue-700 hover:underline">
        {t}
      </Link>
    ));
  const kolom: Kolom<Mutasi>[] = [
    { id: 'tanggal', label: 'Tanggal', lebar: 'w-32', total: 'Jumlah', cell: (m) => <span className="whitespace-nowrap">{tanggalPendek(m.tanggal)}</span> },
    {
      id: 'ket',
      label: 'Keterangan',
      total: '',
      cell: (m) => (
        <>
          <span className="font-medium text-ink-950">{m.nama}</span>
          {tiket(m)}
          <span className="block text-caption text-ink-500">{m.ket}</span>
        </>
      ),
    },
    { id: 'masuk', label: 'Masuk', kanan: true, total: rupiah(masuk), cell: (m) => (m.masuk ? <span className="text-emerald-700">{rupiah(m.masuk)}</span> : '') },
    { id: 'keluar', label: 'Keluar', kanan: true, total: rupiah(keluar), cell: (m) => (m.keluar ? <span className="text-ink-950">{rupiah(m.keluar)}</span> : '') },
    { id: 'saldo', label: 'Saldo', kanan: true, total: rupiah(akhir), cell: (m) => <span className={cx('font-medium', m.saldo < 0 ? 'text-red-600' : 'text-ink-950')}>{rupiah(m.saldo)}</span> },
  ];
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Pilih buku" className="scrollbar-none flex overflow-x-auto rounded-sm bg-ink-100 p-0.5 sm:w-fit">
        {BUKU.map((x) => (
          <button key={x} type="button" aria-pressed={dana === x} onClick={() => onDana(x)} className={cx('shrink-0 rounded-[6px] px-3 py-1.5 text-body-s font-medium', dana === x ? 'bg-ink-0 text-ink-950 shadow-sm' : 'text-ink-500 hover:text-ink-950')}>
            {LABEL[x] ? (
              <>
                <span className="hidden sm:inline">{LABEL[x]}</span>
                <span className="capitalize sm:hidden">{LABEL[x].replace('Dana ', '')}</span>
              </>
            ) : (
              x
            )}
          </button>
        ))}
      </div>
      <Tabel
        key={dana + b}
        label={`Buku ${LABEL[dana] || dana}`}
        rows={terbaru}
        kolom={kolom}
        kunci={(m) => m.id}
        kosong="Belum ada uang masuk atau keluar."
        atas={
          <>
            {pilih}
            <p className="tabular order-last w-full text-body-s text-ink-500 sm:order-none sm:w-auto sm:flex-1 sm:px-2">
              {b && <>Saldo awal {rupiah(akhir - masuk + keluar)} · </>}
              Saldo {b ? 'akhir' : 'sekarang'} <span className="font-semibold text-ink-950">{rupiah(akhir)}</span>
            </p>
            <Unduh nama={`buku-${dana.toLowerCase().replace(/\s+/g, '-')}${b && `-${b}`}`} baris={() => [['Tanggal', 'Keterangan', 'Tiket', 'Rincian', 'Masuk', 'Keluar', 'Saldo'], ...isi.map((m) => [m.tanggal, m.nama, m.tiket.join(', '), m.ket, m.masuk, m.keluar, m.saldo])]} />
          </>
        }
        hp={(m) => (
          <div className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="break-words text-body-s font-semibold">
                {m.nama}
                {tiket(m)}
              </p>
              <p className="text-caption text-ink-500">
                {tanggalPendek(m.tanggal)} · {m.ket}
              </p>
            </div>
            <div className="tabular shrink-0 text-right">
              <p className={cx('text-body-s font-semibold', m.masuk > 0 && 'text-emerald-700')}>{m.masuk ? `+${rupiah(m.masuk)}` : rupiah(-m.keluar)}</p>
              <p className={cx('text-caption', m.saldo < 0 ? 'text-red-600' : 'text-ink-500')}>saldo {rupiah(m.saldo)}</p>
            </div>
          </div>
        )}
      />
      {menunggu.length > 0 && (
        <p className="text-caption text-ink-500">
          Belum termasuk {menunggu.length} belanja yang ditalangi, {rupiah(jumlah(menunggu, (t) => t.jumlah))}. Saldo berkurang setelah talangannya diganti di menu{' '}
          <button type="button" onClick={onTransfer} className="font-semibold text-blue-700 hover:underline">
            Transfer
          </button>
          .
        </p>
      )}
    </div>
  );
}
