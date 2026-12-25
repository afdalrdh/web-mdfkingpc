import type { Ticket } from '@/components/admin/types';
import type { Role } from './roles';

export interface Tiket extends Ticket {
  sampai: string; // yyyy-mm-dd
  nilai: number | null; // jumlah rincian invoice, null kalau belum ada rincian
}
export interface Biaya {
  nama: string;
  harga: number;
  oleh: string; // 'Perusahaan' atau nama orang yang membayar dulu
}
export interface Persen {
  teknisi: number;
  kas: number;
  liburan: number;
  darurat: number;
}
export interface Transaksi {
  id: string;
  tiket: string; // bisa lebih dari satu, dipisah koma
  status: 'Lunas' | 'Menunggu';
  tanggal: string;
  pelanggan: string;
  teknisi: string;
  pemasukan: number;
  modal: number;
  ongkir: number;
  laba: number;
  persen: Persen;
  bagian: Persen;
  metode: string;
  catatan: string;
  sparepart: Biaya[];
  antar: Biaya[];
  oleh: string;
}
export interface Transfer {
  id: string;
  sumber: string;
  jenis: string;
  orang: string;
  jumlah: number;
  lunas: boolean;
  tanggal: string;
}
export interface Pengeluaran {
  id: string;
  tanggal: string;
  nama: string;
  jumlah: number;
  total: number;
  kategori: string;
  dana: string;
  oleh: string;
  catatan: string;
}
export interface SemuaData {
  tiket: Tiket[];
  transaksi: Transaksi[];
  transfer: Transfer[];
  pengeluaran: Pengeluaran[];
  persen: Persen;
  orang: { nama: string; peran: Role[] }[];
  diimpor: boolean;
  siap?: boolean; // false = Bisnis.gs belum dipasang
}
export interface AkunInfo {
  user: string;
  nama: string;
  peran: Role[];
  aktif: boolean;
  versi: number;
  adaSandi: boolean;
}

export const PERUSAHAAN = 'Perusahaan';
export const STATUS_SERVIS = ['1. Menunggu Barang', '2. Barang Sudah Sampai', '3. Sedang Servis', '4. Selesai Servis', '5. Sudah Diantar / Dikirim Kembali'];
export const STATUS_BARANG = ['Belum Sampai', 'Sudah Sampai di Workshop'];
export const DANA = ['Kas', 'Dana Liburan', 'Dana Darurat'];
/** Pilihan teknisi di spreadsheet. Akun baru dengan role teknisi ikut ditambahkan. */
export const TEKNISI = ['Fadil', 'Sadik', 'Pai', 'Iyan', 'Afdal'];

/** Sama dengan hitung_ di Bisnis.gs. Dipakai untuk pratinjau sebelum disimpan. */
export function bagiHasil(masuk: number, modal: number, ongkir: number, ps: Persen, adaTeknisi: boolean): Persen & { laba: number } {
  const laba = masuk - modal - ongkir;
  if (laba <= 0) return { laba, teknisi: 0, liburan: 0, darurat: 0, kas: laba };
  const teknisi = adaTeknisi ? Math.round((laba * ps.teknisi) / 100) : 0;
  const liburan = Math.round((laba * ps.liburan) / 100);
  const darurat = Math.round((laba * ps.darurat) / 100);
  return { laba, teknisi, liburan, darurat, kas: laba - teknisi - liburan - darurat };
}

export const jumlah = <T,>(list: T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0);
export const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
export const nomor = (status: string) => parseInt(status, 10) || 0;
/** Selisih hari dari a ke b (yyyy-mm-dd). */
export const selisihHari = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86_400_000);
export const punyaInvoice = (t: Tiket) => t.nilai !== null || /^https?:/.test(t.linkInvoice);
export const transaksiTiket = (list: Transaksi[], id: string) => list.find((x) => x.tiket.split(/,\s*/).includes(id));

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const namaBulan = (ym: string) => `${BULAN[Number(ym.slice(5, 7)) - 1] || ym} ${ym.slice(0, 4)}`;
export const tanggalPendek = (d: string) => (/^\d{4}-\d{2}-\d{2}/.test(d) ? `${Number(d.slice(8, 10))} ${BULAN[Number(d.slice(5, 7)) - 1].slice(0, 3)} ${d.slice(0, 4)}` : d);

/** Posisi SLA dihitung dari tanggal Jakarta. Rumus di spreadsheet memakai zona waktu Amerika, jadi bisa telat sehari. */
export function sla(t: Tiket): { telat: boolean; teks: string } | null {
  if (!t.deadline || nomor(t.status) >= 4) return null;
  const n = selisihHari(hariIni(), t.deadline);
  if (n < 0) return { telat: true, teks: `Lewat ${-n} hari` };
  return { telat: false, teks: n === 0 ? 'Deadline hari ini' : `Sisa ${n} hari` };
}

/** Saldo tiap dana: bagian dari laba dikurangi pengeluaran. Talangan yang belum diganti belum mengurangi saldo, karena uangnya belum keluar. */
export function saldo(d: SemuaData) {
  const belum = new Set(d.transfer.filter((t) => !t.lunas).map((t) => t.sumber));
  const keluar = (dana: string) => jumlah(d.pengeluaran.filter((p) => p.dana === dana && !belum.has(p.id)), (p) => p.total);
  const lunas = d.transaksi.filter((x) => x.status === 'Lunas');
  return {
    kas: jumlah(lunas, (x) => x.bagian.kas) - keluar('Kas'),
    liburan: jumlah(lunas, (x) => x.bagian.liburan) - keluar('Dana Liburan'),
    darurat: jumlah(lunas, (x) => x.bagian.darurat) - keluar('Dana Darurat'),
    talangan: jumlah(d.transfer.filter((t) => !t.lunas && t.jenis === 'Ganti talangan'), (t) => t.jumlah),
  };
}
