import type { Metadata } from 'next';
import type { Settings } from '@/content/types';
import { SITE_URL } from './format';

export function pageMeta({ title, description, path, image }: { title: string; description: string; path: string; image?: string }): Metadata {
  const url = `${SITE_URL}${path}`;
  const img = image ? (image.startsWith('http') ? image : `${SITE_URL}${image}`) : `${SITE_URL}/img/hero.jpg`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: 'MDFKINGPC', locale: 'id_ID', type: 'website', images: [{ url: img }] },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  };
}

export function localBusinessLd(s: Settings) {
  return {
    '@context': 'https://schema.org',
    '@graph': s.locations.map((l, i) => ({
      '@type': 'ElectronicsStore',
      '@id': `${SITE_URL}/#lokasi-${i + 1}`,
      name: `MDFKINGPC ${l.name}`,
      url: SITE_URL,
      image: `${SITE_URL}/logo.png`,
      telephone: `+${s.whatsapp}`,
      email: s.email,
      priceRange: 'Rp',
      address: { '@type': 'PostalAddress', streetAddress: l.address, addressLocality: /cimahi/i.test(l.name) ? 'Cimahi' : 'Bandung', addressRegion: 'Jawa Barat', addressCountry: 'ID' },
      hasMap: l.mapsUrl,
      areaServed: ['Bandung', 'Cimahi', 'Indonesia'],
      sameAs: [`https://instagram.com/${s.instagram}`, s.tokopediaUrl],
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
