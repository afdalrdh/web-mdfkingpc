# Panduan Website MDFKINGPC

Website: halaman publik (Beranda, Layanan, Harga, Toko, Cara Pesan, Artikel, Tentang, Kontak) + halaman admin di `/admin`.

## 1. Pasang penghubung Google Sheets (sekali saja, ±10 menit)

Semua konten website dan invoice disimpan di spreadsheet **Servis MDFKINGPC** yang sudah dipakai sekarang.

1. Buka https://script.google.com → **New project**. Beri nama `MDFKINGPC Website API`.
2. Hapus isi `Code.gs`, lalu tempel seluruh isi file `apps-script/WebsiteAPI.gs`.
3. Ganti baris `var API_KEY = 'GANTI-DENGAN-KATA-SANDI-ACAK';` dengan kata sandi acak yang panjang.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Klik **Deploy**, izinkan akses (Advanced → Go to project), lalu salin **Web app URL**.
5. Di Vercel → Project → **Settings → Environment Variables**, isi:
   - `ADMIN_PIN` = PIN untuk masuk pertama kali, sebelum akun dibuat
   - `SHEETS_API_URL` = Web app URL dari langkah 4
   - `SHEETS_API_KEY` = kata sandi dari langkah 3
   - `NEXT_PUBLIC_SITE_URL` = `https://www.mdfkingpc.store`
6. **Redeploy** project di Vercel.

> Script ini tidak mengubah Apps Script invoice yang sudah ada. Ia hanya membaca `Master_Servis`, menulis ke `Tabel_Detail_Invoice`, dan membuat tab baru `Website_CMS` untuk konten website.
> Jika `WebsiteAPI.gs` diubah: Deploy → Manage deployments → Edit → Version: **New version** → Deploy.

### Pasang Bisnis.gs: akun, keuangan, dan dashboard (sekali saja)

1. Buka project Apps Script **MDFKINGPC Website API** (bukan "mdfkingpc Form"). Tekan **+** di sebelah Files → **Script** → beri nama `Bisnis`. Hapus isinya, tempel seluruh isi `apps-script/Bisnis.gs`.
2. Di file utama, cari baris yang diawali `default: return json_(` lalu ganti satu baris itu menjadi:
   `default: return bisnis_(p);`
3. Simpan. Di pilihan fungsi bagian atas pilih **siapkanBisnis**, tekan **Run**, izinkan akses kalau diminta.
4. **Deploy → Manage deployments → ikon pensil → New version → Deploy.**
5. Masuk ke `/admin` memakai PIN, buka **Akun & riwayat**, salin kata sandinya, lalu buat akun. Setelah itu PIN tidak berlaku.
6. Masuk sebagai super admin, lalu tekan **Salin sekarang** di dashboard untuk memindahkan data cashflow lama.

Data keuangan disimpan di spreadsheet baru yang privat, **MDFKINGPC Keuangan (Website)**. Jangan diubah langsung di sana kecuali perlu.
Lupa kata sandi super admin: jalankan fungsi `resetAkun` di Apps Script, lalu masuk lagi memakai PIN.

### Hak akses

| Role | Akses |
| --- | --- |
| Super admin | Semua, termasuk akun dan persentase bagi hasil |
| Finance | Tiket, invoice, pembayaran, pengeluaran, transfer |
| Teknisi | Semua tiket, invoice, biaya servis, pendapatan sendiri |
| Admin website | Konten, produk, artikel, promo, testimoni |

Satu orang boleh punya lebih dari satu role.

### Alur servis dan uang

