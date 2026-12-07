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
   - `NEXT_PUBLIC_SITE_URL` = `https://web-mdfkingpc.vercel.app` (ganti ke `https://mdfkingpc.com` setelah domain aktif)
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

Tab **Konten** di admin:

| Bagian | Isi |
| --- | --- |
| Produk | Nama, harga, stok, foto (bisa unggah dari HP), spesifikasi, link Tokopedia, tampil di beranda |
| Layanan | Halaman `/layanan/...`: judul, teks, daftar masalah, FAQ, judul & deskripsi SEO |
| Daftar harga | Tabel harga (beranda, halaman Harga, halaman layanan) |
| Artikel | Tulisan panduan. Format: `## Subjudul`, `- poin`, `1. nomor`, `**tebal**`, `[teks](https://link)` |
| Item invoice cepat | Tombol "Tambah cepat" di halaman invoice |
| Pengaturan umum | WhatsApp, Instagram, email, Tokopedia, alamat, teks beranda, FAQ, halaman Tentang |

Pertama kali, konten masih bawaan dari kode. Buka tiap bagian lalu tekan **Simpan** agar tersimpan ke Google Sheets. Setelah disimpan, website diperbarui otomatis dalam beberapa detik.

Foto yang diunggah dari admin disimpan di Google Drive folder **MDFKINGPC Website** (otomatis dibuat, dibagikan "siapa saja yang punya link").

## 4. Yang perlu dicek sebelum dipromosikan

- [ ] Link Tokopedia toko dan setiap produk (sekarang `https://www.tokopedia.com/mdfkingpc` sebagai contoh).
- [ ] Produk di Toko masih **data contoh** (harga & spesifikasi). Ganti dengan produk asli.
- [ ] Alamat Cimahi: website memakai "Jl. Terusan Karang Sari No.312, Melong", invoice memakai "Jl. Kebon kopi, Blok Citopeng No 312". Samakan.
- [ ] Jam buka di Pengaturan umum → Lokasi.
- [ ] Jawaban FAQ (lama servis, biaya antar-jemput, metode pembayaran).

## 5. Catatan teknis

- Next.js 14 (App Router) + Tailwind. Font Bebas Neue + Montserrat (self-host via `@fontsource`).
- Konten dibaca dari Sheets dan di-cache 5 menit; disegarkan otomatis saat disimpan dari admin. Jika Sheets tidak bisa diakses, website tetap tampil memakai konten bawaan (`src/content/defaults.ts`).
- SEO: metadata per halaman, sitemap `/sitemap.xml`, `robots.txt`, schema LocalBusiness, Service, FAQPage, Product, Article, Breadcrumb. Halaman admin `noindex`.
- Halaman lama (`/blog`, `/tentang-kami`, `/pemesanan`, `/rakit-pc`, dll.) dialihkan ke halaman baru. Endpoint API lama dinonaktifkan (410). File komponen lama (`Navbar.tsx`, `AuthModal.tsx`, `mockData.ts`, `prisma/`, dll.) sudah tidak dipakai dan aman dihapus.
