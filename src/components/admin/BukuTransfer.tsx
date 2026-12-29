'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Loading01, ReverseLeft, X } from '@untitledui/icons';
import { Inisial, iconBtn } from '@/components/untitled/base';
import { hariIni, jumlah, kunciTransfer, tanggalPendek, type SemuaData, type Transfer } from '@/lib/bisnis';
import { cx, rupiah } from '@/lib/format';
import { useFeedback } from './feedback';

/** Satu servis atau satu belanja untuk satu orang. Isinya bisa beberapa catatan: bagian teknisi, antar jemput, sparepart. */
interface Baris {
  id: string;
  orang: string;
  tanggal: string; // tanggal servis dibayar atau barang dibeli
  nama: string;
  tiket: string[];
  isi: Transfer[];
}
interface Kelompok {
  id: string;
  judul: string;
  baris: Baris[];
}

// Lebar kolom dipakai bersama oleh judul dan semua baris supaya angkanya lurus.
const KOLOM = 'grid grid-cols-[1.25rem_minmax(0,1fr)_auto_1.75rem] items-center gap-x-3 px-4 md:grid-cols-[1.25rem_7rem_minmax(0,1fr)_minmax(0,1.3fr)_7.5rem_1.75rem]';
const SEKALI = 12; // kelompok riwayat yang tampil sekaligus
const jenis = (j: string) => j.replace(/^Ganti sparepart$/, 'Sparepart').replace(/^Ganti talangan$/, 'Talangan');

