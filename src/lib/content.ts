import 'server-only';
import { unstable_cache } from 'next/cache';
import { defaultContent } from '@/content/defaults';
import type { SiteContent } from '@/content/types';
import { sheetsConfigured, sheetsGet } from './sheets';

export const CMS_TAG = 'cms';

/**
 * Jangan pakai cache: 'no-store' di sini: Next.js menolaknya di halaman statis, akibatnya website selalu memakai isi bawaan.
 * Parameter t membuat setiap pembacaan benar-benar baru; penyimpanannya diatur unstable_cache di bawah.
 */
const cached = unstable_cache(
  () => sheetsGet<Partial<SiteContent>>('cms', { t: String(Date.now()) }, { next: { revalidate: 300 } }),
  ['cms-content-v2'],
  { revalidate: 300, tags: [CMS_TAG] },
);

async function loadFromSheets(): Promise<Partial<SiteContent>> {
  if (!sheetsConfigured()) return {};
  try {
    return await cached();
  } catch (err) {
    console.error('[cms] gagal membaca Google Sheets, memakai konten bawaan:', err);
    return {};
  }
}

// Alamat toko lama yang mungkin masih tersimpan di Google Sheets, diganti ke toko yang benar.
const OLD_SHOP = /^https?:\/\/(www\.)?tokopedia\.com\/mdfkingpc\/?$/i;
const fixShop = (url: string) => (OLD_SHOP.test(url || '') ? defaultContent.settings.tokopediaUrl : url);

// Item invoice lama yang harganya sekarang diambil dari daftar harga website.
const PINDAH = new Set([
  'Perbaikan 1 tombol', 'Perbaikan 2 tombol', 'Perbaikan scroll', 'Encoder Standard', 'Encoder TTC Gold', 'Switch Omron Japan', 'Switch Kailh Samurai', 'Switch HCNHK',
  'Ganti switch (per tombol)', 'Ganti switch 10+ (per tombol)', 'Perbaikan LED', 'Ganti 1 analog', 'Ganti 2 analog', 'Perbaikan tombol', 'Cleaning + thermal paste',
  'Jasa pemasangan RAM', 'Jasa pemasangan SSD (Windows + Office)', 'Backup / pemindahan data', 'Bongkar pasang', 'Pengecekan / kerusakan lainnya',
]);

export function mergeContent(remote: Partial<SiteContent>): SiteContent {
  const settings = { ...defaultContent.settings, ...(remote.settings || {}) };
  return {
    settings: { ...settings, tokopediaUrl: fixShop(settings.tokopediaUrl) },
    services: remote.services?.length ? remote.services : defaultContent.services,
    prices: remote.prices?.length ? remote.prices : defaultContent.prices,
    products: (remote.products?.length ? remote.products : defaultContent.products).map((p) => ({ ...p, tokopediaUrl: fixShop(p.tokopediaUrl) })),
    articles: remote.articles?.length ? remote.articles : defaultContent.articles,
    presets: (remote.presets?.length ? remote.presets : defaultContent.presets).filter((p) => !PINDAH.has(p.name)),
  };
}

export async function getContent(): Promise<SiteContent> {
  return mergeContent(await loadFromSheets());
}

/** Untuk admin: selalu ambil data terbaru tanpa cache. */
export async function getContentFresh(): Promise<{ content: SiteContent; stored: string[] }> {
  if (!sheetsConfigured()) return { content: defaultContent, stored: [] };
  return withStored(await sheetsGet<Partial<SiteContent>>('cms', {}, { cache: 'no-store' }));
}

export function withStored(remote: Partial<SiteContent>): { content: SiteContent; stored: string[] } {
  const stored = Object.entries(remote)
    .filter(([, v]) => (Array.isArray(v) ? v.length > 0 : Boolean(v)))
    .map(([k]) => k);
  return { content: mergeContent(remote), stored };
}
