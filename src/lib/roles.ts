/** Role dan hak akses admin. Aman dipakai di server, middleware, dan browser. */
export const ROLES = {
  super: { label: 'Super admin', desc: 'Semua menu, akun, dan persentase bagi hasil' },
  finance: { label: 'Finance', desc: 'Tiket, invoice, cashflow, pengeluaran, dan transfer' },
  teknisi: { label: 'Teknisi', desc: 'Tiket, invoice, biaya servis, dan pendapatan sendiri' },
  website: { label: 'Admin website', desc: 'Konten, produk, artikel, promo, dan testimoni' },
} as const;
export type Role = keyof typeof ROLES;

export type Akses = 'tiket' | 'keuangan' | 'konten' | 'akun';
const IZIN: Record<Akses, Role[]> = {
  tiket: ['super', 'finance', 'teknisi'],
  keuangan: ['super', 'finance'],
  konten: ['super', 'website'],
  akun: ['super'],
};

export interface Me {
  user: string;
  nama: string;
  peran: Role[];
}

export const boleh = (peran: Role[], akses: Akses) => IZIN[akses].some((r) => peran.includes(r));
export const isRole = (r: unknown): r is Role => typeof r === 'string' && r in ROLES;

/** Halaman yang butuh izin. Halaman lain di /admin boleh dibuka semua yang sudah masuk. */
export const HALAMAN: [string, Akses][] = [
  ['/admin/tiket', 'tiket'],
  ['/admin/invoice', 'tiket'],
  ['/admin/keuangan', 'keuangan'],
  ['/admin/konten', 'konten'],
  ['/admin/akun', 'akun'],
];
