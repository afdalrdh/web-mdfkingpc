import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Search, Truck } from 'lucide-react';
import { getContent } from '@/lib/content';
import { waLink } from '@/lib/format';
import { faqLd } from '@/lib/seo';
import { Reveal } from '@/components/site/Reveal';
import { ArrowLink, JsonLd, SectionHead, StatusPill } from '@/components/site/ui';
import { PriceTabs } from '@/components/site/PriceTabs';
import { ArticleCard, ProductCard } from '@/components/site/cards';
import { FaqList } from '@/components/site/Faq';
import { CtaBand, HandoverChips, OrderSteps } from '@/components/site/sections';
import type { Service } from '@/content/types';

export const revalidate = 300;

function priceLabel(s: Service) {
  const isRp = /^rp/i.test(s.priceFrom);
  return { prefix: isRp ? 'Mulai' : '', value: s.priceFrom, unit: s.priceUnit };
}

/** Kartu layanan bergambar. Struktur sama untuk semua ukuran: label (opsional) → judul → deskripsi → harga. */
function BentoTile({ s, big, index = 0, className = '' }: { s: Service; big?: boolean; index?: number; className?: string }) {
  const price = priceLabel(s);
  return (
    <Link
      href={`/layanan/${s.slug}`}
      className={`fixed-palette group relative flex flex-col justify-end overflow-hidden rounded-lg bg-ink-950 text-ink-0 ring-1 ring-inset ring-ink-800 transition-shadow duration-450 hover:ring-red-500/40 ${big ? 'min-h-[26rem]' : 'min-h-64'} ${className}`}
    >
      <Image
        src={s.cardImage || s.image}
        alt={s.name}
        fill
        sizes="(min-width:1024px) 440px, 100vw"
        className="tile-media object-cover"
        priority
      />
      {/* Color grade merah → biru + cahaya bergerak pelan (delay berbeda tiap kartu) */}
      <div className="tile-grade absolute inset-0" aria-hidden />
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <span className="tile-glow tile-glow--red" style={{ animationDelay: `${-index * 3}s` }} />
        <span className="tile-glow tile-glow--blue" style={{ animationDelay: `${-index * 4}s` }} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/10" aria-hidden />
      <span className="tile-line absolute inset-x-0 top-0 h-px" style={{ animationDelay: `${-index * 1.5}s` }} aria-hidden />
      <div className="relative p-6 md:p-7">
        {big && (
          <span className="mb-3 inline-flex rounded-full bg-red-500 px-3 py-1 text-caption font-semibold text-white">Paling banyak dipesan</span>
        )}
        <h3 className={`font-heading ${big ? 'text-h2-sm md:text-h2' : 'text-h3'}`}>{s.cardTitle || s.name}</h3>
        <p className="mt-2 max-w-sm text-body-s text-ink-300">{s.summary}</p>
        <p className="mt-4 flex items-baseline gap-1.5 border-t border-ink-0/15 pt-4 text-body-s">
          {price.prefix && <span className="text-ink-400">{price.prefix}</span>}
          <span className="font-semibold text-ink-0">{price.value}</span>
          {price.unit && <span className="text-ink-400">{price.unit}</span>}
        </p>
      </div>
      <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-ink-0/10 text-ink-0 backdrop-blur transition-[transform,background-color] duration-250 ease-brand group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-red-500">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

/** Kartu info kecil di bento. Gaya judul & teks sama dengan kartu lain (card-title / card-text). */
function InfoTile({ icon: Icon, title, text, href }: { icon: typeof Search; title: string; text: string; href: string }) {
  return (
    <Link href={href} className="card card-hover group flex h-full min-h-44 flex-col justify-between gap-6 rounded-lg p-5 md:p-6">
      <div className="flex items-start justify-between">
        <span className="icon-tile">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-ink-400 transition-colors duration-150 group-hover:text-red-500" aria-hidden />
      </div>
      <div>
        <h3 className="card-title">{title}</h3>
        <p className="card-text mt-1.5">{text}</p>
      </div>
    </Link>
  );
}

export default async function HomePage() {
  const { settings, services, prices, products, articles } = await getContent();
  const home = services.filter((s) => s.showOnHome).slice(0, 4);
  const featured = (products.filter((p) => p.featured).length ? products.filter((p) => p.featured) : products).slice(0, 4);
  const latest = articles.filter((a) => a.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const priceGroups = prices.filter((g) => g.id !== 'switch');

  return (
    <>
      {/* HERO */}
      <section className="hero-glow">
        <div className="container pb-10 pt-12 text-center md:pb-14 md:pt-20">
          <Reveal>
            <StatusPill>{settings.heroPill}</StatusPill>
          </Reveal>
          <Reveal delay={60}>
            <h1 className="font-heading mx-auto mt-6 max-w-5xl text-h1-sm md:text-h1 lg:text-display">
              {settings.heroTitle}
              <span className="block text-red-500">{settings.heroTitleAccent}</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="mx-auto mt-6 max-w-2xl text-body text-ink-500 md:text-body-l">{settings.heroSubtitle}</p>
          </Reveal>
          <Reveal delay={180} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin konsultasi servis.')} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Konsultasi via WhatsApp <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link href="/harga" className="btn-outline">
              Lihat Daftar Harga
            </Link>
          </Reveal>
        </div>

        {/* BENTO LAYANAN — muncul sebagai satu kesatuan saat halaman dibuka */}
        <div className="container pb-16 md:pb-22">
          <Reveal delay={240} className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-6">
            {home[0] && <BentoTile s={home[0]} big className="md:col-span-2 lg:row-span-2" />}
            {home.slice(1).map((s, i) => (
              <BentoTile key={s.slug} s={s} index={i + 1} className="lg:col-span-2" />
            ))}
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-2">
              <InfoTile
                icon={Search}
                title="Cek kendala gratis"
                text="Diagnosa awal tanpa biaya, estimasi di depan."
                href="/cara-pesan"
              />
              <InfoTile
                icon={Truck}
                title="Antar-jemput"
                text="Bandung & Cimahi. Luar kota via ekspedisi."
                href="/cara-pesan"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ESTIMASI BIAYA */}
      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="Daftar harga"
              title="Estimasi biaya servis"
              text="Harga di bawah adalah tarif jasa dan komponen standar. Biaya akhir dikonfirmasi setelah pengecekan."
            />
          </Reveal>
          <Reveal delay={60} className="mt-8">
            <PriceTabs groups={priceGroups} />
          </Reveal>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-caption text-ink-500">{settings.promoNote}</p>
            <ArrowLink href="/harga">Lihat semua harga</ArrowLink>
          </div>
        </div>
      </section>

      {/* CARA PESAN */}
      <section className="py-16 md:py-22">
        <div className="container">
          <Reveal>
            <SectionHead eyebrow="Cara pesan" title="Empat langkah memesan servis" action={<HandoverChips settings={settings} />} />
          </Reveal>
          <div className="mt-10">
            <OrderSteps />
          </div>
        </div>
      </section>

      {/* PRODUK */}
      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <Reveal>
            <SectionHead
              eyebrow="Toko"
              title="Produk pilihan"
              text="PC rakitan, keyboard, keycaps, switch, dan aksesoris. Pembelian melalui Tokopedia resmi MDFKINGPC."
              action={<ArrowLink href="/toko">Lihat semua produk</ArrowLink>}
            />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.slug} delay={i * 60}>
                <ProductCard p={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ARTIKEL */}
      {latest.length > 0 && (
        <section className="py-16 md:py-22">
          <div className="container">
            <Reveal>
              <SectionHead eyebrow="Artikel" title="Panduan & tips perawatan" action={<ArrowLink href="/artikel">Semua artikel</ArrowLink>} />
            </Reveal>
            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
              {latest.map((a, i) => (
                <Reveal key={a.slug} delay={i * 60}>
                  <ArticleCard a={a} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <SectionHead eyebrow="FAQ" title="Pertanyaan umum" text="Belum menemukan jawaban? Hubungi admin melalui WhatsApp." />
            <a href={waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin bertanya.')} target="_blank" rel="noopener noreferrer" className="btn-outline mt-6">
              Tanya admin <ArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
          <Reveal delay={60} className="lg:col-span-8">
            <FaqList items={settings.homeFaqs} />
          </Reveal>
        </div>
        <JsonLd data={faqLd(settings.homeFaqs)} />
      </section>

      <CtaBand settings={settings} />
    </>
  );
}