1. **Teknisi**: buka tiket. Tab **Detail servis** berisi kendala, cerita pelanggan, alamat, dan tombol untuk langkah berikutnya. Tulis yang sudah dikerjakan di **Catatan pengerjaan**, buat invoice di tab **Invoice**, lalu isi **Biaya servis** di tab **Pembayaran** (harga beli sparepart dan siapa yang membayarnya, siapa yang antar jemput).
2. **Finance**: setelah pelanggan membayar, buka tiketnya, tab **Pembayaran**, lalu tekan **Catat lunas**. Bagi hasil dihitung otomatis.
3. **Finance**: menu **Keuangan → Transfer** menunjukkan siapa harus ditransfer berapa. Tandai setelah dikirim.
4. Belanja toko (alat, iklan, domain) dicatat di **Keuangan → Pengeluaran**. Kalau ditalangi seseorang, otomatis masuk daftar Transfer.

Pesanan yang batal: **Ubah status → Batalkan pesanan** (atau menu titik tiga di daftar tiket), lalu pilih alasannya. Statusnya di spreadsheet menjadi `6. Dibatalkan`, alasannya ditulis di kolom Tindakan. Tiketnya pindah ke tab **Dibatalkan** dan bisa diaktifkan lagi.

Posisi uang ada di **Keuangan → Ringkasan**: jumlah yang seharusnya ada, dibagi ke kas, dana liburan, dana darurat, dan yang belum ditransfer. Riwayat naik turunnya tiap dana ada di **Keuangan → Buku dana**.

Laba = uang masuk − sparepart − antar jemput. Persentase diubah super admin di **Keuangan → Bagi hasil** dan hanya berlaku untuk pembayaran sesudahnya.

## 2. Membuat dan mengirim invoice

1. Buka menu **Tiket & invoice**, klik baris tiketnya, lalu buka tab **Invoice**. Daftarnya diambil dari `Master_Servis`.
2. Tekan item di **Saran dari form**, atau ketik di kotak **Tambah jasa atau barang**. Nama yang tidak ada di daftar bisa langsung dijadikan item baru. **Potongan harga** nilainya minus. Harganya otomatis dari **Konten website → Daftar harga**, jadi cukup diubah di satu tempat.
   - Kalau pelanggan membawa dua perangkat, tekan **Tambah perangkat** dan ketik namanya, misalnya "Keyboard Rexus". Nama itu jadi baris abu-abu di invoice. Item bisa dipindah lewat titik tiga di kanannya.
3. Pelanggan yang ikut promo punya tombol **Gratiskan bongkar pasang**.
4. Pratinjau di samping (di HP: tab **Pratinjau**) sama dengan PDF yang akan dikirim.
5. Tekan **Simpan & buat PDF**. Rincian ditulis ke `Tabel_Detail_Invoice`, total dan ringkasan ke `Master_Servis`, PDF ke folder Drive **Invoice MDFKINGPC**.
6. Kirim: **Kirim WhatsApp**, **Siapkan email** (draf Gmail dengan PDF terlampir), **Print**, **Buka PDF**, atau **Salin link**.

Menyimpan ulang tiket yang sama mengganti rinciannya (tidak dobel), dan PDF lama diganti yang baru. Tombol "View Invoice" di AppSheet tetap jalan.

### Mengaktifkan tombol "Siapkan email" (sekali saja)

1. Buka project Apps Script invoice (**mdfkingpc Form**) → tanda **+** di sebelah Files → **Script** → beri nama `InvoiceWebsite`.
2. Hapus isinya, tempel seluruh isi `apps-script/InvoiceWebsite.gs`, simpan. `Code.gs` dan `Logo.gs` tidak diubah.
3. **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy.** Jangan pakai "New deployment", karena link-nya akan berubah.

Kalau alamat, rekening, atau tata letak invoice diubah, ubah di dua tempat: `Code.gs` dan `src/lib/invoice.ts`.

## 3. Mengubah konten website

Buka `/admin/konten`. Menunya mengikuti bagian website:

| Menu | Isi |
| --- | --- |
| Banner & promo | Slide foto di paling atas beranda. Matikan sakelarnya saat promo berakhir |
| Teks beranda | Judul utama dan ajakan chat |
| Testimoni | Ulasan pelanggan dan angka rating Tokopedia |
| Kontak & lokasi | WhatsApp, Instagram, email, alamat, jam buka |
| Tentang & tanya jawab | Halaman Tentang dan FAQ |
| Produk | Harga, stok, dan "Di beranda" bisa diubah langsung dari daftar. Tekan Ubah untuk foto dan spesifikasi |
| Halaman servis | Isi halaman tiap servis, termasuk judul dan deskripsi di Google |
| Daftar harga | Tabel harga. Bisa tempel langsung dari Excel atau Google Sheets |
| Artikel | Tulisan panduan, dengan tombol Subjudul, Tebal, Poin, Link, dan Lihat hasil |
| Item tambahan invoice | Pilihan di invoice yang tidak ada di daftar harga website, misalnya antar jemput |

Cara menyimpan: setelah ada yang diubah, bilah **Belum disimpan** muncul di bawah. Tekan **Simpan** (atau Ctrl+S). Beberapa bagian bisa diubah dulu lalu disimpan sekaligus. Website ikut berubah dalam beberapa detik.

Bagian yang sudah pernah disimpan dibaca dari Google Sheets, bukan dari kode. Kalau setelah update kode isinya masih versi lama, buka bagian itu, tekan **Pakai isi bawaan website untuk bagian ini**, periksa, lalu Simpan.

Foto yang diunggah disimpan di Google Drive folder **MDFKINGPC Website**.

## 4. Google dan preview link

- **Preview WhatsApp:** setiap halaman punya gambar 1200x630 di `public/og`. Produk atau artikel baru memakai fotonya sendiri secara otomatis.
- WhatsApp menyimpan preview lama untuk sementara. Untuk mengetes ulang, tambahkan `?v=2` di belakang link.
- **Google Search Console** (sekali saja): buka https://search.google.com/search-console, tambah properti `https://www.mdfkingpc.store`, pilih verifikasi **Tag HTML**, salin nilai `content`, isi di Vercel sebagai `GOOGLE_SITE_VERIFICATION`, lalu Redeploy. Setelah terverifikasi, kirim `sitemap.xml` di menu Sitemap.
- Produk yang belum punya link Tokopedia sendiri tidak didaftarkan ke Google. Isi link-nya di admin, nanti otomatis ikut.

Yang masih perlu dicek:

- [ ] Produk di Toko masih **data contoh** (harga, spesifikasi, link). Ganti dengan produk asli.
- [ ] Jam buka dan jawaban FAQ.

## 5. Catatan teknis

- Next.js 14 (App Router) + Tailwind. Font Sora (judul) + Montserrat, disimpan di project.
- Konten dibaca dari Sheets dan di-cache 5 menit; disegarkan otomatis saat disimpan dari admin. Jika Sheets tidak bisa diakses, website tetap tampil memakai konten bawaan (`src/content/defaults.ts`).
- SEO: metadata per halaman, sitemap `/sitemap.xml`, `robots.txt`, schema LocalBusiness, Service, FAQPage, Product, Article, Breadcrumb. Halaman admin `noindex`.
- Halaman lama (`/blog`, `/tentang-kami`, `/pemesanan`, `/rakit-pc`, dll.) dialihkan ke halaman baru. Endpoint API lama dinonaktifkan (410). File komponen lama (`Navbar.tsx`, `AuthModal.tsx`, `mockData.ts`, `prisma/`, dll.) sudah tidak dipakai dan aman dihapus.

## Tampilan admin

- Tombol di kiri atas menciutkan menu samping menjadi ikon. Pilihannya diingat di browser itu.
- Klik judul kolom tabel untuk mengurutkan. Tekan `/` untuk langsung mencari.
- `Ctrl+S` menyimpan di halaman invoice dan konten.
- Komponennya disesuaikan dari Untitled UI React (MIT). Warna dan ukurannya ada di `src/app/admin/admin.css`, dan tidak memengaruhi website publik.
