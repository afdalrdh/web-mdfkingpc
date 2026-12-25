import type { Article, InvoicePreset, PriceGroup, Product, Service, Settings, SiteContent } from './types';

// Konten bawaan. Dipakai saat Google Sheets belum terhubung atau tab-nya masih kosong.
// Setelah disimpan dari /admin/konten, data di Google Sheets yang dipakai.

const TOKOPEDIA = 'https://www.tokopedia.com/madefaking';

export const defaultSettings: Settings = {
  brand: 'MDFKINGPC',
  tagline: 'Made for a King PC',
  whatsapp: '6281221611651',
  whatsappDisplay: '0812-2161-1651',
  instagram: 'mdfkingpc',
  email: 'mdfkingpc@gmail.com',
  tokopediaUrl: TOKOPEDIA,
  locations: [
    {
      name: 'Bandung - Kopo',
      address: 'Jl. Citarip Wetan 3 No.115, Kopo, Kec. Bojongloa Kaler, Kota Bandung 40233',
      mapsUrl: 'https://maps.app.goo.gl/jUztc1r1wmwoCaLS8',
      coords: '-6.9399722, 107.5895699',
      hours: 'Senin - Sabtu, 10.00 - 20.00 (dengan janji temu)',
    },
    {
      name: 'Cimahi - Melong',
      address: 'Jl. Terusan Karang Sari No.312, Melong, Kec. Cimahi Selatan, Kota Cimahi',
      mapsUrl: 'https://maps.app.goo.gl/5nDy8Gu2XTsTNhPVA',
      coords: '-6.9137042, 107.5641988',
      hours: 'Senin - Sabtu, 10.00 - 20.00 (dengan janji temu)',
    },
  ],
  heroTitle: 'Servis gaming gear dan rakit PC',
  heroTitleAccent: 'di Bandung dan Cimahi',
  heroSubtitle: 'Cek kendala gratis. Biaya disampaikan dulu, baru dikerjakan setelah Anda setuju.',
  ctaTitle: 'Masih ragu kerusakannya apa?',
  ctaText: 'Kirim foto atau video ke admin. Kami bantu cek tanpa biaya.',
  promos: [
    {
      active: true,
      badge: '',
      title: 'Perangkat rusak? Kami servis.',
      text: 'Mouse, keyboard, joystick, sampai laptop. Cek kendala gratis.',
      button: 'Cek gratis',
      image: '/img/gamer.webp',
      message: 'Halo MDFKINGPC, saya ingin cek kendala perangkat.',
    },
    {
      active: true,
      badge: '30%',
      title: 'Servis laptop, harga mahasiswa',
      text: 'Tunjukkan kartu mahasiswa aktif.',
      button: 'Ambil promo',
      image: '/img/laptop-servis.webp',
      message: 'Halo MDFKINGPC, saya ingin pakai promo mahasiswa 30% untuk servis laptop.',
    },
    {
      active: true,
      badge: 'Gratis',
      title: 'Jasa bongkar pasang',
      text: 'Follow Instagram @mdfkingpc, lalu bagikan testimoni servismu di Story.',
      button: 'Ambil promo',
      image: '/img/promo-gamer.webp',
      message: 'Halo MDFKINGPC, saya ingin pakai promo gratis bongkar pasang. Saya sudah follow @mdfkingpc dan siap membuat testimoni di Story.',
    },
    {
      active: true,
      badge: 'Rp20.000',
      title: 'Ajak teman, dapat cashback',
      text: 'Dikirim ke e-wallet setelah teman Anda servis.',
      button: 'Ajak teman',
      image: '/img/promo-teman.webp',
      message: 'Halo MDFKINGPC, saya ingin ikut promo ajak teman.',
    },
  ],
  // Sumber: halaman ulasan Tokopedia MDFKINGPC, 24 Desember 2026.
  ratingValue: '4,9',
  ratingCount: 380,
  reviewCount: 219,
  soldCount: 4281,
  ratingStars: '348, 19, 8, 4, 1',
  testimonials: [
    { name: 'Ivan', service: 'Servis mouse', quote: 'mouse kembali normal lagii, best service' },
    {
      name: 'Piter',
      service: 'Custom keycaps',
      quote: 'terima kasih untuk kakak yang terus berusaha mengirimkam barangnya dari yang saya request, walaupun harus nunggu gapapa, thank you kaa warnanya bagusss',
    },
  ],
  homeFaqs: [
    {
      q: 'Apakah pengecekan kendala dikenakan biaya?',
      a: 'Tidak. Pengecekan gratis. Anda hanya membayar jika setuju perangkat diservis.',
    },
    {
      q: 'Berapa lama proses servis?',
      a: 'Target pengerjaan maksimal 4 hari sejak perangkat sampai di workshop. Jika butuh suku cadang khusus, admin akan menginformasikan perkiraan waktunya terlebih dahulu.',
    },
    {
      q: 'Apakah melayani pelanggan dari luar kota?',
      a: 'Ya. Perangkat bisa dikirim lewat ekspedisi ke workshop kami. Setelah selesai, perangkat dikirim kembali ke alamat Anda.',
    },
    {
      q: 'Metode pembayaran apa saja yang tersedia?',
      a: 'Pembayaran dilakukan setelah servis selesai melalui transfer bank. Nomor rekening tercantum di invoice yang dikirim admin.',
    },
    {
      q: 'Apakah ada promo untuk mahasiswa?',
      a: 'Ada. Mahasiswa mendapat potongan 30% untuk servis laptop dengan menunjukkan kartu mahasiswa aktif. Tanyakan promo lain yang sedang berjalan ke admin.',
    },
  ],
  aboutTitle: 'Bengkel kecil yang serius soal detail',
  aboutText:
    'MDFKINGPC melayani servis gaming gear, laptop, dan PC di Bandung dan Cimahi. Setiap perangkat diperiksa lebih dulu, estimasi biaya disampaikan sebelum pengerjaan, dan setiap pekerjaan dicatat dalam invoice resmi.',
  aboutPoints: [
    'Pengecekan gratis sebelum servis',
    'Estimasi biaya disampaikan di awal',
    'Invoice resmi untuk setiap pekerjaan',
    'Melayani antar-jemput dan kiriman dari luar kota',
  ],
  orderFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSe8kivx0UbAiaJpsiCWK6Bg9C8Eub8E2BwrVFUEE9dnGeSiiQ/viewform',
};

