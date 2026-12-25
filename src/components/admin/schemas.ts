import type { ComponentType } from 'react';
import { BookOpen01 as BookOpen, Phone as Contact, HelpCircle, Home02 as Home, Image01 as ImageIcon, Receipt as ReceiptText, Star01 as Star, ShoppingBag01 as Store, Tag01 as Tags, Tool01 as Wrench } from '@untitledui/icons';
import type { CollectionKey } from '@/content/types';

export type FieldType = 'text' | 'textarea' | 'markdown' | 'number' | 'image' | 'images' | 'strings' | 'select' | 'bool' | 'pairs' | 'objects' | 'table' | 'slug' | 'date' | 'multiselect' | 'whatsapp' | 'stars';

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
  max?: number; // panjang ideal, tampil sebagai penghitung huruf
  placeholder?: string;
  addLabel?: string; // teks tombol tambah untuk daftar
  slugFrom?: string;
  optional?: boolean; // objek boleh kosong (caseStudy)
}

export interface FieldGroup {
  title: string;
  help?: string;
  advanced?: boolean; // tertutup saat dibuka, jarang diubah
  fields: Field[];
}

/** Kolom yang bisa diubah langsung dari daftar, tanpa membuka item. */
export type QuickKey = 'price' | 'stock' | 'featured' | 'published' | 'priceFrom' | 'showOnHome';

/** Satu menu di admin. Beberapa menu bisa menyimpan ke data yang sama (mis. semua bagian Pengaturan). */
export interface SectionDef {
  id: string;
  key: CollectionKey;
  label: string;
  desc: string;
  where: string; // di mana isinya tampil
  menu: 'Beranda & info' | 'Jualan & servis' | 'Invoice';
  icon: ComponentType<{ className?: string }>;
  noun?: string; // "produk" untuk tombol "Tambah produk"
  single?: boolean;
  titleKey?: string;
  subtitle?: (item: any) => string;
  imageKey?: (item: any) => string | undefined;
  previewPath?: (item: any) => string;
  filterKey?: string;
  quick?: QuickKey[];
  blank?: () => any;
  groups: FieldGroup[];
}

export const MENUS: SectionDef['menu'][] = ['Beranda & info', 'Jualan & servis', 'Invoice'];