export function BukuTransfer({ d, kirim }: { d: SemuaData; kirim: (aksi: string, isi?: Record<string, unknown>) => Promise<unknown> }) {
  const { pesan } = useFeedback();
  const [riwayat, setRiwayat] = useState(false);
  const [orang, setOrang] = useState('');
  const [pilih, setPilih] = useState<ReadonlySet<string>>(new Set());
  const [buka, setBuka] = useState<ReadonlySet<string>>(new Set());
  const [tanggal, setTanggal] = useState(hariIni());
  const [batas, setBatas] = useState(SEKALI);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const semua = useMemo(() => d.transfer.filter((t) => t.lunas === riwayat), [d, riwayat]);
  const daftarOrang = useMemo(() => Array.from(new Set(semua.map((t) => t.orang))).sort((a, b) => a.localeCompare(b)), [semua]);
  const list = useMemo(() => semua.filter((t) => !orang || t.orang === orang), [semua, orang]);

  /** Belum ditransfer: per orang, yang paling lama di atas. Riwayat: per tanggal transfer, yang terbaru di atas. */
  const buku = useMemo<Kelompok[]>(() => {
    const trx = new Map(d.transaksi.map((x) => [x.id, x]));
    const beli = new Map(d.pengeluaran.map((x) => [x.id, x]));
    const grup = new Map<string, Map<string, Baris>>();
    list.forEach((t) => {
      const g = riwayat ? t.tanggal : t.orang;
      const k = kunciTransfer(t);
      const x = trx.get(t.sumber);
      const p = beli.get(t.sumber);
      if (!grup.has(g)) grup.set(g, new Map());
      const isi = grup.get(g)!;
      if (!isi.has(k)) isi.set(k, { id: `${g}|${k}`, orang: t.orang, tanggal: (x || p)?.tanggal || '', nama: x?.pelanggan || p?.nama || 'Tanpa keterangan', tiket: (x?.tiket || '').split(/,\s*/).filter(Boolean), isi: [] });
      isi.get(k)!.isi.push(t);
    });
    return Array.from(grup, ([id, isi]) => ({
      id,
      judul: riwayat ? (id ? tanggalPendek(id) : 'Tanpa tanggal') : id,
      baris: Array.from(isi.values()).sort((a, b) => (riwayat ? a.orang.localeCompare(b.orang) : 0) || a.tanggal.localeCompare(b.tanggal)),
    })).sort((a, b) => (riwayat ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id)));
  }, [d, list, riwayat]);

  const dipilih = list.filter((t) => pilih.has(t.id));
  const total = jumlah(dipilih, (t) => t.jumlah);
  const perOrang = Array.from(new Set(dipilih.map((t) => t.orang))).map((o) => ({ o, n: jumlah(dipilih.filter((t) => t.orang === o), (t) => t.jumlah) }));

  const kosongkan = () => {
    setPilih(new Set());
    setErr('');
  };
  const ganti = (r: boolean, o: string) => {
    setRiwayat(r);
    setOrang(o);
    setBatas(SEKALI);
    kosongkan(); // yang tidak terlihat tidak boleh ikut terpilih
  };
  const centang = (isi: Transfer[], on: boolean) => {
    setErr('');
    setPilih((lama) => {
      const s = new Set(lama);
      isi.forEach((t) => (on ? s.add(t.id) : s.delete(t.id)));
      return s;
    });
  };
  const lipat = (id: string) =>
    setBuka((lama) => {
      const s = new Set(lama);
      if (!s.delete(id)) s.add(id);
      return s;
    });

  /** Kembalikan tanda transfer beserta tanggal aslinya. */
  const pasangLagi = async (isi: Transfer[]) => {
    for (const tgl of Array.from(new Set(isi.map((t) => t.tanggal)))) await kirim('transfer', { ids: isi.filter((t) => t.tanggal === tgl).map((t) => t.id), sudah: true, tanggal: tgl });
  };
  const simpan = async () => {
    if (busy || !dipilih.length) return;
    const isi = dipilih;
    const ids = isi.map((t) => t.id);
    setBusy(true);
    setErr('');
    try {
      await kirim('transfer', riwayat ? { ids, sudah: false } : { ids, sudah: true, tanggal });
      kosongkan();
      const balik = riwayat ? () => pasangLagi(isi) : () => kirim('transfer', { ids, sudah: false });
      pesan({
        teks: riwayat ? `${rupiah(total)} dikembalikan ke belum ditransfer.` : `${rupiah(total)} ke ${perOrang.map((x) => x.o).join(' dan ')} ditandai sudah ditransfer.`,
        urungkan: () => void balik().then(() => pesan({ teks: 'Dikembalikan seperti semula.' }), (e: Error) => pesan({ teks: `Belum dikembalikan. ${e.message}`, salah: true })),
      });
    } catch (e) {
      setErr(`Belum tersimpan. ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const tampil = riwayat ? buku.slice(0, batas) : buku;
  return (
    <div>
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">
          <div role="group" aria-label="Status transfer" className="flex rounded-sm bg-ink-100 p-0.5">
            {[false, true].map((r) => (
              <button key={String(r)} type="button" aria-pressed={riwayat === r} onClick={() => ganti(r, '')} className={cx('rounded-[6px] px-3 py-1.5 text-body-s font-medium', riwayat === r ? 'bg-ink-0 text-ink-950 shadow-sm' : 'text-ink-500 hover:text-ink-950')}>
                {r ? 'Sudah ditransfer' : 'Belum ditransfer'}
              </button>
            ))}
          </div>
          {daftarOrang.length > 1 && (
            <select className="input !w-auto" value={orang} onChange={(e) => ganti(riwayat, e.target.value)} aria-label="Pilih orang">
              <option value="">Semua orang</option>
              {daftarOrang.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          )}
        </div>

        {!list.length ? (
          <p className="px-4 py-12 text-center text-body-s text-ink-500">{riwayat ? 'Belum ada transfer.' : 'Tidak ada yang harus ditransfer.'}</p>
        ) : (
          <>
            <div className={cx(KOLOM, 'h-9 border-b border-ink-200 text-caption font-medium text-ink-500')}>
              <Centang isi={list} pilih={pilih} onUbah={centang} label="Pilih semua" />
              <span className="hidden md:block">{riwayat ? 'Kepada' : 'Tanggal'}</span>
              <span>
                <span className="md:hidden">Pilih semua</span>
                <span className="hidden md:inline">Keterangan</span>
              </span>
              <span className="hidden md:block">Rincian</span>
              <span className="text-right">Jumlah</span>
            </div>
            {tampil.map((g) => {
              const isi = g.baris.flatMap((b) => b.isi);
              return (
                <section key={g.id} aria-label={g.judul}>
                  <label className={cx(KOLOM, 'min-h-11 cursor-pointer border-b border-ink-200 bg-ink-50 py-2')}>
                    <Centang isi={isi} pilih={pilih} onUbah={centang} label={`Pilih semua ${g.judul}`} />
                    <span className="flex min-w-0 items-center gap-2 font-semibold text-ink-950 md:col-span-3">
                      {!riwayat && <Inisial nama={g.judul} kecil />}
                      <span className="truncate text-body-s">{g.judul}</span>
                    </span>
                    <span className="tabular whitespace-nowrap text-right text-body-s font-semibold text-ink-950">{rupiah(jumlah(isi, (t) => t.jumlah))}</span>
                  </label>
                  <ul>
                    {g.baris.map((b) => {
                      const banyak = b.isi.length > 1;
                      const terbuka = buka.has(b.id);
                      const ada = b.isi.some((t) => pilih.has(t.id));
                      const rincian = banyak ? b.isi.map((t) => `${jenis(t.jenis)} ${t.jumlah.toLocaleString('id-ID')}`).join(' + ') : jenis(b.isi[0].jenis);
                      const kiri = riwayat ? b.orang : b.tanggal ? tanggalPendek(b.tanggal) : '-';
                      return (
                        <li key={b.id} className={cx('border-b border-ink-200 transition-colors', ada ? 'bg-blue-50' : 'hover:bg-ink-50')}>
                          <label className={cx(KOLOM, 'min-h-11 cursor-pointer py-2.5 md:py-2')}>
                            <Centang isi={b.isi} pilih={pilih} onUbah={centang} label={`${b.nama}, ${rupiah(jumlah(b.isi, (t) => t.jumlah))}`} />
                            <span className={cx('hidden whitespace-nowrap text-body-s md:block', riwayat ? 'font-medium text-ink-950' : 'text-ink-500')}>{kiri}</span>
                            <span className="min-w-0">
                              <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-body-s">
                                <span className="min-w-0 break-words font-medium text-ink-950 md:truncate" title={b.nama}>
                                  {b.nama}
                                </span>
                                {b.tiket.map((k) => (
                                  <Link key={k} href={`/admin/invoice/${k}?t=bayar`} className="whitespace-nowrap text-caption text-blue-700 hover:underline">
                                    {k}
                                  </Link>
                                ))}
                              </span>
                              <span className="mt-0.5 block text-caption text-ink-500 md:hidden">
                                {kiri} · {b.isi.map((t, i) => (i ? jenis(t.jenis).toLowerCase() : jenis(t.jenis))).join(', ')}
                              </span>
                            </span>
                            <span className="hidden min-w-0 text-caption text-ink-500 md:block">{rincian}</span>
                            <span className="tabular whitespace-nowrap text-right text-body-s font-medium text-ink-950">{rupiah(jumlah(b.isi, (t) => t.jumlah))}</span>
                            {banyak && (
                              <button type="button" onClick={() => lipat(b.id)} aria-expanded={terbuka} aria-label={`Rincian ${b.nama}`} title="Pilih sebagian" className={cx(iconBtn, '!h-8 !w-8 -mx-0.5')}>
                                <ChevronDown className={cx('h-4 w-4 transition-transform', terbuka && 'rotate-180')} />
                              </button>
                            )}
                          </label>
                          {banyak && terbuka && (
                            <ul className="pb-2">
                              {b.isi.map((t) => (
                                <li key={t.id}>
                                  <label className={cx(KOLOM, 'min-h-9 cursor-pointer')}>
                                    <span className="col-span-2 flex items-center gap-3 pl-8 text-body-s text-ink-700 md:col-span-4 md:pl-[9.75rem]">
                                      <Centang isi={[t]} pilih={pilih} onUbah={centang} label={`${t.jenis} ${b.nama}`} />
                                      {jenis(t.jenis)}
                                    </span>
                                    <span className="tabular whitespace-nowrap text-right text-body-s text-ink-700">{rupiah(t.jumlah)}</span>
                                  </label>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
            {tampil.length < buku.length && (
              <button type="button" onClick={() => setBatas(batas + SEKALI)} className="w-full border-b border-ink-200 py-3 text-body-s font-semibold text-blue-700 hover:bg-ink-50">
                Tampilkan yang lebih lama
              </button>
            )}
            <div className={cx(KOLOM, 'h-11 bg-ink-50 text-body-s font-semibold text-ink-950')}>
              <span />
              <span className="md:col-span-3">Total</span>
              <span className="tabular whitespace-nowrap text-right">{rupiah(jumlah(list, (t) => t.jumlah))}</span>
            </div>
          </>
        )}
      </div>

      {/* Bilah pilihan: menempel di bawah layar, di atas menu bawah pada HP. */}
      {dipilih.length > 0 && (
        <div role="region" aria-label="Catatan yang dipilih" className="sticky bottom-[5.25rem] z-20 mt-3 rounded-lg bg-ink-0 p-3 shadow-pop ring-1 ring-ink-300 lg:bottom-4">
          {err && (
            <p role="alert" className="mb-2 text-caption font-medium text-red-600">
              {err}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <button type="button" onClick={kosongkan} disabled={busy} className={cx(iconBtn, '-mr-2')} aria-label="Batal memilih" title="Batal memilih">
              <X className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="tabular font-title text-h3 leading-tight">{rupiah(total)}</p>
              <p className="tabular text-caption text-ink-500">{perOrang.length === 1 ? `${riwayat ? 'Sudah ke' : 'Untuk'} ${perOrang[0].o}` : perOrang.map((x) => `${x.o} ${rupiah(x.n)}`).join(' · ')}</p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {!riwayat && <input type="date" className="input !w-auto" value={tanggal} max={hariIni()} onChange={(e) => setTanggal(e.target.value || hariIni())} aria-label="Tanggal transfer" title="Tanggal transfer" />}
              <button type="button" onClick={simpan} disabled={busy} className={cx('flex-1 sm:flex-none', riwayat ? 'btn-outline' : 'btn-primary')}>
                {busy ? <Loading01 className="h-4 w-4 animate-spin" /> : riwayat ? <ReverseLeft className="h-4 w-4 text-ink-400" /> : <Check className="h-4 w-4" />}
                {riwayat ? (
                  'Batalkan tanda'
                ) : (
                  <span>
                    Tandai sudah<span className="hidden sm:inline"> ditransfer</span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Kotak centang untuk satu catatan atau sekelompok catatan. Setengah terisi kalau baru sebagian yang dipilih. */
function Centang({ isi, pilih, onUbah, label }: { isi: Transfer[]; pilih: ReadonlySet<string>; onUbah: (isi: Transfer[], on: boolean) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const n = isi.filter((t) => pilih.has(t.id)).length;
  const penuh = n > 0 && n === isi.length;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = n > 0 && !penuh;
  }, [n, penuh]);
  return <input ref={ref} type="checkbox" checked={penuh} onChange={() => onUbah(isi, !penuh)} aria-label={label} className="h-[1.125rem] w-[1.125rem] cursor-pointer accent-[#0a6fd0]" />;
}