export const defaultPrices: PriceGroup[] = [
  {
    id: 'mouse',
    tab: 'Mouse',
    title: 'Tarif servis mouse',
    note: 'Harga sudah termasuk sparepart. Gratis bongkar pasang jika membuat testimoni di Instagram Story.',
    columns: ['Jenis servis', 'Harga'],
    rows: [
      ['Perbaikan 1 tombol', 'Rp65.000 - 100.000'],
      ['Perbaikan 2 tombol', 'Rp90.000 - 160.000'],
      ['Perbaikan scroll', 'Rp65.000 - 85.000'],
      ['Kerusakan lain', 'Rp10.000 - 250.000'],
      ['Bongkar pasang', 'Rp10.000'],
    ],
  },
  {
    id: 'switch',
    tab: 'Switch mouse',
    title: 'Harga switch mouse (tombol)',
    note: 'Harga komponen mengikuti tipe mouse dan ketersediaan.',
    columns: ['Switch', 'Daya tahan', 'Harga'],
    rows: [
      ['Omron Standard', '3 juta klik', 'Rp5.000'],
      ['Silent Standard', '3 juta klik', 'Rp5.000'],
      ['Omron Japan', '50 juta klik', 'Rp30.000'],
      ['HCNHK', '150 juta klik', 'Rp40.000'],
      ['Kailh Black / Blue', '80 juta klik', 'Rp25.000'],
      ['Kailh Samurai', '100 juta klik', 'Rp30.000'],
      ['Kailh Silent', '-', 'Rp15.000'],
    ],
  },
  {
    id: 'encoder',
    tab: 'Encoder mouse',
    title: 'Harga encoder mouse (scroll)',
    note: 'Harga komponen mengikuti tipe mouse dan ketersediaan.',
    columns: ['Encoder', 'Harga'],
    rows: [
      ['TTC Green', 'Rp25.000'],
      ['TTC Gold', 'Rp35.000'],
      ['TTC White', 'Rp25.000'],
      ['TTC Red', 'Rp25.000'],
      ['Kailh Red', 'Rp25.000'],
      ['Kailh Black', 'Rp20.000'],
      ['Standard', 'Rp15.000'],
    ],
  },
  {
    id: 'keyboard',
    tab: 'Keyboard',
    title: 'Tarif servis keyboard',
    note: 'Contoh hitung: 4 tombol = 4 x Rp15.000 = Rp60.000. 12 tombol = 12 x Rp12.000 = Rp144.000. Gratis bongkar pasang jika membuat testimoni di Instagram Story.',
    columns: ['Jenis servis', 'Harga'],
    rows: [
      ['Ganti 1 tombol (switch)', 'Rp15.000'],
      ['Ganti 10 tombol atau lebih', 'Rp12.000 / tombol'],
      ['Ganti lampu LED', 'Rp30.000 - 130.000'],
      ['Kerusakan lain', 'Rp10.000 - 200.000'],
      ['Bongkar pasang', 'Rp10.000 - 50.000'],
    ],
  },
  {
    id: 'joystick',
    tab: 'Joystick',
    title: 'Tarif servis joystick',
    note: 'Berlaku untuk stik PS4, PS5, Xbox, dan controller PC.',
    columns: ['Jenis servis', 'Harga'],
    rows: [
      ['Ganti 1 analog (drift)', 'Rp50.000 - 75.000'],
      ['Ganti 2 analog', 'Rp85.000 - 130.000'],
      ['Perbaikan tombol', 'Rp40.000 - 70.000'],
      ['Kerusakan lainnya', 'Rp50.000 - 200.000'],
    ],
  },
  {
    id: 'laptop',
    tab: 'Laptop & PC',
    title: 'Tarif servis laptop & PC',
    note: 'Jasa pemasangan RAM & SSD belum termasuk komponen. Hubungi kami untuk harga terbaru. Gratis bongkar pasang jika membuat testimoni di Instagram Story.',
    columns: ['Jenis servis', 'Total estimasi'],
    rows: [
      ['Jasa pemasangan RAM', 'Rp50.000'],
      ['Jasa pemasangan SSD (Windows + Office)', 'Rp100.000'],
      ['Cleaning + thermal paste', 'Rp100.000 - 300.000'],
      ['Ganti keyboard standar', 'Rp200.000 - 450.000'],
      ['Ganti keyboard backlit / gaming', 'Rp375.000 - 1 juta+'],
      ['Ganti LCD laptop', 'Rp550.000 - 2 juta+'],
      ['Ganti baterai', 'Rp300.000 - 600.000'],
      ['Ganti kipas pendingin', 'Rp200.000 - 450.000'],
      ['Ganti speaker', 'Rp150.000 - 350.000'],
      ['Ganti DC jack / port charger', 'Rp125.000 - 350.000'],
      ['Ganti Wi-Fi card', 'Rp100.000 - 275.000'],
      ['Perbaikan / pergantian engsel dan casing', 'Rp150.000 - 1 juta+'],
      ['Backup / pemindahan data', 'Rp50.000'],
      ['Bongkar pasang', 'Rp10.000'],
    ],
  },
  {
    id: 'rakit',
    tab: 'Rakit PC',
    title: 'Biaya rakit & upgrade PC',
    note: 'Harga sparepart berubah cepat. Admin mengirim rincian harga terbaru sesuai kebutuhan dan anggaran Anda.',
    columns: ['Jenis pekerjaan', 'Harga'],
    rows: [
      ['Rakit PC baru', 'Menyesuaikan harga sparepart saat ini'],
      ['Upgrade GPU, PSU, atau pendingin', 'Hubungi admin'],
      ['Jasa pemasangan RAM', 'Rp50.000'],
      ['Jasa pemasangan SSD (Windows + Office)', 'Rp100.000'],
    ],
  },
  {
    id: 'instal',
    tab: 'Instal aplikasi & game',
    title: 'Tarif instal aplikasi & game',
    note: 'Biaya per aplikasi mengikuti ukuran dan tingkat kesulitan instalasi.',
    columns: ['Jenis pekerjaan', 'Harga'],
    rows: [
      ['Instal aplikasi', 'Rp5.000 - 30.000 / aplikasi'],
      ['Instal game', 'Rp5.000 - 30.000 / game'],
      ['Instal ulang Windows', 'Hubungi admin'],
    ],
  },
];

const processDefault = 'Bagaimana kami menangani perangkat Anda';