export const SECTIONS: SectionDef[] = [
  {
    id: 'banner',
    key: 'settings',
    label: 'Banner & promo',
    desc: 'Foto besar yang bergantian di paling atas beranda.',
    where: 'Beranda, paling atas',
    menu: 'Beranda & info',
    icon: ImageIcon,
    single: true,
    previewPath: () => '/',
    groups: [
      {
        title: 'Slide banner',
        fields: [
          {
            key: 'promos',
            label: 'Slide banner',
            type: 'objects',
            addLabel: 'Tambah slide',
            help: 'Slide pertama tampil lebih dulu. Matikan "Tampilkan" saat promo berakhir.',
            fields: [
              { key: 'active', label: 'Tampilkan', type: 'bool' },
              { key: 'badge', label: 'Angka promo (boleh kosong)', type: 'text', half: true, help: 'mis. 30% atau Rp20.000' },
              { key: 'button', label: 'Teks tombol', type: 'text', half: true },
              { key: 'title', label: 'Judul', type: 'text' },
              { key: 'text', label: 'Keterangan', type: 'text' },
              { key: 'image', label: 'Foto', type: 'image' },
              { key: 'message', label: 'Pesan WhatsApp otomatis', type: 'text' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'beranda',
    key: 'settings',
    label: 'Teks beranda',
    desc: 'Judul utama dan ajakan chat di beranda.',
    where: 'Beranda',
    menu: 'Beranda & info',
    icon: Home,
    single: true,
    previewPath: () => '/',
    groups: [
      {
        title: 'Judul utama',
        fields: [
          { key: 'heroTitle', label: 'Judul baris 1', type: 'text', half: true },
          { key: 'heroTitleAccent', label: 'Judul baris 2', type: 'text', half: true },
          { key: 'heroSubtitle', label: 'Kalimat di bawah judul', type: 'textarea' },
        ],
      },
      {
        title: 'Ajakan di bagian bawah',
        fields: [
          { key: 'ctaTitle', label: 'Judul ajakan', type: 'text', half: true },
          { key: 'ctaText', label: 'Kalimat ajakan', type: 'text', half: true },
        ],
      },
    ],
  },
  {
    id: 'testimoni',
    key: 'settings',
    label: 'Testimoni',
    desc: 'Ulasan pelanggan dan angka rating dari Tokopedia.',
    where: 'Beranda, bagian Kata pelanggan',
    menu: 'Beranda & info',
    icon: Star,
    single: true,
    previewPath: () => '/#ulasan',
    groups: [
      {
        title: 'Ulasan pelanggan',
        fields: [
          {
            key: 'testimonials',
            label: 'Ulasan pelanggan',
            type: 'objects',
            addLabel: 'Tambah ulasan',
            help: 'Salin persis dari ulasan asli. Dua testimoni pertama yang tampil.',
            fields: [
              { key: 'name', label: 'Nama', type: 'text', half: true },
              { key: 'service', label: 'Servis / produk', type: 'text', half: true },
              { key: 'quote', label: 'Isi ulasan', type: 'textarea' },
            ],
          },
        ],
      },
      {
        title: 'Angka dari Tokopedia',
        help: 'Salin dari halaman ulasan toko Anda.',
        fields: [
          { key: 'ratingValue', label: 'Rating', type: 'text', half: true },
          { key: 'ratingCount', label: 'Jumlah rating', type: 'number', half: true },
          { key: 'reviewCount', label: 'Jumlah ulasan', type: 'number', half: true },
          { key: 'soldCount', label: 'Produk terjual', type: 'number', half: true },
          { key: 'ratingStars', label: 'Jumlah per bintang', type: 'stars' },
        ],
      },
    ],
  },
  {
    id: 'kontak',
    key: 'settings',
    label: 'Kontak & lokasi',
    desc: 'WhatsApp, Instagram, alamat, dan jam buka.',
    where: 'Semua halaman dan halaman Tentang Kami',
    menu: 'Beranda & info',
    icon: Contact,
    single: true,
    previewPath: () => '/tentang#lokasi',
    groups: [
      {
        title: 'Kontak',
        fields: [
          { key: 'whatsapp', label: 'Nomor WhatsApp admin', type: 'whatsapp', half: true, help: 'Dipakai semua tombol chat di website.' },
          { key: 'instagram', label: 'Instagram (tanpa @)', type: 'text', half: true },
          { key: 'email', label: 'Email', type: 'text', half: true },
          { key: 'tokopediaUrl', label: 'Link toko Tokopedia', type: 'text' },
          { key: 'orderFormUrl', label: 'Link Google Form pemesanan', type: 'text' },
        ],
      },
      {
        title: 'Lokasi workshop',
        fields: [
          {
            key: 'locations',
            label: 'Lokasi workshop',
            type: 'objects',
            addLabel: 'Tambah lokasi',
            fields: [
              { key: 'name', label: 'Nama', type: 'text', half: true },
              { key: 'hours', label: 'Jam buka', type: 'text', half: true, help: 'Tulis seperti ini supaya terbaca Google: Senin - Sabtu, 10.00 - 20.00' },
              { key: 'address', label: 'Alamat', type: 'text' },
              { key: 'mapsUrl', label: 'Link Google Maps', type: 'text' },
              { key: 'coords', label: 'Koordinat titik peta', type: 'text', help: 'Di Google Maps, klik kanan titik lokasi lalu klik angka koordinatnya untuk menyalin. mis. -6.93997, 107.58957' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'tentang',
    key: 'settings',
    label: 'Tentang & tanya jawab',
    desc: 'Cerita usaha dan pertanyaan yang sering masuk.',
    where: 'Halaman Tentang dan Cara Pesan',
    menu: 'Beranda & info',
    icon: HelpCircle,
    single: true,
    previewPath: () => '/tentang',
    groups: [
      {
        title: 'Tentang usaha',
        fields: [
          { key: 'aboutTitle', label: 'Judul', type: 'text' },
          { key: 'aboutText', label: 'Paragraf', type: 'textarea' },
          { key: 'aboutPoints', label: 'Poin', type: 'strings' },
        ],
      },
      {
        title: 'Tanya jawab',
        help: 'Tampil di halaman Cara Pesan.',
        fields: [
          { key: 'homeFaqs', label: 'Pertanyaan umum', type: 'pairs', addLabel: 'Tambah pertanyaan', pairLabels: ['Pertanyaan', 'Jawaban'], pairKeys: ['q', 'a'] },
        ],
      },
    ],
  },
  {
    id: 'produk',
    key: 'products',
    label: 'Produk',
    desc: 'Barang yang dijual, dengan tombol beli ke Tokopedia.',
    where: 'Halaman Produk dan beranda',
    menu: 'Jualan & servis',
    icon: Store,
    noun: 'produk',
    titleKey: 'name',
    filterKey: 'category',
    quick: ['price', 'stock', 'featured'],
    imageKey: (p) => p.images?.[0],
    subtitle: (p) => p.category,
    previewPath: (p) => `/toko/${p.slug}`,
    blank: () => ({
      slug: '',
      name: '',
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
    groups: [
      {
        title: 'Info utama',
        fields: [
          { key: 'name', label: 'Nama produk', type: 'text', placeholder: 'mis. Keyboard 75% Hot-swap' },
          { key: 'category', label: 'Kategori', type: 'select', options: ['PC Rakitan', 'Keyboard', 'Keycaps', 'Switch', 'Mouse', 'Upgrade', 'Aksesoris'], half: true },
          { key: 'stock', label: 'Stok', type: 'select', options: ['Ready stock', 'Pre-order', 'Habis'], half: true },
          { key: 'price', label: 'Harga', type: 'number', half: true },
          { key: 'priceStrike', label: 'Harga sebelum diskon', type: 'number', half: true, help: 'Tampil dicoret. Isi 0 kalau tidak ada diskon.' },
          { key: 'tokopediaUrl', label: 'Link Tokopedia', type: 'text', placeholder: 'https://www.tokopedia.com/madefaking/...', help: 'Buka produknya di Tokopedia, salin link, tempel di sini. Kalau kosong, tombol beli membuka halaman toko dan produk ini belum didaftarkan ke Google.' },
          { key: 'featured', label: 'Tampilkan di beranda', type: 'bool' },
        ],
      },
      {
        title: 'Foto',
        fields: [
          { key: 'images', label: 'Foto produk', type: 'images', help: 'Foto pertama menjadi foto utama. Maks 8 foto.' },
        ],
      },
      {
        title: 'Penjelasan',
        fields: [
          { key: 'summary', label: 'Ringkasan', type: 'textarea', max: 120, help: 'Satu atau dua kalimat. Ikut tampil di Google dan WhatsApp.' },
          { key: 'highlights', label: 'Keunggulan (poin centang)', type: 'strings', addLabel: 'Tambah keunggulan' },
          { key: 'specs', label: 'Spesifikasi', type: 'pairs', addLabel: 'Tambah spesifikasi', pairLabels: ['Nama', 'Nilai'], pairKeys: ['label', 'value'] },
        ],
      },
      {
        title: 'Tambahan',
        advanced: true,
        fields: [
          { key: 'suitableFor', label: 'Cocok untuk', type: 'strings', addLabel: 'Tambah' },
          { key: 'description', label: 'Deskripsi tambahan', type: 'textarea' },
          { key: 'slug', label: 'Alamat halaman', type: 'slug', help: 'Dibuat otomatis dari judul. Kalau diubah, link lama yang sudah dibagikan tidak bisa dibuka lagi.' },
        ],
      },
    ],
  },
  {
    id: 'servis',
    key: 'services',
    label: 'Halaman servis',
    desc: 'Isi halaman tiap jenis servis.',
    where: 'Halaman Servis dan beranda',
    menu: 'Jualan & servis',
    icon: Wrench,
    noun: 'servis',
    titleKey: 'name',
    quick: ['priceFrom', 'showOnHome'],
    imageKey: (s) => s.image,
    subtitle: (s) => s.summary,
    previewPath: (s) => `/layanan/${s.slug}`,
    blank: () => ({
      slug: '',
      name: '',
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
    groups: [
      {
        title: 'Info utama',
        fields: [
          { key: 'name', label: 'Nama servis', type: 'text', half: true },
          { key: 'priceFrom', label: 'Harga mulai', type: 'text', half: true, help: 'mis. Rp65.000 atau "Tanya admin"' },
          { key: 'priceUnit', label: 'Satuan harga', type: 'text', half: true, help: 'Boleh kosong, mis. / tombol' },
          { key: 'scopeLabel', label: 'Cakupan', type: 'text', half: true, help: 'mis. Standar & gaming' },
          { key: 'showOnHome', label: 'Tampilkan di beranda', type: 'bool', half: true },
          { key: 'summary', label: 'Ringkasan kartu', type: 'text' },
        ],
      },
      {
        title: 'Bagian atas halaman',
        fields: [
          { key: 'heroTitle', label: 'Judul besar di halaman', type: 'text' },
          { key: 'heroText', label: 'Paragraf pembuka', type: 'textarea' },
          { key: 'image', label: 'Foto servis', type: 'image', help: 'Tampil di beranda, daftar servis, dan halaman ini.' },
        ],
      },
      {
        title: 'Masalah yang ditangani',
        fields: [
          { key: 'issuesTitle', label: 'Judul bagian masalah', type: 'text' },
          {
            key: 'issues',
            label: 'Daftar masalah',
            type: 'objects',
            addLabel: 'Tambah masalah',
            fields: [
              { key: 'title', label: 'Masalah', type: 'text' },
              { key: 'desc', label: 'Penjelasan', type: 'text' },
              { key: 'fix', label: 'Solusi', type: 'text', half: true },
              { key: 'price', label: 'Harga', type: 'text', half: true },
            ],
          },
        ],
      },
      {
        title: 'Harga dan bukti',
        fields: [
          { key: 'priceGroupIds', label: 'Tabel harga yang ditampilkan', type: 'multiselect', optionsFrom: 'priceGroups' },
          { key: 'brands', label: 'Merek yang pernah ditangani', type: 'strings', addLabel: 'Tambah merek' },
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
        ],
      },
      {
        title: 'Tanya jawab',
        fields: [
          { key: 'faqs', label: 'Tanya jawab', type: 'pairs', addLabel: 'Tambah pertanyaan', pairLabels: ['Pertanyaan', 'Jawaban'], pairKeys: ['q', 'a'] },
        ],
      },
      {
        title: 'Tampilan di Google',
        help: 'Judul dan deskripsi yang muncul di hasil pencarian dan saat link dibagikan.',
        fields: [
          { key: 'metaTitle', label: 'Judul di Google', type: 'text', max: 50, help: 'Tulis kata yang dicari orang, mis. "Servis Mouse Bandung".' },
          { key: 'metaDescription', label: 'Deskripsi di Google', type: 'textarea', max: 160 },
        ],
      },
      {
        title: 'Rekomendasi rakitan',
        help: 'Khusus halaman Rakit PC.',
        advanced: true,
        fields: [
          {
            key: 'builds',
            label: 'Rekomendasi rakitan (khusus Rakit PC)',
            type: 'objects',
            addLabel: 'Tambah rakitan',
            fields: [
              { key: 'tier', label: 'Kelas', type: 'text', half: true, help: 'mis. Low, Mid, High' },
              { key: 'price', label: 'Kisaran harga', type: 'text', half: true },
              { key: 'title', label: 'Judul', type: 'text' },
              { key: 'target', label: 'Cocok untuk', type: 'textarea' },
              { key: 'specs', label: 'Komponen', type: 'pairs', pairLabels: ['Komponen', 'Pilihan'], pairKeys: ['label', 'value'] },
              { key: 'note', label: 'Alasan / catatan', type: 'textarea' },
            ],
          },
          { key: 'buildsNote', label: 'Catatan harga rakitan', type: 'textarea', help: 'Tulis bulan pengecekan harga agar pengunjung tahu datanya baru.' },
        ],
      },
      {
        title: 'Tambahan',
        advanced: true,
        fields: [
          { key: 'cardTitle', label: 'Judul di kartu beranda', type: 'text', half: true },
          { key: 'processTitle', label: 'Judul bagian proses', type: 'text' },
          { key: 'ctaTitle', label: 'Judul ajakan di bawah', type: 'text' },
          { key: 'slug', label: 'Alamat halaman', type: 'slug', help: 'Dibuat otomatis dari judul. Kalau diubah, link lama yang sudah dibagikan tidak bisa dibuka lagi.' },
        ],
      },
    ],
  },
  {
    id: 'harga',
    key: 'prices',
    label: 'Daftar harga',
    desc: 'Dipakai di website dan jadi pilihan harga saat membuat invoice.',
    where: 'Halaman Harga, halaman servis, dan pilihan item di invoice',
    menu: 'Jualan & servis',
    icon: Tags,
    noun: 'tabel',
    titleKey: 'title',
    subtitle: (g) => `${g.rows?.length || 0} baris harga`,
    previewPath: () => '/harga',
    blank: () => ({ id: '', tab: '', title: '', note: '', columns: ['Jenis servis', 'Harga'], rows: [['', '']] }),
    groups: [
      {
        title: 'Tabel harga',
        fields: [
          { key: 'title', label: 'Judul tabel', type: 'text', half: true },
          { key: 'tab', label: 'Nama singkat di tab', type: 'text', half: true },
          { key: 'rows', label: 'Isi tabel', type: 'table', help: 'Bisa tempel langsung dari Excel atau Google Sheets: klik kotak pertama lalu Ctrl+V. Harga cukup diketik angkanya, misalnya 65000 atau 65000-100000. Kalau berupa rentang, invoice memakai angka terendah dulu dan bisa diganti.' },
          { key: 'note', label: 'Catatan di bawah tabel', type: 'text' },
        ],
      },
      {
        title: 'Tambahan',
        advanced: true,
        fields: [
          { key: 'id', label: 'Kode tabel', type: 'slug', help: 'Dipakai halaman servis untuk memanggil tabel ini. Sebaiknya jangan diubah.' },
        ],
      },
    ],
  },
  {
    id: 'artikel',
    key: 'articles',
    label: 'Artikel',
    desc: 'Panduan yang membantu website ditemukan di Google.',
    where: 'Halaman Artikel',
    menu: 'Jualan & servis',
    icon: BookOpen,
    noun: 'artikel',
    titleKey: 'title',
    filterKey: 'category',
    quick: ['published'],
    imageKey: (a) => a.image,
    subtitle: (a) => `${a.category} · ${a.date}`,
    previewPath: (a) => `/artikel/${a.slug}`,
    blank: () => ({ slug: '', title: '', category: 'Mouse', image: '', excerpt: '', date: new Date().toISOString().slice(0, 10), body: '', published: false }),
    groups: [
      {
        title: 'Info utama',
        fields: [
          { key: 'title', label: 'Judul', type: 'text', max: 60, placeholder: 'mis. Mouse double click: penyebab dan cara memperbaiki' },
          { key: 'category', label: 'Kategori', type: 'select', options: ['Mouse', 'Keyboard', 'Joystick', 'Laptop', 'PC', 'Tips'], half: true },
          { key: 'date', label: 'Tanggal', type: 'date', half: true },
          { key: 'published', label: 'Terbitkan di website', type: 'bool' },
          { key: 'excerpt', label: 'Ringkasan', type: 'textarea', max: 160, help: 'Tampil di kartu artikel, Google, dan WhatsApp.' },
        ],
      },
      {
        title: 'Foto sampul',
        fields: [
          { key: 'image', label: 'Foto sampul', type: 'image' },
        ],
      },
      {
        title: 'Isi artikel',
        fields: [
          { key: 'body', label: 'Isi artikel', type: 'markdown' },
        ],
      },
      {
        title: 'Tambahan',
        advanced: true,
        fields: [
          { key: 'slug', label: 'Alamat halaman', type: 'slug', help: 'Dibuat otomatis dari judul. Kalau diubah, link lama yang sudah dibagikan tidak bisa dibuka lagi.' },
        ],
      },
    ],
  },
  {
    id: 'item-invoice',
    key: 'presets',
    label: 'Item tambahan invoice',
    desc: 'Pilihan di invoice yang tidak ada di daftar harga website, misalnya antar jemput.',
    where: 'Halaman invoice di admin',
    menu: 'Invoice',
    icon: ReceiptText,
    noun: 'item',
    titleKey: 'name',
    filterKey: 'category',
    quick: ['price'],
    subtitle: (p) => p.category,
    blank: () => ({ category: 'Umum', name: '', price: 0 }),
    groups: [
      {
        title: 'Item',
        fields: [
          { key: 'name', label: 'Nama item', type: 'text' },
          { key: 'category', label: 'Kategori', type: 'select', options: ['Mouse', 'Keyboard', 'Joystick', 'Laptop & PC', 'Umum'], half: true },
          { key: 'price', label: 'Harga', type: 'number', half: true },
        ],
      },
    ],
  },
];

/** Semua kolom di satu bagian, tanpa kelompok. */
export const sectionFields = (s: SectionDef): Field[] => s.groups.flatMap((g) => g.fields);
