import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { SITE_URL } from '@/lib/format';
import { productReady } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings, services, products, articles } = await getContent();
  const fixed = ['', '/layanan', '/harga', '/toko', '/cara-pesan', '/artikel', '/tentang', '/kontak'].map((p) => ({
    url: `${SITE_URL}${p || '/'}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...fixed,
    ...services.map((s) => ({ url: `${SITE_URL}/layanan/${s.slug}`, changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...products.filter((p) => productReady(p, settings)).map((p) => ({ url: `${SITE_URL}/toko/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...articles.filter((a) => a.published).map((a) => ({ url: `${SITE_URL}/artikel/${a.slug}`, lastModified: new Date(a.date), changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