export const defaultServices: Service[] = [
  {
    slug: 'servis-mouse',
    name: 'Servis Mouse',
    cardTitle: 'Servis Mouse',
    priceFrom: 'Rp65.000',
    priceUnit: '',
    image: '/img/f_mouse.jpg',
    cardImage: '/img/d_mouse_rgb.jpg',
    summary: 'Double click, scroll tidak stabil, tombol, kabel, dan baterai.',
    heroTitle: 'Servis mouse di Bandung & Cimahi',
    heroText:
      'Service mouse gaming dan mouse kantor: double click, scroll loncat, tombol mati, kabel putus, hingga baterai bermasalah. Harga sudah termasuk sparepart, dan biayanya disampaikan sebelum pengerjaan.',
    metaTitle: 'Servis Mouse Bandung & Cimahi, Mulai Rp65.000',
    metaDescription:
      'Servis mouse double click, scroll loncat, dan tombol mati di Bandung & Cimahi. Mulai Rp65.000 termasuk sparepart. Cek gratis, bisa kirim dari luar kota.',
    scopeLabel: 'Standar & gaming',
    issuesTitle: 'Masalah mouse yang bisa kami perbaiki',
    issues: [
      { title: 'Double click / klik ganda', desc: 'Klik terbaca dua kali saat ditekan sekali.', fix: 'Ganti switch', price: 'Rp65.000 - 100.000' },
      { title: 'Klik tidak merespons', desc: 'Tombol kiri, kanan, atau samping tidak berfungsi.', fix: 'Ganti switch / perbaikan jalur', price: 'Rp65.000 - 100.000' },
      { title: 'Scroll loncat atau macet', desc: 'Roda scroll bergerak tidak sesuai arah.', fix: 'Ganti scroll encoder', price: 'Rp65.000 - 85.000' },
      { title: 'Kabel putus / ganti paracord', desc: 'Mouse terputus-putus saat kabel digerakkan.', fix: 'Ganti kabel', price: 'Tanya admin' },
      { title: 'Baterai cepat habis', desc: 'Mouse wireless tidak tahan lama atau tidak mengisi daya.', fix: 'Ganti baterai', price: 'Mulai Rp30.000 + jasa' },
      { title: 'Mouse tidak terdeteksi', desc: 'Tidak terbaca sama sekali oleh komputer.', fix: 'Pengecekan menyeluruh', price: 'Rp10.000 - 250.000' },
    ],
    priceGroupIds: ['mouse', 'switch', 'encoder'],
    processTitle: 'Bagaimana kami menangani mouse Anda',
    brands: ['Logitech', 'SteelSeries', 'Fantech', 'Rexus', 'Vortex Series', 'Digital Alliance', 'IPI', 'Cooler Master'],
    caseStudy: {
      title: 'Vortex Series Inno X3: baterai tidak mengisi',
      desc: 'Mouse wireless tidak dapat mengisi daya. Setelah pengecekan, baterai diganti dan mouse dirakit kembali. Tiket MDF-0028.',
      image: '/img/lk_mouse.jpg',
      rows: [
        { label: 'Baterai', amount: 'Rp30.000' },
        { label: 'Jasa ganti baterai', amount: 'Rp40.000' },
        { label: 'Jasa bongkar pasang', amount: 'Rp10.000' },
        { label: 'Total', amount: 'Rp80.000' },
      ],
    },
    faqs: [
      { q: 'Apakah mouse double click bisa diperbaiki?', a: 'Bisa. Pada umumnya double click disebabkan switch yang aus. Switch diganti dengan komponen standar atau gaming sesuai pilihan Anda.' },
      { q: 'Berapa biaya servis mouse?', a: 'Perbaikan 1 tombol Rp65.000 - 100.000, 2 tombol Rp90.000 - 160.000, dan scroll Rp65.000 - 85.000. Harga sudah termasuk sparepart dan mengikuti jenis switch atau encoder yang dipilih.' },
      { q: 'Apa perbedaan switch standar dan gaming?', a: 'Switch gaming memiliki daya tahan klik lebih tinggi (hingga 150 juta klik) dan rasa klik yang lebih konsisten. Switch standar cocok untuk pemakaian kantor.' },
      { q: 'Apakah semua merek mouse bisa diservis?', a: 'Sebagian besar merek bisa, termasuk Logitech, SteelSeries, Rexus, dan Fantech. Kirim tipe mouse Anda ke WhatsApp untuk memastikan ketersediaan komponen.' },
      { q: 'Berapa lama servis mouse selesai?', a: 'Umumnya 1-2 hari setelah perangkat sampai, maksimal 4 hari. Jika komponen perlu dipesan, admin akan menginformasikan lebih dulu.' },
    ],
    ctaTitle: 'Mouse bermasalah? Cek gratis dulu',
    showOnHome: true,
  },
  {
    slug: 'servis-keyboard',
    name: 'Servis Keyboard',
    cardTitle: 'Servis Keyboard',
    priceFrom: 'Rp15.000',
    priceUnit: '/ tombol',
    image: '/img/f_kb.jpg',
    cardImage: '/img/d_kb60.jpg',
    summary: 'Switch, LED, dan stabilizer.',
    heroTitle: 'Servis keyboard mechanical di Bandung & Cimahi',
    heroText:
      'Service keyboard mechanical dan membrane: tombol tidak merespons, ketik dobel (chatter), LED mati, stabilizer berisik, hingga keyboard tidak terdeteksi. Biaya dihitung per tombol, jadi Anda hanya membayar yang rusak.',
    metaTitle: 'Servis Keyboard Bandung & Cimahi, Rp15.000/Tombol',
    metaDescription:
      'Servis keyboard mechanical di Bandung & Cimahi: ganti switch Rp15.000 per tombol (10+ tombol Rp12.000), LED, stabilizer, dan PCB. Pengecekan gratis.',
    scopeLabel: 'Mechanical & membrane',
    issuesTitle: 'Masalah keyboard yang bisa kami perbaiki',
    issues: [
      { title: 'Tombol tidak merespons', desc: 'Harus ditekan keras atau tidak terbaca sama sekali.', fix: 'Ganti switch / solder ulang', price: 'Rp15.000 / tombol' },
      { title: 'Ketik dobel (chatter)', desc: 'Satu kali tekan menghasilkan dua huruf.', fix: 'Ganti switch', price: 'Rp15.000 / tombol' },
      { title: 'LED mati atau berkedip', desc: 'Backlight sebagian atau seluruhnya tidak menyala.', fix: 'Ganti lampu LED', price: 'Rp30.000 - 130.000' },
      { title: 'Stabilizer berisik', desc: 'Spasi, enter, atau shift bergetar dan berbunyi.', fix: 'Lube & tuning stabilizer', price: 'Tanya admin' },
      { title: 'Keyboard tidak terdeteksi', desc: 'Lampu menyala tetapi tidak bisa mengetik.', fix: 'Pengecekan PCB & firmware', price: 'Rp10.000 - 200.000' },
      { title: 'Terkena cairan', desc: 'Tombol lengket atau korsleting setelah tersiram.', fix: 'Pembersihan menyeluruh', price: 'Tanya admin' },
    ],
    priceGroupIds: ['keyboard'],
    processTitle: 'Bagaimana kami menangani keyboard Anda',
    brands: ['Keychron', 'Rexus', 'Fantech', 'Ajazz', 'Zifriend', 'Royal Kludge', 'Logitech'],
    caseStudy: null,
    faqs: [
      { q: 'Apakah switch bisa diganti dengan tipe berbeda?', a: 'Bisa, selama ukuran dan pin switch kompatibel. Untuk keyboard hot-swap, penggantian lebih cepat tanpa solder.' },
      { q: 'Bagaimana jika banyak tombol yang rusak?', a: 'Untuk 10 tombol atau lebih, tarifnya turun menjadi Rp12.000 per tombol. Contoh: 12 tombol = 12 x Rp12.000 = Rp144.000.' },
      { q: 'Berapa biaya ganti switch keyboard?', a: 'Rp15.000 per tombol untuk kerusakan di bawah 10 tombol. Contoh: 4 tombol = 4 x Rp15.000 = Rp60.000.' },
      { q: 'Apakah bisa servis keyboard laptop?', a: 'Bisa, dan pengerjaannya masuk servis laptop. Ganti keyboard laptop standar Rp200.000 - 450.000, sedangkan tipe backlit atau gaming mulai Rp375.000.' },
      { q: 'Apakah keyboard yang terkena air masih bisa diperbaiki?', a: 'Seringkali bisa, terutama jika segera dimatikan dan tidak dipakai. Bawa secepatnya untuk dibersihkan.' },
    ],
    ctaTitle: 'Keyboard bermasalah? Cek gratis dulu',
    showOnHome: true,
  },
  {
    slug: 'servis-joystick',
    name: 'Servis Joystick',
    cardTitle: 'Servis Joystick',
    priceFrom: 'Rp50.000',
    priceUnit: '',
    image: '/img/f_ctrl.jpg',
    cardImage: '/img/lk_ctrl.jpg',
    summary: 'Analog drift dan tombol.',
    heroTitle: 'Servis joystick & controller di Bandung & Cimahi',
    heroText:
      'Perbaikan stik PS4, PS5, Xbox, dan controller PC: analog drift, tombol tidak responsif, trigger macet, hingga port pengisian rusak.',
    metaTitle: 'Servis Stik PS4, PS5 & Xbox Bandung & Cimahi',
    metaDescription:
      'Servis stik PS4, PS5, Xbox, dan controller PC di Bandung & Cimahi. Ganti analog drift mulai Rp50.000. Pengecekan gratis, bisa kirim dari luar kota.',
    scopeLabel: 'PS4, PS5, Xbox, PC',
    issuesTitle: 'Masalah joystick yang bisa kami perbaiki',
    issues: [
      { title: 'Analog drift', desc: 'Karakter atau kamera bergerak sendiri.', fix: 'Ganti modul analog', price: 'Rp50.000 - 75.000' },
      { title: 'Dua analog bermasalah', desc: 'Kedua analog drift atau tidak presisi.', fix: 'Ganti 2 modul analog', price: 'Rp85.000 - 130.000' },
      { title: 'Tombol tidak responsif', desc: 'Tombol aksi, D-pad, atau bumper harus ditekan keras.', fix: 'Perbaikan tombol', price: 'Rp40.000 - 70.000' },
      { title: 'Tidak mengisi daya', desc: 'Port rusak atau baterai tidak menyimpan daya.', fix: 'Pengecekan port & baterai', price: 'Rp50.000 - 200.000' },
    ],
    priceGroupIds: ['joystick'],
    processTitle: 'Bagaimana kami menangani controller Anda',
    brands: ['PlayStation', 'Xbox', 'Nintendo', 'Fantech', 'Rexus', '8BitDo'],
    caseStudy: null,
    faqs: [
      { q: 'Apakah analog drift pasti harus ganti modul?', a: 'Tidak selalu. Drift ringan kadang cukup dibersihkan. Teknisi akan memeriksa lebih dulu dan menyampaikan pilihannya.' },
      { q: 'Apakah stik PS5 bisa diservis?', a: 'Bisa. Servis analog dan tombol tersedia untuk DualSense maupun DualShock 4.' },
    ],
    ctaTitle: 'Stik mulai drift? Cek gratis dulu',
    showOnHome: true,
  },
  {
    slug: 'servis-laptop',
    name: 'Servis Laptop & PC',
    cardTitle: 'Laptop & PC',
    priceFrom: 'Rp50.000',
    priceUnit: '',
    image: '/img/c_laptop.jpg',
    cardImage: '/img/box.jpg',
    summary: 'LCD, keyboard, baterai, SSD, dan thermal paste.',
    heroTitle: 'Servis laptop & PC di Bandung & Cimahi',
    heroText:
      'Service laptop panas, lemot, layar rusak, keyboard mati, atau baterai drop. Kami juga melayani upgrade RAM dan SSD serta perbaikan engsel. Estimasi biaya disampaikan sebelum pengerjaan.',
    metaTitle: 'Servis Laptop Bandung & Cimahi: LCD, SSD, Baterai',
    metaDescription:
      'Servis laptop di Bandung & Cimahi: ganti LCD, keyboard, baterai, SSD, RAM, dan thermal paste. Jasa mulai Rp50.000, cek gratis, diskon mahasiswa 30%.',
    scopeLabel: 'Laptop & desktop',
    issuesTitle: 'Masalah laptop & PC yang bisa kami tangani',
    issues: [
      { title: 'Laptop cepat panas', desc: 'Kipas berisik dan performa turun saat dipakai.', fix: 'Cleaning + thermal paste', price: 'Rp100.000 - 300.000' },
      { title: 'Laptop lemot', desc: 'Booting lama dan aplikasi sering tidak merespons.', fix: 'Pasang SSD atau RAM', price: 'Jasa Rp50.000 - 100.000' },
      { title: 'Layar pecah atau bergaris', desc: 'Layar retak, bergaris, berkedip, atau gelap.', fix: 'Ganti LCD', price: 'Rp550.000 - 2 juta+' },
      { title: 'Keyboard laptop tidak berfungsi', desc: 'Beberapa tombol mati atau mengetik sendiri.', fix: 'Ganti keyboard', price: 'Mulai Rp200.000' },
      { title: 'Baterai cepat habis', desc: 'Laptop mati begitu charger dilepas.', fix: 'Ganti baterai', price: 'Rp300.000 - 600.000' },
      { title: 'Tidak bisa mengisi daya', desc: 'Colokan charger longgar atau harus digoyang.', fix: 'Ganti DC jack / port charger', price: 'Rp125.000 - 350.000' },
      { title: 'Engsel atau casing rusak', desc: 'Engsel seret, patah, atau casing terbuka.', fix: 'Perbaikan / pergantian', price: 'Rp150.000 - 1 juta+' },
      { title: 'Wi-Fi atau speaker bermasalah', desc: 'Sinyal hilang, suara pecah, atau tidak berbunyi.', fix: 'Ganti Wi-Fi card / speaker', price: 'Rp100.000 - 350.000' },
      { title: 'PC mati mendadak', desc: 'Mati sendiri saat main game atau beban berat.', fix: 'Pengecekan suhu & daya', price: 'Hubungi admin' },
    ],
    priceGroupIds: ['laptop'],
    processTitle: 'Bagaimana kami menangani laptop Anda',
    brands: ['ASUS', 'Lenovo', 'Acer', 'HP', 'Dell', 'MSI', 'Apple'],
    caseStudy: null,
    faqs: [
      { q: 'Berapa biaya ganti LCD laptop?', a: 'Rp550.000 sampai 2 juta lebih, tergantung ukuran, resolusi, dan refresh rate layar. Kirim tipe laptop Anda ke WhatsApp untuk mendapatkan harga terbaru.' },
      { q: 'Apakah harga pasang SSD sudah termasuk SSD?', a: 'Belum. Rp100.000 adalah jasa pemasangan beserta instal Windows dan Office. Harga SSD mengikuti kapasitas, merek, dan harga pasar saat ini.' },
      { q: 'Laptop lemot sebaiknya ganti SSD atau tambah RAM?', a: 'Jika laptop masih memakai hard disk, SSD biasanya paling terasa. Jika sudah memakai SSD tetapi berat saat membuka banyak aplikasi, periksa RAM lebih dulu. Kami bantu cek sebelum Anda membeli komponen.' },
      { q: 'Seberapa sering laptop perlu ganti thermal paste?', a: 'Umumnya setiap 1-2 tahun, atau lebih cepat jika laptop sering dipakai untuk game dan suhu terasa tinggi.' },
      { q: 'Apakah data saya aman?', a: 'Pastikan data penting sudah Anda cadangkan sebelum servis. Jika perlu bantuan, tersedia jasa backup atau pemindahan data Rp50.000.' },
      { q: 'Apakah ada promo mahasiswa?', a: 'Ada potongan 30% untuk servis laptop dengan menunjukkan kartu mahasiswa aktif.' },
    ],
    ctaTitle: 'Laptop panas atau lemot? Konsultasi dulu',
    showOnHome: true,
  },
  {
    slug: 'upgrade-rakit-pc',
    name: 'Rakit & Upgrade PC',
    cardTitle: 'Rakit & Upgrade PC',
    priceFrom: 'Sesuai sparepart',
    priceUnit: '',
    image: '/img/g_pc.jpg',
    cardImage: '/img/intro1.jpg',
    summary: 'Rakit PC gaming sesuai anggaran dan upgrade komponen.',
    heroTitle: 'Jasa rakit PC gaming di Bandung & Cimahi',
    heroText:
      'Rakit PC gaming dan kerja sesuai anggaran, atau upgrade PC lama: GPU, RAM, SSD, dan pendingin. Harga mengikuti sparepart saat ini, jadi ceritakan kebutuhan Anda dan admin akan mengirim rinciannya.',
    metaTitle: 'Jasa Rakit PC Gaming Bandung & Cimahi',
    metaDescription:
      'Jasa rakit PC gaming di Bandung & Cimahi. Lihat rekomendasi spek low, mid, dan high beserta kisaran harganya, lalu konsultasi gratis sesuai anggaran.',
    scopeLabel: 'Gaming & kerja',
    issuesTitle: 'Yang bisa kami kerjakan',
    issues: [
      { title: 'Rakit PC baru', desc: 'Konsultasi spesifikasi sesuai anggaran dan kebutuhan.', fix: 'Perakitan + uji stres', price: 'Sesuai harga sparepart' },
      { title: 'Upgrade komponen', desc: 'Ganti GPU, RAM, SSD, atau PSU pada PC lama.', fix: 'Pemasangan + pengecekan', price: 'Hubungi admin' },
      { title: 'Ganti pendingin', desc: 'Suhu CPU tinggi atau kipas berisik.', fix: 'Air cooler / AIO', price: 'Hubungi admin' },
      { title: 'Rapikan kabel', desc: 'Kabel berantakan dan menghambat aliran udara.', fix: 'Cable management', price: 'Hubungi admin' },
    ],
    builds: [
      {
        tier: 'Low',
        title: 'Mulai dulu, GPU menyusul',
        price: 'Rp9 - 10,5 juta',
        target: 'Game esports 1080p seperti Valorant, Dota 2, dan CS2 dengan pengaturan rendah sampai menengah, plus kuliah dan kerja.',
        specs: [
          { label: 'Prosesor', value: 'Ryzen 5 5600GT (grafis bawaan)' },
          { label: 'Motherboard', value: 'B550M' },
          { label: 'RAM', value: '16GB DDR4 (2x8GB)' },
          { label: 'SSD', value: 'NVMe 512GB' },
          { label: 'GPU', value: 'Belum perlu' },
          { label: 'PSU', value: '550W 80+' },
        ],
        note: 'Pilihan paling hemat selama harga RAM dan GPU tinggi. Saat anggaran siap, tinggal tambah GPU kelas RX 7600 tanpa mengganti komponen lain.',
      },
      {
        tier: 'Mid',
        title: '1080p tinggi, siap 1440p',
        price: 'Rp20 - 24 juta',
        target: 'Game AAA 1080p dengan pengaturan tinggi, 1440p dengan penyesuaian, serta streaming dan editing.',
        specs: [
          { label: 'Prosesor', value: 'Ryzen 5 5600' },
          { label: 'Motherboard', value: 'B550M' },
          { label: 'RAM', value: '16GB DDR4 (2x8GB)' },
          { label: 'SSD', value: 'NVMe 1TB' },
          { label: 'GPU', value: 'RX 9060 XT 16GB' },
          { label: 'PSU', value: '650W 80+ Bronze' },
        ],
        note: 'Tetap di DDR4 karena RAM DDR5 sedang jauh lebih mahal, lalu selisihnya dipakai untuk GPU dengan VRAM 16GB. Ingin lebih hemat? GPU bisa diganti RTX 5060 8GB.',
      },
      {
        tier: 'High',
        title: '1440p maksimal & 4K',
        price: 'Rp44 - 50 juta',
        target: 'Game AAA 1440p pengaturan tinggi di monitor refresh rate tinggi, sampai 4K dengan upscaling.',
        specs: [
          { label: 'Prosesor', value: 'Ryzen 7 7800X3D' },
          { label: 'Motherboard', value: 'B650' },
          { label: 'RAM', value: '32GB DDR5 6000 (2x16GB)' },
          { label: 'SSD', value: 'NVMe Gen4 1TB' },
          { label: 'GPU', value: 'RX 9070 XT 16GB' },
          { label: 'PSU', value: '850W 80+ Gold' },
        ],
        note: 'Prosesor X3D unggul untuk gaming, dan soket AM5 memberi ruang upgrade. RX 9070 XT dipilih karena jauh lebih murah dari RTX 5070 Ti.',
      },
    ],
    buildsNote:
      'Kisaran total komponen di toko online, dicek Desember 2026. Belum termasuk monitor, keyboard, mouse, lisensi Windows, dan jasa rakit. Harga RAM, SSD, dan GPU sedang naik dan bisa berubah kapan saja, jadi minta penawaran terbaru ke admin sebelum membeli.',
    priceGroupIds: ['rakit'],
    processTitle: 'Dari konsultasi sampai PC siap pakai',
    brands: ['AMD', 'Intel', 'NVIDIA', 'ASUS', 'MSI', 'Gigabyte'],
    caseStudy: null,
    faqs: [
      { q: 'Berapa biaya rakit PC gaming sekarang?', a: 'Harganya mengikuti sparepart saat ini. Per Desember 2026, kisaran komponennya Rp9 - 10,5 juta untuk kelas low, Rp20 - 24 juta untuk mid, dan Rp44 - 50 juta untuk high. Hubungi admin untuk rincian terbaru.' },
      { q: 'Informasi apa yang perlu dikirim ke admin?', a: 'Anggaran, game atau aplikasi yang dipakai, resolusi dan refresh rate monitor, serta komponen lama yang masih ingin dipakai.' },
      { q: 'Lebih baik rakit PC DDR4 atau DDR5?', a: 'Untuk anggaran terbatas, DDR4 dengan soket AM4 masih masuk akal karena RAM-nya lebih murah. Jika anggaran cukup dan ingin upgrade prosesor beberapa tahun lagi, pilih DDR5 dengan soket AM5.' },
      { q: 'Apakah bisa rakit PC dengan komponen bawaan sendiri?', a: 'Bisa. Kami akan memeriksa kompatibilitas komponen lebih dulu sebelum perakitan.' },
      { q: 'Apakah PC diuji sebelum diserahkan?', a: 'Ya. PC diuji stres (benchmark) untuk memastikan suhu dan kestabilan sistem.' },
    ],
    ctaTitle: 'Mau rakit atau upgrade PC? Konsultasi dulu',
    showOnHome: false,
  },
  {
    slug: 'instal-aplikasi',
    name: 'Instal Aplikasi & Game',
    cardTitle: 'Instal Aplikasi & Game',
    priceFrom: 'Rp5.000',
    priceUnit: '/ aplikasi',
    image: '/img/g_esport.jpg',
    cardImage: '/img/hero.jpg',
    summary: 'GTA V, FIFA, Office, aplikasi kerja, dan Windows.',
    heroTitle: 'Jasa instal game & aplikasi di Bandung & Cimahi',
    heroText:
      'Jasa install game PC, Microsoft Office, aplikasi kerja, driver, dan Windows. Kami cek dulu apakah spesifikasi laptop atau PC Anda kuat, lalu pasang sampai siap dipakai.',
    metaTitle: 'Jasa Instal Game & Aplikasi Bandung & Cimahi',
    metaDescription:
      'Jasa instal game PC, Office, aplikasi kerja, dan Windows di Bandung & Cimahi. Rp5.000 - 30.000 per aplikasi, spesifikasi laptop dicek gratis.',
    scopeLabel: 'Laptop & PC',
    issuesTitle: 'Yang bisa kami kerjakan',
    issues: [
      { title: 'Instal game PC', desc: 'Game seperti GTA V dan FIFA, beserta launcher dan pengaturannya.', fix: 'Instalasi + tes jalan', price: 'Rp5.000 - 30.000 / game' },
      { title: 'Instal Office & aplikasi kerja', desc: 'Word, Excel, aplikasi desain, dan produktivitas.', fix: 'Instalasi & konfigurasi', price: 'Rp5.000 - 30.000 / aplikasi' },
      { title: 'Instal ulang Windows', desc: 'Sistem lambat, blue screen, error, atau terkena virus.', fix: 'Instal ulang + driver', price: 'Hubungi admin' },
      { title: 'Game patah-patah', desc: 'Driver lama, penyimpanan penuh, atau RAM kurang.', fix: 'Cek driver & spesifikasi', price: 'Hubungi admin' },
    ],
    priceGroupIds: ['instal'],
    processTitle: processDefault,
    brands: [],
    caseStudy: null,
    faqs: [
      { q: 'Berapa biaya instal game di laptop?', a: 'Rp5.000 - 30.000 per game, tergantung ukuran file dan tingkat kesulitan instalasinya.' },
      { q: 'Apakah laptop saya kuat untuk game tertentu?', a: 'Kirim tipe laptop dan judul gamenya ke WhatsApp. Kami bandingkan dengan spesifikasi minimum game sebelum Anda datang.' },
      { q: 'Apa yang perlu disiapkan?', a: 'Sisa penyimpanan yang cukup, charger, dan akun atau lisensi jika game atau aplikasinya membutuhkan. Game besar bisa memakan lebih dari 100GB.' },
      { q: 'Apakah data saya dihapus saat instal ulang Windows?', a: 'Partisi sistem akan dihapus. Admin akan menanyakan data yang perlu dicadangkan sebelum pengerjaan. Instal game atau aplikasi saja tidak menghapus data.' },
    ],
    ctaTitle: 'Mau instal game atau aplikasi? Tanya dulu',
    showOnHome: false,
  },
];

