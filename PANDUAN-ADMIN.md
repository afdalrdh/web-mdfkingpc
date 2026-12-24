# Panduan Website MDFKINGPC

Website: halaman publik (Beranda, Layanan, Harga, Toko, Cara Pesan, Artikel, Tentang, Kontak) + halaman admin di `/admin`.

## 1. Pasang penghubung Google Sheets (sekali saja, ±10 menit)

Semua konten website dan invoice disimpan di spreadsheet **Servis MDFKINGPC** yang sudah dipakai sekarang.

1. Buka https://script.google.com → **New project**. Beri nama `MDFKINGPC Website API`.
2. Hapus isi `Code.gs`, lalu tempel seluruh isi file `apps-script/WebsiteAPI.gs`.
3. Ganti baris `var API_KEY = 'GANTI-DENGAN-KATA-SANDI-ACAK';` dengan kata sandi acak yang panjang.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Klik **Deploy**, izinkan akses (Advanced → Go to project), lalu salin **Web app URL**.
5. Di Vercel → Project → **Settings → Environment Variables**, isi:
   - `ADMIN_PIN` = PIN untuk masuk admin
   - `SHEETS_API_URL` = Web app URL dari langkah 4
   - `SHEETS_API_KEY` = kata sandi dari langkah 3
   - `NEXT_PUBLIC_SITE_URL` = `https://www.mdfkingpc.store`
6. **Redeploy** project di Vercel.

> Script ini tidak mengubah Apps Script invoice yang sudah ada. Ia hanya membaca `Master_Servis`, menulis ke `Tabel_Detail_Invoice`, dan membuat tab baru `Website_CMS` untuk konten website.
> Jika `WebsiteAPI.gs` diubah: Deploy → Manage deployments → Edit → Version: **New version** → Deploy.

## 2. Membuat invoice dari HP

1. Buka `/admin`, masukkan PIN.
2. Tab **Tiket**: pilih tiket (filter "Belum ada invoice" untuk yang perlu ditagih).
3. Tekan item di **Tambah cepat** (harga otomatis), atau **Item lain** untuk item bebas. Atur qty dan harga.
4. Pelanggan yang ikut promo testimoni punya tombol **Gratiskan bongkar pasang**.
5. Pilih status pengerjaan, lalu **Simpan invoice**. Item ditulis ke `Tabel_Detail_Invoice`; total dan ringkasan tindakan ditulis ke `Master_Servis`.
6. Setelah tersimpan: **Buka invoice** (tampilan Apps Script yang sama seperti sekarang: Kirim WA, Email, Print, PDF), **Kirim WA** langsung ke pelanggan, atau **Salin link**.

Menyimpan ulang tiket yang sama akan mengganti item invoice tiket itu (tidak dobel).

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
| Item invoice cepat | Tombol "Tambah cepat" di halaman invoice |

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
- [ ] Alamat Cimahi: website memakai "Jl. Terusan Karang Sari No.312, Melong", invoice memakai "Jl. Kebon kopi, Blok Citopeng No 312". Samakan.
- [ ] Jam buka dan jawaban FAQ.

## 5. Catatan teknis

- Next.js 14 (App Router) + Tailwind. Font Sora (judul) + Montserrat, disimpan di project.
- Konten dibaca dari Sheets dan di-cache 5 menit; disegarkan otomatis saat disimpan dari admin. Jika Sheets tidak bisa diakses, website tetap tampil memakai konten bawaan (`src/content/defaults.ts`).
- SEO: metadata per halaman, sitemap `/sitemap.xml`, `robots.txt`, schema LocalBusiness, Service, FAQPage, Product, Article, Breadcrumb. Halaman admin `noindex`.
- Halaman lama (`/blog`, `/tentang-kami`, `/pemesanan`, `/rakit-pc`, dll.) dialihkan ke halaman baru. Endpoint API lama dinonaktifkan (410). File komponen lama (`Navbar.tsx`, `AuthModal.tsx`, `mockData.ts`, `prisma/`, dll.) sudah tidak dipakai dan aman dihapus.
