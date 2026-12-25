import 'server-only';
import { unstable_cache } from 'next/cache';
import { defaultContent } from '@/content/defaults';
import type { SiteContent } from '@/content/types';
import { sheetsConfigured, sheetsGet } from './sheets';

export const CMS_TAG = 'cms';

async function loadFromSheets(): Promise<Partial<SiteContent>> {
  if (!sheetsConfigured()) return {};
  try {
    return await sheetsGet<Partial<SiteContent>>('cms', {}, { cache: 'no-store' });
  } catch (err) {
    console.error('[cms] gagal membaca Google Sheets, memakai konten bawaan:', err);
    return {};
  }
}

const cached = unstable_cache(loadFromSheets, ['cms-content-v1'], { revalidate: 300, tags: [CMS_TAG] });

// Alamat toko lama yang mungkin masih tersimpan di Google Sheets, diganti ke toko yang benar.
const OLD_SHOP = /^https?:\/\/(www\.)?tokopedia\.com\/mdfkingpc\/?$/i;
const fixShop = (url: string) => (OLD_SHOP.test(url || '') ? defaultContent.settings.tokopediaUrl : url);

export function mergeContent(remote: Partial<SiteContent>): SiteContent {
  const settings = { ...defaultContent.settings, ...(remote.settings || {}) };
  return {
    settings: { ...settings, tokopediaUrl: fixShop(settings.tokopediaUrl) },
    services: remote.services?.length ? remote.services : defaultContent.services,
    prices: remote.prices?.length ? remote.prices : defaultContent.prices,
    products: (remote.products?.length ? remote.products : defaultContent.products).map((p) => ({ ...p, tokopediaUrl: fixShop(p.tokopediaUrl) })),
    articles: remote.articles?.length ? remote.articles : defaultContent.articles,
    presets: remote.presets?.length ? remote.presets : defaultContent.presets,
  };
}

export async function getContent(): Promise<SiteContent> {
  return mergeContent(await cached());
}

/** Untuk admin: selalu ambil data terbaru tanpa cache. */
export async function getContentFresh(): Promise<{ content: SiteContent; stored: string[] }> {
  if (!sheetsConfigured()) return { content: defaultContent, stored: [] };
  const remote = await sheetsGet<Partial<SiteContent>>('cms', {}, { cache: 'no-store' });
  const stored = Object.entries(remote)
    .filter(([, v]) => (Array.isArray(v) ? v.length > 0 : Boolean(v)))
    .map(([k]) => k);
  return { content: mergeContent(remote), stored };
}