export const defaultProducts: Product[] = [
  {
    slug: 'pc-rakitan-white-series',
    name: 'PC Rakitan White Series',
    category: 'PC Rakitan',
    price: 8950000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/pc_white.jpg', '/img/d_pc.jpg', '/img/g_pc.jpg', '/img/pc_tower.jpg'],
    summary:
      'PC rakitan bertema putih untuk gaming 1080p dan kebutuhan kerja kreatif. Seluruh komponen dirakit, dirapikan kabelnya, dan diuji sebelum dikirim.',
    highlights: [
      'Siap pakai: Windows dan driver sudah terpasang',
      'Diuji stres (benchmark) sebelum pengiriman',
      'Gratis konsultasi upgrade di kemudian hari',
    ],
    specs: [
      { label: 'Prosesor', value: 'AMD Ryzen 5 5600' },
      { label: 'Motherboard', value: 'B550M mATX' },
      { label: 'RAM', value: '16GB DDR4 3200MHz (2x8GB)' },
      { label: 'Penyimpanan', value: 'SSD NVMe 512GB' },
      { label: 'Kartu grafis', value: 'RTX 4060 8GB' },
      { label: 'Power supply', value: '550W 80+ Bronze' },
      { label: 'Casing', value: 'mATX putih, panel kaca' },
      { label: 'Pendingin', value: 'Air cooler ARGB' },
    ],
    description:
      'Spesifikasi dapat disesuaikan dengan anggaran. Hubungi admin untuk penawaran rakitan custom.',
    suitableFor: ['Gaming 1080p dengan pengaturan tinggi', 'Editing foto dan video ringan', 'Streaming dan multitasking harian'],
    tokopediaUrl: TOKOPEDIA,
    featured: true,
  },
  {
    slug: 'pc-rakitan-rgb-gaming',
    name: 'PC Rakitan RGB Gaming',
    category: 'PC Rakitan',
    price: 12400000,
    priceStrike: 0,
    stock: 'Pre-order',
    images: ['/img/d_pc.jpg', '/img/g_pc.jpg'],
    summary: 'PC gaming dengan pencahayaan RGB untuk gaming 1440p dan streaming.',
    highlights: ['Siap pakai dengan Windows terpasang', 'Diuji stres sebelum pengiriman', 'Cable management rapi'],
    specs: [
      { label: 'Prosesor', value: 'Intel Core i5-13400F' },
      { label: 'RAM', value: '32GB DDR5' },
      { label: 'Penyimpanan', value: 'SSD NVMe 1TB' },
      { label: 'Kartu grafis', value: 'RTX 4060 Ti 8GB' },
      { label: 'Power supply', value: '650W 80+ Gold' },
    ],
    description: 'Spesifikasi dapat disesuaikan dengan anggaran.',
    suitableFor: ['Gaming 1440p', 'Streaming', 'Editing video'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'pc-rakitan-office',
    name: 'PC Rakitan Office',
    category: 'PC Rakitan',
    price: 5250000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/pc_tower.jpg'],
    summary: 'PC hemat daya untuk kerja kantor, sekolah, dan bisnis.',
    highlights: ['Windows dan aplikasi kantor terpasang', 'Senyap dan hemat daya'],
    specs: [
      { label: 'Prosesor', value: 'AMD Ryzen 5 5600G' },
      { label: 'RAM', value: '16GB DDR4' },
      { label: 'Penyimpanan', value: 'SSD NVMe 512GB' },
    ],
    description: 'Cocok untuk administrasi, kasir, dan pekerjaan kantor harian.',
    suitableFor: ['Pekerjaan kantor', 'Sekolah dan kuliah'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'keycaps-pbt-retro-set',
    name: 'Keycaps PBT Retro Set',
    category: 'Keycaps',
    price: 285000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/keycaps.jpg'],
    summary: 'Keycaps PBT dengan warna retro, profil Cherry, untuk layout 60% hingga full size.',
    highlights: ['Material PBT tidak mudah mengilap', 'Profil Cherry', 'Kompatibel switch MX'],
    specs: [
      { label: 'Material', value: 'PBT dye-sub' },
      { label: 'Profil', value: 'Cherry' },
      { label: 'Jumlah', value: '139 tombol' },
    ],
    description: 'Cocok untuk sebagian besar keyboard mechanical dengan stem MX.',
    suitableFor: ['Keyboard 60%, 65%, 75%, TKL, full size'],
    tokopediaUrl: TOKOPEDIA,
    featured: true,
  },
  {
    slug: 'keycaps-pbt-lemon-set',
    name: 'Keycaps PBT Lemon Set',
    category: 'Keycaps',
    price: 245000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/keycaps2.jpg'],
    summary: 'Keycaps PBT warna-warni dengan legend tebal.',
    highlights: ['Material PBT', 'Kompatibel switch MX'],
    specs: [
      { label: 'Material', value: 'PBT' },
      { label: 'Profil', value: 'Cherry' },
    ],
    description: '',
    suitableFor: [],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'switch-keyboard-linear-10-pcs',
    name: 'Switch Keyboard Linear (10 pcs)',
    category: 'Switch',
    price: 45000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/d_switch.jpg'],
    summary: 'Switch linear 5 pin, halus, dan cocok untuk keyboard hot-swap.',
    highlights: ['5 pin, kompatibel hot-swap', 'Isi 10 pcs'],
    specs: [
      { label: 'Tipe', value: 'Linear' },
      { label: 'Pin', value: '5 pin' },
      { label: 'Isi', value: '10 pcs' },
    ],
    description: '',
    suitableFor: ['Mengganti switch rusak', 'Modifikasi keyboard'],
    tokopediaUrl: TOKOPEDIA,
    featured: true,
  },
  {
    slug: 'keyboard-75-hot-swap',
    name: 'Keyboard 75% Hot-swap',
    category: 'Keyboard',
    price: 649000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/p_kb.jpg', '/img/pr_kb.jpg'],
    summary: 'Keyboard mechanical 75% hot-swap dengan koneksi kabel dan wireless.',
    highlights: ['Hot-swap 5 pin', 'Koneksi kabel, 2.4GHz, dan Bluetooth'],
    specs: [
      { label: 'Layout', value: '75%' },
      { label: 'Koneksi', value: 'USB-C, 2.4GHz, Bluetooth' },
      { label: 'Hot-swap', value: 'Ya, 5 pin' },
    ],
    description: '',
    suitableFor: ['Kerja dan gaming'],
    tokopediaUrl: TOKOPEDIA,
    featured: true,
  },
  {
    slug: 'keyboard-60-mechanical',
    name: 'Keyboard 60% Mechanical',
    category: 'Keyboard',
    price: 429000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/d_kb60.jpg'],
    summary: 'Keyboard 60% ringkas untuk meja kecil.',
    highlights: ['Layout ringkas', 'Kabel USB-C lepas pasang'],
    specs: [{ label: 'Layout', value: '60%' }],
    description: '',
    suitableFor: [],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'mouse-ergonomis-wireless',
    name: 'Mouse Ergonomis Wireless',
    category: 'Mouse',
    price: 350000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/p_ergo.jpg'],
    summary: 'Mouse ergonomis wireless untuk kerja seharian.',
    highlights: ['Bentuk ergonomis', 'Baterai isi ulang'],
    specs: [{ label: 'Koneksi', value: '2.4GHz & Bluetooth' }],
    description: '',
    suitableFor: ['Kerja kantor', 'Desain'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'mouse-gaming-rgb',
    name: 'Mouse Gaming RGB',
    category: 'Mouse',
    price: 275000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/d_mouse_rgb.jpg'],
    summary: 'Mouse gaming ringan dengan RGB.',
    highlights: ['Sensor gaming', 'RGB dapat diatur'],
    specs: [{ label: 'DPI', value: 'Hingga 12.000' }],
    description: '',
    suitableFor: ['Gaming FPS dan MOBA'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'ram-ddr4-16gb',
    name: 'RAM DDR4 16GB (2x8GB)',
    category: 'Upgrade',
    price: 560000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/d_ram.jpg'],
    summary: 'RAM DDR4 dual channel untuk upgrade PC.',
    highlights: ['Dual channel 2x8GB', 'Bisa dipasangkan di workshop'],
    specs: [{ label: 'Kecepatan', value: '3200MHz' }],
    description: '',
    suitableFor: ['Upgrade PC'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
  {
    slug: 'kit-thermal-paste',
    name: 'Kit Thermal Paste',
    category: 'Upgrade',
    price: 65000,
    priceStrike: 0,
    stock: 'Ready stock',
    images: ['/img/p_thermal.jpg'],
    summary: 'Thermal paste dan perlengkapan pemasangan.',
    highlights: ['Termasuk spatula dan pembersih'],
    specs: [{ label: 'Isi', value: '4 gram' }],
    description: '',
    suitableFor: ['Perawatan laptop dan PC'],
    tokopediaUrl: TOKOPEDIA,
    featured: false,
  },
];

export const defaultArticles: Article[] = [
  {
    slug: 'rekomendasi-rakit-pc-gaming-low-mid-high',
    title: 'Rekomendasi rakit PC gaming: low, mid, dan high',
    category: 'PC',
    image: '/img/g_pc.jpg',
    excerpt: 'Spek rakit PC gaming yang masih worth it saat harga RAM dan GPU naik, lengkap dengan kisaran biaya per kelas.',
    date: '2026-12-24',
    published: true,
    body: `Harga RAM, SSD, dan kartu grafis naik tajam sepanjang 2026. Akibatnya, banyak daftar rakitan dari awal tahun sudah tidak sesuai. Tiga rakitan di bawah disusun dari harga toko online pada Desember 2026.

## Ringkasan per kelas
- **Low, Rp9 - 10,5 juta:** Ryzen 5 5600GT, RAM 16GB DDR4, SSD 512GB, tanpa GPU tambahan.
- **Mid, Rp20 - 24 juta:** Ryzen 5 5600, RAM 16GB DDR4, SSD 1TB, RX 9060 XT 16GB.
- **High, Rp44 - 50 juta:** Ryzen 7 7800X3D, RAM 32GB DDR5, SSD 1TB, RX 9070 XT 16GB.

Kisaran ini belum termasuk monitor, keyboard, mouse, lisensi Windows, dan jasa rakit.

## Low: mulai tanpa GPU
Ryzen 5 5600GT punya grafis bawaan yang cukup untuk game esports 1080p dengan pengaturan rendah sampai menengah. Pasang RAM dua keping (2x8GB), karena grafis bawaan memakai RAM sebagai memorinya. Saat anggaran siap, tambahkan GPU kelas RX 7600.

## Mid: utamakan GPU
Untuk game AAA, GPU lebih menentukan daripada prosesor terbaru. Karena itu rakitan ini tetap memakai DDR4 dan mengalihkan anggaran ke GPU dengan VRAM 16GB. Alternatif yang lebih hemat adalah RTX 5060 8GB.

## High: 1440p dan 4K
Ryzen 7 7800X3D dirancang untuk gaming berkat cache yang besar. Pasangannya RX 9070 XT 16GB, yang jauh lebih murah dari RTX 5070 Ti di toko online.

## Sebelum membeli
1. Tentukan resolusi dan refresh rate monitor lebih dulu.
2. Jangan menghemat PSU. Pilih yang bersertifikat 80+ dan bergaransi.
3. Cek harga RAM dan SSD pada hari pembelian, karena perubahannya paling cepat.

Kirim anggaran dan daftar game Anda ke admin untuk penawaran terbaru, atau lihat halaman [rakit PC gaming](/layanan/upgrade-rakit-pc).`,
  },
  {
    slug: 'keyboard-ketik-dobel-penyebab-dan-biaya-servis',
    title: 'Keyboard ketik dobel: penyebab, solusi, dan biaya servis',
    category: 'Keyboard',
    image: '/img/f_kb.jpg',
    excerpt: 'Satu huruf muncul dua kali? Kenali penyebab chatter pada keyboard mechanical dan hitung biaya ganti switch-nya.',
    date: '2026-12-23',
    published: true,
    body: `Keyboard mechanical yang mengetik dua huruf dalam satu tekanan mengalami chatter. Penyebabnya paling sering ada di switch, bukan di komputer.

## Penyebab umum
- Kontak logam di dalam switch aus atau kotor.
- Cairan atau debu masuk ke switch.
- Solderan retak, atau kaki switch hot-swap tidak masuk sempurna.

## Cek sendiri lebih dulu
1. Coba keyboard di komputer lain untuk memastikan masalahnya bukan pada sistem.
2. Lepas keycap, lalu bersihkan debu di sekitar switch.
3. Pada keyboard hot-swap, tukar switch bermasalah dengan switch dari tombol lain. Jika masalahnya ikut pindah, switch tersebut perlu diganti.

## Biaya ganti switch
- Di bawah 10 tombol: **Rp15.000 per tombol**. Contoh: 4 tombol = Rp60.000.
- 10 tombol atau lebih: **Rp12.000 per tombol**. Contoh: 12 tombol = Rp144.000.

Jika masalahnya ada di PCB, biayanya ditentukan setelah pengecekan. Selengkapnya ada di halaman [servis keyboard](/layanan/servis-keyboard).`,
  },
  {
    slug: 'laptop-lemot-ganti-ssd-atau-tambah-ram',
    title: 'Laptop lemot: ganti SSD atau tambah RAM?',
    category: 'Laptop',
    image: '/img/c_laptop.jpg',
    excerpt: 'Cara menentukan upgrade yang tepat sebelum membeli komponen, beserta biaya pemasangannya.',
    date: '2026-12-22',
    published: true,
    body: `SSD dan RAM mengatasi masalah yang berbeda. Harga keduanya sedang naik, jadi pastikan dulu bagian mana yang menghambat laptop Anda.

## Pilih SSD jika
- Laptop masih memakai hard disk (HDD).
- Booting dan membuka aplikasi terasa lama.
- Task Manager menunjukkan Disk sering mendekati 100%.

## Tambah RAM jika
- Laptop sudah memakai SSD, tetapi berat saat membuka banyak tab atau aplikasi.
- Task Manager menunjukkan Memory sering di atas 80%.
- Laptop punya slot RAM kosong. Beberapa laptop tipis memakai RAM yang disolder dan tidak bisa ditambah.

## Bukan keduanya
Jika laptop hanya melambat setelah terasa panas, penyebabnya bisa debu atau thermal paste yang kering. Baca [tanda thermal paste perlu diganti](/artikel/tanda-thermal-paste-laptop-perlu-diganti).

## Biaya pemasangan
- Jasa pemasangan RAM: **Rp50.000**.
- Jasa pemasangan SSD, termasuk Windows dan Office: **Rp100.000**.
- Backup atau pemindahan data: **Rp50.000**.

Harga di atas belum termasuk komponen. Lihat daftar lengkapnya di halaman [servis laptop](/layanan/servis-laptop).`,
  },
  {
    slug: 'cek-spesifikasi-laptop-sebelum-instal-game',
    title: 'Cek spesifikasi laptop sebelum instal game',
    category: 'Tips',
    image: '/img/g_esport.jpg',
    excerpt: 'Empat hal yang perlu dicek agar game tidak gagal terpasang atau patah-patah di laptop Anda.',
    date: '2026-12-21',
    published: true,
    body: `Game gagal dibuka atau patah-patah sering kali karena spesifikasi laptop belum memenuhi syarat minimum. Cek empat hal ini sebelum menginstal.

## Yang perlu dicek
1. **Prosesor dan RAM.** Buka Task Manager, lalu lihat tab Performance.
2. **Kartu grafis.** Di tab yang sama, lihat bagian GPU. Laptop gaming biasanya menampilkan dua GPU.
3. **Sisa penyimpanan.** Game besar bisa memakan lebih dari 100GB, dan sebaiknya dipasang di SSD.
4. **Versi Windows dan driver.** Perbarui driver kartu grafis sebelum memasang game baru.

Bandingkan hasilnya dengan spesifikasi minimum di halaman resmi game.

## Jika spesifikasinya kurang
Turunkan resolusi dan kualitas grafis lebih dulu. Jika RAM atau penyimpanan yang kurang, keduanya sering kali masih bisa di-upgrade.

## Biaya instal
Jasa instal game dan aplikasi **Rp5.000 - 30.000 per aplikasi**. Kirim tipe laptop dan judul gamenya ke admin, atau lihat halaman [instal game dan aplikasi](/layanan/instal-aplikasi).`,
  },
  {
    slug: 'mouse-double-click-penyebab-dan-cara-memperbaiki',
    title: 'Mouse double click: penyebab, cara memperbaiki, dan biayanya',
    category: 'Mouse',
    image: '/img/lk_mouse.jpg',
    excerpt: 'Klik terbaca dua kali? Ini penyebab paling umum dan kapan switch perlu diganti.',
    date: '2026-12-01',
    published: true,
    body: `Mouse double click terjadi ketika satu kali klik terbaca dua kali oleh komputer. Masalah ini sering muncul pada mouse yang sudah dipakai lama, terutama untuk gaming.

## Penyebab paling umum
- Switch klik sudah aus karena pemakaian.
- Kotoran atau oksidasi pada kontak switch.
- Pengaturan double click speed di sistem operasi terlalu sensitif.

## Cara memastikan
Buka situs tes klik mouse, lalu klik satu kali secara perlahan. Jika tercatat dua klik, kemungkinan besar switch sudah perlu diganti.

## Solusi dan biaya
Penggantian switch adalah solusi paling tahan lama. Di MDFKINGPC, perbaikan 1 tombol **Rp65.000 - 100.000** dan 2 tombol **Rp90.000 - 160.000**, sudah termasuk sparepart. Rinciannya ada di halaman [servis mouse](/layanan/servis-mouse).

Kirim tipe mouse Anda ke WhatsApp untuk pengecekan gratis.`,
  },
  {
    slug: 'tanda-thermal-paste-laptop-perlu-diganti',
    title: '5 tanda thermal paste laptop perlu diganti',
    category: 'Laptop',
    image: '/img/lk_lap.jpg',
    excerpt: 'Laptop cepat panas dan kipas berisik? Bisa jadi thermal paste sudah mengering.',
    date: '2026-11-24',
    published: true,
    body: `Thermal paste membantu memindahkan panas dari prosesor ke pendingin. Seiring waktu, pasta ini mengering dan kinerjanya menurun.

## Tanda-tandanya
1. Laptop terasa panas meski hanya dipakai ringan.
2. Kipas berputar kencang dan berisik.
3. Performa turun saat bermain game (throttling).
4. Laptop mati sendiri saat beban berat.
5. Terakhir diganti lebih dari 2 tahun lalu.

## Apa yang dilakukan saat servis
Laptop dibongkar, debu pada kipas dan heatsink dibersihkan, lalu thermal paste lama diganti yang baru. Biaya cleaning + thermal paste **Rp100.000 - 300.000**, tergantung tipe laptop. Lihat daftar lengkapnya di halaman [servis laptop](/layanan/servis-laptop).`,
  },
  {
    slug: 'analog-stik-drift-diperbaiki-atau-diganti',
    title: 'Analog stik drift: diperbaiki atau diganti?',
    category: 'Joystick',
    image: '/img/lk_ctrl.jpg',
    excerpt: 'Karakter bergerak sendiri? Pahami pilihan perbaikan analog drift sebelum membeli stik baru.',
    date: '2026-11-18',
    published: true,
    body: `Analog drift membuat karakter atau kamera bergerak sendiri tanpa disentuh. Masalah ini umum terjadi pada stik PS4, PS5, dan Xbox.

## Penyebab
- Komponen potensiometer di dalam analog aus.
- Debu dan kotoran masuk ke modul analog.

## Pilihan perbaikan
Untuk drift ringan, pembersihan kadang cukup. Jika komponen sudah aus, modul analog diganti. Biaya ganti 1 analog **Rp50.000 - 75.000**, jauh lebih hemat dibanding membeli stik baru. Lihat halaman [servis joystick](/layanan/servis-joystick).`,
  },
];

export const defaultPresets: InvoicePreset[] = [
  { category: 'Mouse', name: 'Perbaikan 1 tombol', price: 65000 },
  { category: 'Mouse', name: 'Perbaikan 2 tombol', price: 90000 },
  { category: 'Mouse', name: 'Perbaikan scroll', price: 65000 },
  { category: 'Mouse', name: 'Encoder Standard', price: 15000 },
  { category: 'Mouse', name: 'Encoder TTC Gold', price: 35000 },
  { category: 'Mouse', name: 'Switch Omron Japan', price: 30000 },
  { category: 'Mouse', name: 'Switch Kailh Samurai', price: 30000 },
  { category: 'Mouse', name: 'Switch HCNHK', price: 40000 },
  { category: 'Mouse', name: 'Jasa ganti baterai', price: 40000 },
  { category: 'Keyboard', name: 'Ganti switch (per tombol)', price: 15000 },
  { category: 'Keyboard', name: 'Ganti switch 10+ (per tombol)', price: 12000 },
  { category: 'Keyboard', name: 'Perbaikan LED', price: 30000 },
  { category: 'Keyboard', name: 'Cleaning', price: 25000 },
  { category: 'Joystick', name: 'Ganti 1 analog', price: 60000 },
  { category: 'Joystick', name: 'Ganti 2 analog', price: 100000 },
  { category: 'Joystick', name: 'Perbaikan tombol', price: 50000 },
  { category: 'Laptop & PC', name: 'Cleaning + thermal paste', price: 100000 },
  { category: 'Laptop & PC', name: 'Jasa pemasangan RAM', price: 50000 },
  { category: 'Laptop & PC', name: 'Jasa pemasangan SSD (Windows + Office)', price: 100000 },
  { category: 'Laptop & PC', name: 'Backup / pemindahan data', price: 50000 },
  { category: 'Laptop & PC', name: 'Instal ulang Windows', price: 75000 },
  { category: 'Umum', name: 'Bongkar pasang', price: 10000 },
  { category: 'Umum', name: 'Pengecekan / kerusakan lainnya', price: 50000 },
  { category: 'Umum', name: 'Antar jemput barang', price: 20000 },
];

export const defaultContent: SiteContent = {
  settings: defaultSettings,
  services: defaultServices,
  prices: defaultPrices,
  products: defaultProducts,
  articles: defaultArticles,
  presets: defaultPresets,
};
