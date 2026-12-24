import type { Article, Service } from '@/content/types';

// Kategori artikel -> slug layanan. Dipakai untuk saling menautkan artikel dan halaman layanan.
const SERVICE_BY_CATEGORY: Record<string, string> = {
  mouse: 'servis-mouse',
  keyboard: 'servis-keyboard',
  joystick: 'servis-joystick',
  laptop: 'servis-laptop',
  pc: 'upgrade-rakit-pc',
  tips: 'instal-aplikasi',
};

export function serviceForArticle(a: Article, services: Service[]): Service | undefined {
  return services.find((s) => s.slug === SERVICE_BY_CATEGORY[a.category.toLowerCase()]) || services[0];
}

export function articlesForService(s: Service, articles: Article[]): Article[] {
  return articles
    .filter((a) => a.published && SERVICE_BY_CATEGORY[a.category.toLowerCase()] === s.slug)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
}
