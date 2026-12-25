import type { InvoicePreset, PriceGroup } from '@/content/types';

/** Satu pilihan di halaman invoice. Sumbernya daftar harga website, ditambah item di luar daftar itu. */
export interface ItemHarga {
  id: string; // kode tabel harga, atau 'lain'
  kategori: string;
  name: string;
  price: number; // harga terendah; 0 = belum ada angka di website
  max: number;
  label: string; // tulisan harga persis seperti di website
}

export const KOLOM_HARGA = /harga|estimasi|biaya|tarif/i;

/** "Rp65.000 - 100.000" → [65000, 100000]. "Rp1 juta+" ikut terbaca. Teks tanpa angka → [0, 0]. */
export function bacaHarga(teks: string): [number, number] {
  const n = Array.from(teks.matchAll(/(\d[\d.,]*)\s*(juta|jt|ribu|rb|k\b)?/gi), (m) => {
    const x = m[2]?.toLowerCase();
    if (!x) return Number(m[1].replace(/\D/g, ''));
    return Math.round(Number(m[1].replace(',', '.')) * (x.startsWith('j') ? 1_000_000 : 1000));
  }).filter((v) => v >= 100);
  return n.length ? [Math.min(...n.slice(0, 2)), Math.max(...n.slice(0, 2))] : [0, 0];
}

/** Rapikan angka polos: "65000-100000" → "Rp65.000 - 100.000". Tulisan lain dibiarkan. */
export function rapikanHarga(teks: string): string {
  const m = teks.trim().match(/^(?:rp\.?\s*)?(\d[\d.]*)(?:\s*(?:-|–|s\/d|sampai)\s*(?:rp\.?\s*)?(\d[\d.]*))?$/i);
  if (!m) return teks.trim();
  const f = (s: string) => Number(s.replace(/\D/g, '')).toLocaleString('id-ID');
  return `Rp${f(m[1])}${m[2] ? ` - ${f(m[2])}` : ''}`;
}

const polos = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function daftarHarga(prices: PriceGroup[], lain: InvoicePreset[]): ItemHarga[] {
  const tambahan = lain.filter((p) => p.name.trim()).map((p) => ({ id: 'lain', kategori: p.category, name: p.name.trim(), price: p.price, max: p.price, label: '' }));
  const web = prices.flatMap((g) => {
    // Tabel komponen ("Switch", "Encoder"): namanya diberi awalan supaya jelas di invoice.
    const kepala = (g.columns[0] || '').trim();
    const awalan = kepala && !/^(jenis|nama|layanan|servis|item|pekerjaan)\b/i.test(kepala) ? kepala : '';
    const kolom = g.columns.findIndex((c) => KOLOM_HARGA.test(c));
    return g.rows
      .filter((r) => r[0]?.trim())
      .map((r) => {
        const label = (r[kolom > 0 ? kolom : g.columns.length - 1] || '').trim();
        const [price, max] = bacaHarga(label);
        const nama = r[0].trim();
        return { id: g.id, kategori: g.tab || g.title, name: awalan && !polos(nama).includes(polos(awalan)) ? `${awalan} ${nama}` : nama, price, max, label };
      });
  });
  // Baris "Hubungi admin" tidak dipakai kalau item tambahan sudah punya harganya.
  return [...web.filter((w) => w.price || !tambahan.some((t) => polos(t.name) === polos(w.name))), ...tambahan];
}

/** Tabel harga yang berhubungan dengan jenis servis di tiket, dari yang paling dekat. */
const DEKAT: [RegExp, string[], string][] = [
  [/mouse/i, ['mouse', 'switch', 'encoder'], 'Mouse'],
  [/keyboard/i, ['keyboard'], 'Keyboard'],
  [/joystick|controller|stik/i, ['joystick'], 'Joystick'],
  [/rakit/i, ['rakit', 'laptop', 'instal'], 'Laptop & PC'],
  [/laptop|pc|komputer/i, ['laptop', 'rakit', 'instal'], 'Laptop & PC'],
  [/instal|game|aplikasi/i, ['instal', 'laptop'], 'Laptop & PC'],
];

