import { PERUSAHAAN, jumlah, saldo, type Persen, type SemuaData, type Transaksi } from './bisnis';
import { rupiah } from './format';

/** Satu baris di buku: uang masuk atau keluar, dan saldo setelahnya. */
export interface Mutasi {
  id: string;
  tanggal: string;
  nama: string;
  tiket: string[];
  ket: string;
  masuk: number;
  keluar: number;
  saldo: number;
}
export const SEMUA_UANG = 'Semua uang';
export const BUKU = [SEMUA_UANG, 'Kas', 'Dana Liburan', 'Dana Darurat'];
const BAGIAN: Record<string, keyof Persen> = { Kas: 'kas', 'Dana Liburan': 'liburan', 'Dana Darurat': 'darurat' };
const TALANGAN = 'Ganti talangan';

const daftarTiket = (x: Transaksi) => x.tiket.split(/,\s*/).filter(Boolean);
const lunas = (d: SemuaData) => d.transaksi.filter((x) => x.status === 'Lunas');
export const persenDari = (n: number, total: number) => (total > 0 ? `${Number(((n / total) * 100).toFixed(1)).toLocaleString('id-ID')}%` : '');

/** Mutasi dari yang paling lama, lengkap dengan saldo berjalan. */
export function buku(d: SemuaData, dana: string): Mutasi[] {
  const isi = dana === SEMUA_UANG ? semuaUang(d) : satuDana(d, dana);
  let s = 0;
  return isi
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || Number(b.masuk > 0) - Number(a.masuk > 0))
    .map((m) => ({ ...m, saldo: (s += m.masuk - m.keluar) }));
}
type Mentah = Omit<Mutasi, 'saldo'>;

/** Kas, dana liburan, atau dana darurat: bertambah dari bagian laba, berkurang dari pengeluaran. */
function satuDana(d: SemuaData, dana: string): Mentah[] {
  const ganti = new Map(d.transfer.filter((t) => t.jenis === TALANGAN).map((t) => [t.sumber, t]));
  const masuk = lunas(d)
    .map((x) => ({ x, n: x.bagian[BAGIAN[dana]] }))
    .filter(({ n }) => n !== 0)
    .map(({ x, n }) => ({ id: x.id, tanggal: x.tanggal, nama: x.pelanggan, tiket: daftarTiket(x), ket: n > 0 ? `${persenDari(n, x.laba)} dari laba ${rupiah(x.laba)}` : 'Rugi, biayanya lebih besar dari pembayaran', masuk: Math.max(0, n), keluar: Math.max(0, -n) }));
  const keluar = d.pengeluaran
    // Talangan yang belum diganti belum mengurangi saldo, karena uangnya belum keluar.
    .filter((p) => p.dana === dana && ganti.get(p.id)?.lunas !== false)
    .map((p) => {
      const t = ganti.get(p.id);
      return { id: p.id, tanggal: t?.tanggal || p.tanggal, nama: p.nama, tiket: [], ket: t ? `${p.kategori}, mengganti talangan ${p.oleh}` : p.kategori, masuk: 0, keluar: p.total };
    });
  return [...masuk, ...keluar];
}

/** Uang yang benar-benar masuk dan keluar dari rekening atau dompet perusahaan. */
function semuaUang(d: SemuaData): Mentah[] {
  const out: Mentah[] = [];
  const asal = new Map<string, string>([...d.transaksi.map((x) => [x.id, x.tanggal] as const), ...d.pengeluaran.map((p) => [p.id, p.tanggal] as const)]);
  lunas(d).forEach((x) => {
    out.push({ id: x.id, tanggal: x.tanggal, nama: x.pelanggan, tiket: daftarTiket(x), ket: 'Pembayaran pelanggan', masuk: x.pemasukan, keluar: 0 });
    (['sparepart', 'antar'] as const).forEach((k) => {
      const n = jumlah(x[k].filter((b) => b.oleh === PERUSAHAAN), (b) => b.harga);
      if (n) out.push({ id: `${x.id}-${k}`, tanggal: x.tanggal, nama: x.pelanggan, tiket: daftarTiket(x), ket: k === 'antar' ? 'Antar jemput' : 'Beli sparepart', masuk: 0, keluar: n });
    });
  });
  const ditalangi = new Set(d.transfer.filter((t) => t.jenis === TALANGAN).map((t) => t.sumber));
  d.pengeluaran.filter((p) => !ditalangi.has(p.id)).forEach((p) => out.push({ id: p.id, tanggal: p.tanggal, nama: p.nama, tiket: [], ket: p.kategori, masuk: 0, keluar: p.total }));
  // Transfer ke orang yang sama di hari yang sama jadi satu baris.
  const kirim = new Map<string, { tanggal: string; orang: string; jenis: Set<string>; n: number }>();
  d.transfer.filter((t) => t.lunas).forEach((t) => {
    const tanggal = t.tanggal || asal.get(t.sumber) || '';
    const k = `${tanggal}|${t.orang}`;
    const x = kirim.get(k) || { tanggal, orang: t.orang, jenis: new Set<string>(), n: 0 };
    x.jenis.add(t.jenis);
    x.n += t.jumlah;
    kirim.set(k, x);
  });
  kirim.forEach((x, k) => out.push({ id: `TF|${k}`, tanggal: x.tanggal, nama: `Transfer ke ${x.orang}`, tiket: [], ket: Array.from(x.jenis).map((j, i) => (i ? j.toLowerCase() : j)).join(', '), masuk: 0, keluar: x.n }));
  return out;
}

/** Posisi uang sekarang: berapa seharusnya ada, dan itu milik siapa. */
export function posisi(d: SemuaData) {
  const s = saldo(d);
  const belum = d.transfer.filter((t) => !t.lunas);
  const titipan = belum.filter((t) => t.jenis !== TALANGAN); // sudah dibayar pelanggan, tinggal diteruskan
  const talangan = belum.filter((t) => t.jenis === TALANGAN);
  const nama = (l: typeof belum) => Array.from(new Set(l.map((t) => t.orang))).join(', ');
  const danaBelanja = new Map(d.pengeluaran.map((p) => [p.id, p.dana]));
  const isi = { Kas: s.kas, 'Dana Liburan': s.liburan, 'Dana Darurat': s.darurat } as Record<string, number>;
  const kurang = Object.keys(isi)
    .map((dana) => ({ dana, saldo: isi[dana], talangan: jumlah(talangan.filter((t) => (danaBelanja.get(t.sumber) || 'Kas') === dana), (t) => t.jumlah) }))
    .filter((x) => x.talangan > x.saldo && x.talangan > 0);
  const nTitipan = jumlah(titipan, (t) => t.jumlah);
  return { ...s, titipan: nTitipan, milik: nama(titipan), penalang: nama(talangan), kurang, total: s.kas + s.liburan + s.darurat + nTitipan };
}

/** Keterangan di bawah angka kas. */
export const catatanKas = (s: { kas: number; talangan: number }) => (!s.talangan ? 'setelah pengeluaran' : s.kas < s.talangan ? `kurang ${rupiah(s.talangan - s.kas)} untuk ganti talangan` : `talangan ${rupiah(s.talangan)} belum diganti`);

/** Data yang disalin dari sheet lama punya catatan yang sama semua; itu tidak perlu tampil di tiap baris. */
export const catatanTampil = (c: string) => c.replace(/^Dari sheet cashflow lama\s*/, '');
