import type { CollectionKey } from '@/content/types';

export type FieldType = 'text' | 'textarea' | 'markdown' | 'number' | 'image' | 'images' | 'strings' | 'select' | 'bool' | 'pairs' | 'objects' | 'table' | 'slug' | 'date' | 'multiselect';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  help?: string;
  options?: string[];
  optionsFrom?: 'priceGroups';
  fields?: Field[]; // untuk objects
  pairLabels?: [string, string];
  pairKeys?: [string, string];
  half?: boolean;
  slugFrom?: string;
  optional?: boolean; // objek boleh kosong (caseStudy)
}

export interface CollectionDef {
  key: CollectionKey;
  label: string;
  desc: string;
  single?: boolean;
  titleKey?: string;
  subtitle?: (item: any) => string;
  imageKey?: (item: any) => string | undefined;
  previewPath?: (item: any) => string;
  blank?: () => any;
  fields: Field[];
}

export const COLLECTIONS: CollectionDef[] = [
  {
    key: 'products',
    label: 'Produk',
    desc: 'Produk di halaman Toko. Tombol beli mengarah ke link Tokopedia.',
    titleKey: 'name',
    subtitle: (p) => `${p.category} · Rp${Number(p.price || 0).toLocaleString('id-ID')} · ${p.stock}`,
    imageKey: (p) => p.images?.[0],
    previewPath: (p) => `/toko/${p.slug}`,
    blank: () => ({
      slug: '',
      name: 'Produk baru',
      category: 'PC Rakitan',
      price: 0,
      priceStrike: 0,
      stock: 'Ready stock',
      images: [],
      summary: '',
      highlights: [],
      specs: [],
      description: '',
      suitableFor: [],
      tokopediaUrl: '',
      featured: false,
    }),
    fields: [
      { key: 'name', label: 'Nama produk', type: 'text' },
      { key: 'slug', label: 'Slug URL', type: 'slug', slugFrom: 'name', help: 'Alamat halaman: /toko/slug. Otomatis dari nama.' },
      { key: 'category', label: 'Kategori', type: 'select', options: ['PC Rakitan', 'Keyboard', 'Keycaps', 'Switch', 'Mouse', 'Upgrade', 'Aksesoris'], half: true },
      { key: 'stock', label: 'Stok', type: 'select', options: ['Ready stock', 'Pre-order', 'Habis'], half: true },
      { key: 'price', label: 'Harga (Rp)', type: 'number', half: true },
      { key: 'priceStrike', label: 'Harga coret (opsional)', type: 'number', half: true },
      { key: 'tokopediaUrl', label: 'Link Tokopedia', type: 'text', help: 'Kosongkan untuk memakai link toko Tokopedia utama.' },
      { key: 'featured', label: 'Tampilkan di beranda (produk pilihan)', type: 'bool' },
      { key: 'images', label: 'Foto produk', type: 'images', help: 'Foto pertama menjadi foto utama. Maks 8 foto.' },
      { key: 'summary', label: 'Ringkasan', type: 'textarea' },
      { key: 'highlights', label: 'Keunggulan (poin centang)', type: 'strings' },
      { key: 'specs', label: 'Spesifikasi', type: 'pairs', pairLabels: ['Nama', 'Nilai'], pairKeys: ['label', 'value'] },
      { key: 'suitableFor', label: 'Cocok untuk', type: 'strings' },
      { key: 'description', label: 'Deskripsi tambahan', type: 'textarea' },
    ],
  },
  {
    key: 'services',
    label: 'Layanan',
    desc: 'Halaman detail layanan (/layanan/...). Penting untuk SEO.',
    titleKey: 'name',
    subtitle: (s) => `${s.priceFrom} ${s.priceUnit || ''} · ${s.showOnHome ? 'tampil di beranda' : 'tidak di beranda'}`,
    imageKey: (s) => s.image,
    previewPath: (s) => `/layanan/${s.slug}`,
    blank: () => ({
      slug: '',
      name: 'Layanan baru',
      cardTitle: '',
      priceFrom: 'Tanya admin',
      priceUnit: '',
      image: '',
      cardImage: '',
      summary: '',
      heroTitle: '',
      heroText: '',
      metaTitle: '',
      metaDescription: '',
      scopeLabel: '',
      issuesTitle: 'Masalah yang bisa kami perbaiki',
      issues: [],
      priceGroupIds: [],
      processTitle: 'Bagaimana kami menangani perangkat Anda',
      brands: [],
      caseStudy: null,
      faqs: [],
      ctaTitle: 'Cek gratis dulu',
      showOnHome: false,
    }),
    fields: [
      { key: 'name', label: 'Nama layanan', type: 'text', half: true },
      { key: 'cardTitle', label: 'Judul di kartu beranda', type: 'text', half: true },
      { key: 'slug', label: 'Slug URL', type: 'slug', slugFrom: 'name' },
      { key: 'priceFrom', label: 'Harga mulai', type: 'text', half: true, help: 'mis. Rp45.000 atau "Tanya admin"' },
      { key: 'priceUnit', label: 'Satuan harga', type: 'text', half: true, help: 'mis. / tombol (opsional)' },
      { key: 'scopeLabel', label: 'Cakupan', type: 'text', half: true, help: 'mis. Standar & gaming' },
      { key: 'showOnHome', label: 'Tampilkan di beranda', type: 'bool', half: true },
      { key: 'summary', label: 'Ringkasan kartu', type: 'text' },
      { key: 'image', label: 'Foto utama halaman', type: 'image', half: true },
      { key: 'cardImage', label: 'Foto kartu beranda', type: 'image', half: true },
      { key: 'heroTitle', label: 'Judul halaman (H1)', type: 'text' },
      { key: 'heroText', label: 'Paragraf pembuka', type: 'textarea' },
      { key: 'metaTitle', label: 'Judul SEO (tab browser & Google)', type: 'text', help: 'Ideal 50-60 karakter.' },
      { key: 'metaDescription', label: 'Deskripsi SEO', type: 'textarea', help: 'Ideal 140-160 karakter.' },
      { key: 'issuesTitle', label: 'Judul bagian masalah', type: 'text' },
      {
        key: 'issues',
        label: 'Daftar masalah',
        type: 'objects',
        fields: [
          { key: 'title', label: 'Masalah', type: 'text' },
          { key: 'desc', label: 'Penjelasan', type: 'text' },
          { key: 'fix', label: 'Solusi', type: 'text', half: true },
          { key: 'price', label: 'Harga', type: 'text', half: true },
        ],
      },
      { key: 'priceGroupIds', label: 'Tabel harga yang ditampilkan', type: 'multiselect', optionsFrom: 'priceGroups' },
      { key: 'processTitle', label: 'Judul bagian proses', type: 'text' },
      { key: 'brands', label: 'Merek yang pernah ditangani', type: 'strings' },
      {
        key: 'caseStudy',
        label: 'Contoh pengerjaan (opsional)',
        type: 'objects',
        optional: true,
        fields: [
          { key: 'title', label: 'Judul', type: 'text' },
          { key: 'desc', label: 'Cerita singkat', type: 'textarea' },
          { key: 'image', label: 'Foto', type: 'image' },
          { key: 'rows', label: 'Rincian biaya', type: 'pairs', pairLabels: ['Rincian', 'Jumlah'], pairKeys: ['label', 'amount'] },
        ],
      },
      { key: 'faqs', label: 'FAQ', type: 'pairs', pairLabels: ['Pertanyaan', 'Jawaban'], pairKeys: ['q', 'a'] },
      { key: 'ctaTitle', label: 'Judul ajakan di bawah', type: 'text' },
    ],
  },
  {
    key: 'prices',
    label: 'Daftar harga',
    desc: 'Tabel harga di beranda, halaman Harga, dan halaman layanan.',
    titleKey: 'title',
    subtitle: (g) => `Tab: ${g.tab} · ${g.rows?.length || 0} baris`,
    previewPath: () => '/harga',
    blank: () => ({ id: '', tab: 'Baru', title: 'Tarif baru', note: '', columns: ['Jenis servis', 'Harga'], rows: [['', '']] }),
    fields: [
      { key: 'title', label: 'Judul tabel', type: 'text', half: true },
      { key: 'tab', label: 'Label tab', type: 'text', half: true },
      { key: 'id', label: 'ID (dipakai di layanan)', type: 'slug', slugFrom: 'tab' },
      { key: 'rows', label: 'Isi tabel', type: 'table' },
      { key: 'note', label: 'Catatan di bawah tabel', type: 'text' },
    ],
  },
  {
    key: 'articles',
    label: 'Artikel',
    desc: 'Artikel panduan untuk SEO. Tulis dengan format sederhana.',
    titleKey: 'title',
    subtitle: (a) => `${a.category} · ${a.date} · ${a.published ? 'Terbit' : 'Draf'}`,
    imageKey: (a) => a.image,
    previewPath: (a) => `/artikel/${a.slug}`,
    blank: () => ({ slug: '', title: 'Artikel baru', category: 'Mouse', image: '', excerpt: '', date: new Date().toISOString().slice(0, 10), body: '', published: false }),
    fields: [
      { key: 'title', label: 'Judul', type: 'text' },
      { key: 'slug', label: 'Slug URL', type: 'slug', slugFrom: 'title' },
      { key: 'category', label: 'Kategori', type: 'select', options: ['Mouse', 'Keyboard', 'Joystick', 'Laptop', 'PC', 'Tips'], half: true },
      { key: 'date', label: 'Tanggal', type: 'date', half: true },
      { key: 'published', label: 'Terbitkan', type: 'bool' },
      { key: 'image', label: 'Foto sampul', type: 'image' },
      { key: 'excerpt', label: 'Ringkasan (tampil di kartu & Google)', type: 'textarea' },
      { key: 'body', label: 'Isi artikel', type: 'markdown', help: 'Baris "## Judul" untuk subjudul, "- " untuk poin, "1. " untuk nomor, **tebal**, [teks](https://link). Pisahkan paragraf dengan baris kosong.' },
    ],
  },
  {
    key: 'presets',
    label: 'Item invoice cepat',
    desc: 'Tombol "Tambah cepat" di halaman invoice.',
    titleKey: 'name',
    subtitle: (p) => `${p.category} · Rp${Number(p.price || 0).toLocaleString('id-ID')}`,
    blank: () => ({ category: 'Umum', name: 'Item baru', price: 0 }),
    fields: [
      { key: 'name', label: 'Nama item', type: 'text' },
      { key: 'category', label: 'Kategori', type: 'select', options: ['Mouse', 'Keyboard', 'Joystick', 'Laptop & PC', 'Umum'], half: true },
      { key: 'price', label: 'Harga (Rp)', type: 'number', half: true },
    ],
  },
  {
    key: 'settings',
    label: 'Pengaturan umum',
    desc: 'Kontak, lokasi, teks beranda, FAQ beranda, dan halaman Tentang.',
    single: true,
    previewPath: () => '/',
    fields: [
      { key: 'whatsapp', label: 'Nomor WhatsApp (format 62...)', type: 'text', half: true },
      { key: 'whatsappDisplay', label: 'Nomor WhatsApp (tampilan)', type: 'text', half: true },
      { key: 'instagram', label: 'Instagram (tanpa @)', type: 'text', half: true },
      { key: 'email', label: 'Email', type: 'text', half: true },
      { key: 'tokopediaUrl', label: 'Link toko Tokopedia', type: 'text' },
      { key: 'orderFormUrl', label: 'Link Google Form pemesanan', type: 'text' },
      {
        key: 'locations',
        label: 'Lokasi workshop',
        type: 'objects',
        fields: [
          { key: 'name', label: 'Nama', type: 'text', half: true },
          { key: 'hours', label: 'Jam buka', type: 'text', half: true },
          { key: 'address', label: 'Alamat', type: 'text' },
          { key: 'mapsUrl', label: 'Link Google Maps', type: 'text' },
        ],
      },
      { key: 'heroPill', label: 'Beranda: label kecil di atas judul', type: 'text' },
      { key: 'heroTitle', label: 'Beranda: judul baris 1', type: 'text', half: true },
      { key: 'heroTitleAccent', label: 'Beranda: judul baris 2 (merah)', type: 'text', half: true },
      { key: 'heroSubtitle', label: 'Beranda: paragraf', type: 'textarea' },
      { key: 'promoNote', label: 'Catatan promo di bawah tabel harga', type: 'text' },
      { key: 'homeFaqs', label: 'FAQ beranda', type: 'pairs', pairLabels: ['Pertanyaan', 'Jawaban'], pairKeys: ['q', 'a'] },
      { key: 'ctaTitle', label: 'Ajakan: judul', type: 'text', half: true },
      { key: 'ctaText', label: 'Ajakan: teks', type: 'text', half: true },
      { key: 'aboutTitle', label: 'Tentang: judul', type: 'text' },
      { key: 'aboutText', label: 'Tentang: paragraf', type: 'textarea' },
      { key: 'aboutPoints', label: 'Tentang: poin', type: 'strings' },
    ],
  },
];
