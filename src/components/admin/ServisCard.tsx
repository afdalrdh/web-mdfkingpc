'use client';

import { useState } from 'react';
import { Edit01 as Pencil } from '@untitledui/icons';
import { jumlah, tanggalPendek, transaksiTiket, type Biaya, type SemuaData, type Tiket } from '@/lib/bisnis';
import { rupiah } from '@/lib/format';
import type { Line } from '@/lib/invoice';
import { LunasForm, tebakBiaya } from './LunasForm';
import { useMe } from './Me';
import { BiayaServis, Modal, cekBiaya, daftarOrang } from './ui';

/** Biaya servis dan pembayaran satu tiket. */
export function ServisCard({ t, d, kirim, items, total, itemsDirty }: { t: Tiket; d: SemuaData; kirim: (aksi: string, isi?: Record<string, unknown>) => Promise<unknown>; items: Line[]; total: number; itemsDirty: boolean }) {
  const me = useMe();
  const id = t.id;
  const trx = transaksiTiket(d.transaksi, id);
  const lunas = trx?.status === 'Lunas';
  const [modal, setModal] = useState<'' | 'biaya' | 'lunas'>('');
  const [biaya, setBiaya] = useState<{ sparepart: Biaya[]; antar: Biaya[] }>({ sparepart: [], antar: [] });
  const bukaBiaya = () => {
    setBiaya(trx ? { sparepart: trx.sparepart, antar: trx.antar } : tebakBiaya(items, t.teknisi));
    setModal('biaya');
  };
  const modalServis = trx ? jumlah(trx.sparepart, (x) => x.harga) + jumlah(trx.antar, (x) => x.harga) : 0;

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 className="font-title text-h4">Biaya & pembayaran</h2>
          {lunas ? (
            <p className="mt-1 text-body-s text-emerald-700">
              {me.bisa('keuangan') || trx!.pemasukan ? `Lunas ${rupiah(trx!.pemasukan)}` : 'Lunas'} · {tanggalPendek(trx!.tanggal)}
              {trx!.tiket.includes(',') && ` · gabungan ${trx!.tiket}`}
            </p>
          ) : (
            <p className="mt-1 text-body-s text-ink-500">Belum dibayar. {trx ? `Biaya servis ${rupiah(modalServis)}.` : 'Biaya sparepart belum dicatat.'}</p>
          )}
          {lunas && me.bisa('keuangan') && !trx!.tiket.includes(',') && !itemsDirty && total > 0 && total !== trx!.pemasukan && (
            <p className="mt-1 text-caption text-red-500">Invoice {rupiah(total)}, tapi yang dicatat {rupiah(trx!.pemasukan)}.</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!lunas && (
            <button type="button" onClick={bukaBiaya} className="btn-outline">
              <Pencil className="h-4 w-4" /> Biaya servis
            </button>
          )}
          {me.bisa('keuangan') && (
            <button type="button" onClick={() => setModal('lunas')} className={lunas ? 'btn-outline' : 'btn-primary'} disabled={itemsDirty && !lunas} title={itemsDirty && !lunas ? 'Simpan invoice dulu' : undefined}>
              {lunas ? 'Ubah catatan' : 'Catat lunas'}
            </button>
          )}
        </div>
        {itemsDirty && !lunas && me.bisa('keuangan') && items.length > 0 && <p className="w-full text-caption text-ink-500">Simpan invoice dulu sebelum mencatat lunas.</p>}
      </div>

      <Modal
        wide
        title={`Biaya servis ${id}`}
        open={modal === 'biaya'}
        onClose={() => setModal('')}
        submit="Simpan biaya"
        onSubmit={async () => {
          cekBiaya(biaya);
          await kirim('simpanBiaya', { tiket: id, pelanggan: t.nama.trim(), teknisi: t.teknisi, ...biaya });
        }}
      >
        <p className="text-body-s text-ink-500">Catat harga beli, bukan harga jual. Finance memakai catatan ini saat pelanggan membayar.</p>
        <BiayaServis {...biaya} onChange={setBiaya} orang={daftarOrang(d)} />
      </Modal>
      {modal === 'lunas' && <LunasForm d={d} tiket={t} trx={trx} items={items} total={total} kirim={kirim} onClose={() => setModal('')} />}
    </section>
  );
}