export function urutkanUntuk(list: ItemHarga[], kategoriTiket: string): { list: ItemHarga[]; dekat: number } {
  const d = DEKAT.find(([re]) => re.test(kategoriTiket));
  const skor = (i: ItemHarga) => {
    if (i.id === 'lain') return i.kategori === d?.[2] ? 10 : i.kategori === 'Umum' ? 11 : 99;
    const k = d ? d[1].indexOf(i.id) : -1;
    // Tabel buatan sendiri dikenali dari namanya.
    return k >= 0 ? k : d?.[0].test(i.kategori) ? 9 : 50;
  };
  const isi = list.map((i, n) => ({ i, n, s: skor(i) })).sort((a, b) => a.s - b.s || a.n - b.n);
  return { list: isi.map((x) => x.i), dekat: isi.filter((x) => x.s < 50).length };
}

/** Kata di form pelanggan → baris harga yang cocok. */
const HINTS: [RegExp, RegExp][] = [
  [/scroll|encoder/i, /perbaikan scroll/i],
  [/\b(2|dua)\s*(switch|tombol|klik)/i, /2 tombol/i],
  [/double|klik|switch|tombol/i, /1 tombol|perbaikan tombol/i],
  [/clean|kotor|panas|pasta|debu/i, /clean/i],
  [/baterai|batre|battery/i, /baterai/i],
  [/\bled\b|lampu/i, /\bled\b/i],
  [/\b(2|dua)\s*analog/i, /2 analog/i],
  [/analog|drift/i, /1 analog/i],
  [/\bram\b/i, /\bram\b/i],
  [/\bssd\b/i, /\bssd\b/i],
  [/windows|instal ulang/i, /windows$/i],
  [/\blcd\b|layar/i, /\blcd\b/i],
  [/kipas|fan\b/i, /kipas/i],
  [/speaker|suara/i, /speaker/i],
  [/charger|\bdc\b|port/i, /charger/i],
  [/wi-?fi/i, /wi-?fi/i],
  [/engsel|casing/i, /engsel/i],
  [/backup|pindah/i, /backup/i],
];

/** Saran untuk satu tiket: yang cocok dengan isi form, atau tarif utama perangkatnya kalau tidak ada yang cocok. */
export function saranHarga(list: ItemHarga[], dekat: number, t: { kendala: string; catatan: string; metode: string }): ItemHarga[] {
  const teks = `${t.kendala} ${t.catatan}`;
  const pool = list.slice(0, dekat).filter((p) => !['switch', 'encoder'].includes(p.id));
  const kena = new Set<ItemHarga>();
  let sisa = teks;
  for (const [a, b] of HINTS) {
    if (!a.test(sisa)) continue;
    const p = pool.find((x) => b.test(x.name));
    if (p) {
      kena.add(p);
      if (/2|dua/.test(a.source)) sisa = sisa.replace(a, ' '); // "2 switch" tidak ikut menyarankan "1 tombol"
    }
  }
  const utama = kena.size ? [...kena] : pool.filter((p) => p.id === pool[0]?.id && !/bongkar/i.test(p.name)).slice(0, 6);
  const bongkar = pool.find((p) => /bongkar/i.test(p.name));
  const antar = /^jasa antar/i.test(t.metode.trim()) && list.find((p) => /antar/i.test(p.name));
  return Array.from(new Set([...utama, bongkar, antar || undefined].filter(Boolean) as ItemHarga[]));
}

/** Harga website untuk item yang sudah ada di invoice, dicari dari namanya. */
export function hargaWeb(list: ItemHarga[], nama: string): ItemHarga | undefined {
  const n = polos(nama);
  return n ? list.find((i) => i.label && polos(i.name) === n) : undefined;
}
