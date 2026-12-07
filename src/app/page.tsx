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

function BentoTile({ s, big, className = '' }: { s: Service; big?: boolean; className?: string }) {
  return (
    <Link
      href={`/layanan/${s.slug}`}
      className={`img-zoom group relative block overflow-hidden rounded-md bg-ink-950 text-ink-0 ${big ? 'min-h-96' : 'min-h-56'} ${className}`}
    >
      <Image src={s.cardImage || s.image} alt={s.name} fill sizes={big ? '(min-width:1024px) 440px, 100vw' : '(min-width:1024px) 440px, 100vw'} className="object-cover opacity-80" priority={big} />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-6">
        {big && <p className="text-caption font-semibold text-red-400">Paling banyak dipesan</p>}
        <h3 className={`font-heading mt-1 ${big ? 'text-h2-sm md:text-h2' : 'text-h3'}`}>{s.cardTitle || s.name}</h3>
        <p className="mt-1.5 text-caption text-ink-300">
          {s.summary} · {/^rp/i.test(s.priceFrom) ? 'Mulai ' : ''}
          {s.priceFrom} {s.priceUnit}
        </p>
      </div>
      <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-ink-0/10 opacity-0 backdrop-blur transition-opacity duration-250 group-hover:opacity-100">
        <ArrowUpRight className="h-4 w-4" />
      </span>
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

        {/* BENTO LAYANAN */}
        <div className="container pb-16 md:pb-22">
          <div className="grid gap-3 md:grid-cols-6 md:gap-4">
            {home[0] && (
              <Reveal className="md:col-span-2 md:row-span-2">
                <BentoTile s={home[0]} big className="h-full" />
              </Reveal>
            )}
            {home.slice(1).map((s, i) => (
              <Reveal key={s.slug} delay={(i + 1) * 60} className="md:col-span-2">
                <BentoTile s={s} className="h-full" />
              </Reveal>
            ))}
            <Reveal delay={240} className="grid grid-cols-2 gap-3 md:col-span-2 md:gap-4">
              <div className="card flex flex-col justify-between bg-ink-50 p-5">
                <Search className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-h3 font-extrabold tracking-tight">Rp0</p>
                  <p className="text-caption text-ink-500">Biaya pengecekan</p>
                </div>
              </div>
              <div className="card flex flex-col justify-between bg-ink-50 p-5">
                <Truck className="h-5 w-5 text-red-500" />
                <div>
                  <p className="font-heading text-h4">Antar-jemput</p>
                  <p className="text-caption text-ink-500">Area Bandung - Cimahi</p>
                </div>
              </div>
            </Reveal>
          </div>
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
