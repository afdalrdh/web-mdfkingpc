import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero-glow">
      <div className="container py-24 text-center md:py-32">
        <p className="eyebrow justify-center">404</p>
        <h1 className="font-heading mt-4 text-h1-sm md:text-h1">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-4 max-w-md text-body text-ink-500">Halaman yang Anda cari mungkin sudah dipindahkan. Silakan kembali ke beranda atau lihat layanan kami.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn-primary">
            Ke beranda
          </Link>
          <Link href="/layanan" className="btn-outline">
            Lihat layanan
          </Link>
        </div>
      </div>
    </section>
  );
}
