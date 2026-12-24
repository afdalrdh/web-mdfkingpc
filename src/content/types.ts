// Struktur konten website. Semua bisa diubah dari /admin/konten.

export interface Faq {
  q: string;
  a: string;
}

export interface Location {
  name: string; // "Bandung - Kopo"
  address: string;
  mapsUrl: string;
  coords?: string; // "-6.93997, 107.58957" - titik tengah peta
  hours: string;
}

/** Slide banner beranda. badge kosong = slide biasa tanpa angka promo. */
export interface Promo {
  active: boolean;
  badge: string; // "30%"
  title: string;
  text: string;
  button: string;
  image: string;
  message: string; // pesan WhatsApp yang terisi otomatis
}

export interface Testimonial {
  name: string;
  service: string;
  quote: string;
}

export interface Settings {
  brand: string;
  tagline: string;
  whatsapp: string; // format 62xxxxxxxx
  whatsappDisplay: string; // 0812-2161-1651
  instagram: string; // tanpa @
  email: string;
  tokopediaUrl: string;
  locations: Location[];
  heroTitle: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  ctaTitle: string;
  ctaText: string;
  promos: Promo[];
  ratingValue: string; // "4,9"
  ratingCount: number;
  reviewCount: number;
  soldCount: number;
  ratingStars: string; // jumlah bintang 5, 4, 3, 2, 1: "348, 19, 8, 4, 1"
  testimonials: Testimonial[];
  homeFaqs: Faq[];
  aboutTitle: string;
  aboutText: string;
  aboutPoints: string[];
  orderFormUrl: string;
}

export interface ServiceIssue {
  title: string;
  desc: string;
  fix: string;
  price: string;
}

export interface CaseStudy {
  title: string;
  desc: string;
  image: string;
  rows: { label: string; amount: string }[];
}

export interface PcBuild {
  tier: string; // "Low", "Mid", "High"
  title: string;
  price: string; // kisaran total komponen
  target: string;
  specs: { label: string; value: string }[];
  note: string;
}

export interface Service {
  slug: string;
  name: string; // "Servis Mouse"
  cardTitle: string; // judul di kartu
  priceFrom: string; // "Rp45.000"
  priceUnit: string; // "" atau "/ tombol"
  image: string;
  cardImage: string;
  summary: string; // 1 kalimat untuk kartu
  heroTitle: string;
  heroText: string;
  metaTitle: string;
  metaDescription: string;
  scopeLabel: string; // "Standar & Gaming"
  issuesTitle: string;
  issues: ServiceIssue[];
  priceGroupIds: string[]; // id grup harga yang ditampilkan
  processTitle: string;
  brands: string[];
  caseStudy?: CaseStudy | null;
  faqs: Faq[];
  buildsNote?: string; // catatan di bawah rekomendasi rakitan
  builds?: PcBuild[]; // khusus halaman rakit PC
  ctaTitle: string;
  showOnHome: boolean;
}

export interface PriceGroup {
  id: string;
  tab: string; // label tab: "Mouse"
  title: string; // "Tarif Servis Mouse"
  note: string;
  columns: string[];
  rows: string[][];
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  price: number;
  priceStrike: number;
  stock: 'Ready stock' | 'Pre-order' | 'Habis';
  images: string[];
  summary: string;
  highlights: string[];
  specs: { label: string; value: string }[];
  description: string;
  suitableFor: string[];
  tokopediaUrl: string;
  featured: boolean;
}

export interface Article {
  slug: string;
  title: string;
  category: string;
  image: string;
  excerpt: string;
  date: string; // YYYY-MM-DD
  body: string; // teks sederhana: "## Judul", "- poin", paragraf
  published: boolean;
}

export interface InvoicePreset {
  category: string; // Mouse / Keyboard / ...
  name: string;
  price: number;
}

export interface SiteContent {
  settings: Settings;
  services: Service[];
  prices: PriceGroup[];
  products: Product[];
  articles: Article[];
  presets: InvoicePreset[];
}

export type CollectionKey = keyof SiteContent;
