import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { SITE_URL } from '@/lib/format';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services, products, articles } = await getContent();
  const now = new Date();
  const fixed = ['', '/layanan', '/harga', '/toko', '/cara-pesan', '/artikel', '/tentang', '/kontak'].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...fixed,
    ...services.map((s) => ({ url: `${SITE_URL}/layanan/${s.slug}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...products.map((p) => ({ url: `${SITE_URL}/toko/${p.slug}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...articles.filter((a) => a.published).map((a) => ({ url: `${SITE_URL}/artikel/${a.slug}`, lastModified: new Date(a.date), changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
