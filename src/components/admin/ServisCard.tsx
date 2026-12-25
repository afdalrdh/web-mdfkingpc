'use client';

import { useEffect, useState } from 'react';
import { Check, Edit01 as Pencil, Loading01 as Loader2 } from '@untitledui/icons';
import { Badge } from '@/components/untitled/base';
import { STATUS_BARANG, STATUS_SERVIS, hariIni, jumlah, sla, tanggalPendek, transaksiTiket, type Biaya } from '@/lib/bisnis';
import { rupiah } from '@/lib/format';
import type { Line } from '@/lib/invoice';
import { Notice } from './AdminFrame';
import { LunasForm, tebakBiaya } from './LunasForm';
import { useMe } from './Me';
import { BiayaServis, Field, Modal, cekBiaya, daftarOrang, daftarTeknisi } from './ui';
import { useBisnis } from './useBisnis';

/** Status pengerjaan, biaya servis, dan pembayaran satu tiket. */
export function ServisCard({ id, items, total, itemsDirty, onStatus }: { id: string; items: Line[]; total: number; itemsDirty: boolean; onStatus: (s: string) => void }) {
  const { d, loading, err, kirim } = useBisnis();
  const me = useMe();
  const t = d?.tiket.find((x) => x.id === id);
  const trx = d ? transaksiTiket(d.transaksi, id) : undefined;
  const lunas = trx?.status === 'Lunas';
  const [f, setF] = useState<{ teknisi: string; statusBarang: string; sampai: string; status: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [modal, setModal] = useState<'' | 'biaya' | 'lunas'>('');
  const [biaya, setBiaya] = useState<{ sparepart: Biaya[]; antar: Biaya[] }>({ sparepart: [], antar: [] });

  const asli = t && { teknisi: t.teknisi, statusBarang: t.statusBarang, sampai: t.sampai, status: t.status };
  const kunci = JSON.stringify(asli);
  useEffect(() => {
    if (asli) setF(asli);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  if (d?.siap === false) return <Notice tone="info">Status servis, biaya, dan pembayaran bisa diatur di sini setelah Bisnis.gs dipasang. Langkahnya ada di PANDUAN-ADMIN.md.</Notice>;
  if (!t || !f || !asli || !d) return err ? <Notice tone="error">{err}</Notice> : loading ? <div className="h-40 animate-pulse rounded-lg bg-ink-200/70" /> : null;

  const berubah = (Object.keys(f) as (keyof typeof f)[]).filter((k) => f[k] !== asli[k]);
  const set = (p: Partial<typeof f>) => {
    setNote(null);
    setF((v) => {
      const n = { ...v!, ...p };
      // Barang sampai: isi tanggal hari ini dan naikkan status, supaya tidak perlu mengubah tiga isian.
      if (p.statusBarang === STATUS_BARANG[1]) {
        if (!n.sampai) n.sampai = hariIni();
        if ((parseInt(n.status, 10) || 0) < 2) n.status = STATUS_SERVIS[1];
      }
      return n;
    });
  };
  const simpan = async () => {
    setBusy(true);
    setNote(null);
    try {
      await kirim('ubahTiket', { id, isi: Object.fromEntries(berubah.map((k) => [k, f[k]])) });
      onStatus(f.status);
      setNote({ tone: 'success', text: 'Status servis tersimpan.' });
    } catch (e) {
      setNote({ tone: 'error', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const bukaBiaya = () => {
    setBiaya(trx ? { sparepart: trx.sparepart, antar: trx.antar } : tebakBiaya(items, f.teknisi));
    setModal('biaya');
  };
  const modalServis = trx ? jumlah(trx.sparepart, (x) => x.harga) + jumlah(trx.antar, (x) => x.harga) : 0;
  const s = sla({ ...t, status: f.status });

  return (
    <section className="card divide-y divide-ink-200">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-title text-h4">Status servis</h2>
          {s && <Badge color={s.telat ? 'red' : 'gray'}>{s.teks}</Badge>}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Status pengerjaan">
            <select className="input" value={f.status} onChange={(e) => set({ status: e.target.value })}>
              {!STATUS_SERVIS.includes(f.status) && <option value={f.status}>{f.status || 'Belum diisi'}</option>}
              {STATUS_SERVIS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Teknisi">
            <select className="input" value={f.teknisi} onChange={(e) => set({ teknisi: e.target.value })}>
              <option value="">Belum ditentukan</option>
              {daftarTeknisi(d, f.teknisi).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Status barang">
            <select className="input" value={f.statusBarang} onChange={(e) => set({ statusBarang: e.target.value })}>
              {!STATUS_BARANG.includes(f.statusBarang) && <option value={f.statusBarang}>{f.statusBarang || 'Belum diisi'}</option>}
              {STATUS_BARANG.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Tanggal barang sampai">
            <input type="date" className="input" value={f.sampai} onChange={(e) => set({ sampai: e.target.value })} />
          </Field>
        </div>
        {berubah.length > 0 && (
          <button type="button" onClick={simpan} disabled={busy} className="btn-primary mt-4 w-full sm:w-auto">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Simpan status
          </button>
        )}
        {note && <div className="mt-4"><Notice tone={note.tone}>{note.text}</Notice></div>}
      </div>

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
          await kirim('simpanBiaya', { tiket: id, pelanggan: t.nama.trim(), teknisi: f.teknisi, ...biaya });
        }}
      >
        <p className="text-body-s text-ink-500">Catat harga beli, bukan harga jual. Finance memakai catatan ini saat pelanggan membayar.</p>
        <BiayaServis {...biaya} onChange={setBiaya} orang={daftarOrang(d)} />
      </Modal>
      {modal === 'lunas' && <LunasForm d={d} tiket={t} trx={trx} items={items} total={total} kirim={kirim} onClose={() => setModal('')} />}
    </section>
  );
}
