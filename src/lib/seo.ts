import type { Metadata } from 'next';
import { defaultContent } from '@/content/defaults';
import type { Article, Product, Service, Settings } from '@/content/types';
import { SITE_URL, rupiah } from './format';
import { locationCoords } from './maps';

export const HOME_TITLE = 'Servis Mouse, Keyboard & Laptop Bandung | MDFKINGPC';
export const HOME_DESCRIPTION =
  'Servis mouse, keyboard, joystick, dan laptop di Bandung & Cimahi. Rakit PC dan instal game juga bisa. Cek kendala gratis, biaya jelas di awal.';

const abs = (u: string) => (u.startsWith('http') ? u : `${SITE_URL}${u}`);

/* ---------- Gambar saat link dibagikan (WhatsApp, Instagram, Facebook) ----------
   Kartu bermerek 1200x630 ada di public/og, dibuat untuk konten bawaan.
   Jika judul atau foto diganti lewat admin, kartu lama tidak cocok lagi, jadi foto barunya yang dipakai.
   Foto itu diperkecil lewat optimizer Next supaya di bawah 300KB. Di atas itu WhatsApp sering tidak menampilkannya. */
export interface ShareImage {
  url: string;
  width?: number;
  height?: number;
  type?: string;
}

const card = (key: string): ShareImage => ({ url: `${SITE_URL}/og/${key}.jpg`, width: 1200, height: 630, type: 'image/jpeg' });
const photo = (src: string): ShareImage => (src ? { url: `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=1200&q=70` } : card('beranda'));

export function serviceShare(s: Service): ShareImage {
  const d = defaultContent.services.find((x) => x.slug === s.slug);
  return d && d.image === s.image ? card(`layanan-${s.slug}`) : photo(s.image);
}
export function productShare(p: Product): ShareImage {
  const d = defaultContent.products.find((x) => x.slug === p.slug);
  return d && d.name === p.name && d.images[0] === p.images[0] ? card(`toko-${p.slug}`) : photo(p.images[0]);
}
export function articleShare(a: Article): ShareImage {
  const d = defaultContent.articles.find((x) => x.slug === a.slug);
  return d && d.title === a.title && d.image === a.image ? card(`artikel-${a.slug}`) : photo(a.image);
}

/** share: nama kartu di public/og (tanpa .jpg) atau hasil serviceShare/productShare/articleShare. */
export function pageMeta({ title, description, path, share = 'beranda' }: { title: string; description: string; path: string; share?: string | ShareImage }): Metadata {
  const url = `${SITE_URL}${path}`;
  const img = { ...(typeof share === 'string' ? card(share) : share), alt: title };
  return {
    // Judul panjang tampil tanpa nama brand supaya tidak terpotong di Google.
    title: `${title} | MDFKINGPC`.length > 62 ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: 'MDFKINGPC', locale: 'id_ID', type: 'website', images: [img] },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  };
}

/** Produk siap masuk Google hanya kalau punya link Tokopedia sendiri. Tanpa itu harga dan stoknya belum bisa dibeli langsung. */
export function productReady(p: Product, s: Settings): boolean {
  const url = (p.tokopediaUrl || '').trim().replace(/\/$/, '');
  if (!url || url === s.tokopediaUrl.replace(/\/$/, '')) return false;
  // tokopedia.com/namatoko adalah halaman toko; produk selalu punya satu bagian lagi di belakangnya.
  return !/^https?:\/\/(www\.)?tokopedia\.com\/[^/?#]+$/i.test(url);
}

/** Deskripsi produk: ringkasan, lalu harga dan cara beli selama masih muat di Google. */
export function productDescription(p: Product): string {
  const parts = [p.summary.trim(), `${rupiah(p.price)}, ${p.stock.toLowerCase()}.`, 'Beli di Tokopedia MDFKINGPC, dikirim dari Bandung.'];
  return parts.reduce((out, x) => (out && `${out} ${x}`.length > 160 ? out : `${out} ${x}`.trim()), '');
}

export function articleDescription(a: Article): string {
  const extra = `${a.excerpt.trim()} Panduan dari MDFKINGPC, servis di Bandung & Cimahi.`;
  return extra.length <= 160 ? extra : a.excerpt;
}

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** "Senin - Sabtu, 10.00 - 20.00" menjadi data jam buka untuk Google. Format lain dilewati. */
function openingHours(text: string) {
  const m = text.match(/^\s*([a-z]+)(?:\s*[-–]\s*([a-z]+))?\s*,\s*(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})/i);
  if (!m) return null;
  const idx = (d: string) => DAYS.findIndex((x) => x.toLowerCase() === d.toLowerCase());
  const a = idx(m[1]);
  const b = m[2] ? idx(m[2]) : a;
  if (a < 0 || b < a) return null;
  return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS_EN.slice(a, b + 1), opens: `${m[3].padStart(2, '0')}:${m[4]}`, closes: `${m[5].padStart(2, '0')}:${m[6]}` };
}

export const ORG_ID = `${SITE_URL}/#bisnis`;

export function localBusinessLd(s: Settings) {
  const sameAs = [`https://www.instagram.com/${s.instagram}`, s.tokopediaUrl].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'MDFKINGPC', url: `${SITE_URL}/`, inLanguage: 'id-ID', publisher: { '@id': ORG_ID } },
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'MDFKINGPC',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/logo.png`,
        email: s.email,
        telephone: `+${s.whatsapp}`,
        contactPoint: { '@type': 'ContactPoint', telephone: `+${s.whatsapp}`, contactType: 'customer service', areaServed: 'ID', availableLanguage: 'id' },
        sameAs,
      },
      ...s.locations.map((l, i) => {
        const c = locationCoords(l);
        const hours = openingHours(l.hours);
        return {
          '@type': 'ElectronicsStore',
          '@id': `${SITE_URL}/#lokasi-${i + 1}`,
          name: `MDFKINGPC ${l.name}`,
          parentOrganization: { '@id': ORG_ID },
          url: `${SITE_URL}/tentang`,
          image: card('beranda').url,
          telephone: `+${s.whatsapp}`,
          email: s.email,
          priceRange: 'Rp5.000 - Rp2.000.000+',
          address: { '@type': 'PostalAddress', streetAddress: l.address, addressLocality: /cimahi/i.test(l.name) ? 'Cimahi' : 'Bandung', addressRegion: 'Jawa Barat', postalCode: l.address.match(/\b\d{5}\b/)?.[0], addressCountry: 'ID' },
          ...(c ? { geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng } } : {}),
          ...(hours ? { openingHoursSpecification: hours } : {}),
          hasMap: l.mapsUrl,
          areaServed: ['Bandung', 'Cimahi'],
          sameAs,
        };
      }),
    ],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
