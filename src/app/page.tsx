import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import '@/components/home/home.css';
import { getContent } from '@/lib/content';
import { cx, waLink } from '@/lib/format';
import { chipPaths } from '@/lib/pcb';
import { HOME_DESCRIPTION, HOME_TITLE, pageMeta } from '@/lib/seo';
import { serviceCutout, servicePrice } from '@/lib/visual';
import { HeroPromo } from '@/components/home/HeroPromo';
import { ServicePicker } from '@/components/home/ServicePicker';
import { ProductStrip } from '@/components/home/ProductStrip';
import { ChatDemo, LitHeading, Parallax, PickupRoute, RestOffscreen } from '@/components/home/Motion';
import { PcbCorner } from '@/components/site/Pcb';
import { Reveal } from '@/components/site/Reveal';
import { ContactDock } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = { ...pageMeta({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/' }), title: { absolute: HOME_TITLE } };

export default async function HomePage() {
  const { settings, services, products } = await getContent();
  const promos = settings.promos.filter((p) => p.active && p.image);
  const repairs = services.filter((s) => s.slug !== 'upgrade-rakit-pc');
  const stars = settings.ratingStars.split(',').map((n) => Number(n.trim()) || 0);
  const starTotal = stars.reduce((a, b) => a + b, 0) || 1;
  const chip = chipPaths();
  const run = [...services, ...services, ...services, ...services];

  return (
    <>
      {/* HERO: banner + dua pilihan utama */}
      <section className="pt-2">
        <div className="container">
          <div className="hm-bento">
            {promos.length > 0 && <HeroPromo promos={promos} whatsapp={settings.whatsapp} />}
            <Link href="/layanan" className="hm-door" style={{ ['--g' as string]: 'rgb(222 10 32 / 0.36)' }}>
              <h2 className="font-heading">
                Servis
                <br />
                perangkat
              </h2>
              <Image src="/img/cut/joystick.webp" alt="" width={760} height={657} sizes="(min-width:1024px) 18vw, 30vw" style={{ width: '58%', right: '-6%', bottom: '-4%' }} />
              <span className="raised hm-go">
                <ArrowRight className="h-5 w-5" aria-hidden />
              </span>
            </Link>
            <Link href="/toko" className="hm-door" style={{ ['--g' as string]: 'rgb(5 143 247 / 0.36)' }}>
              <h2 className="font-heading">
                Rakit PC
                <br />& aksesori
              </h2>
              <Image src="/img/cut/pc.webp" alt="" width={547} height={760} sizes="(min-width:1024px) 14vw, 24vw" style={{ width: '45%', right: '2%', bottom: '-14%' }} />
              <span className="raised hm-go">
                <ArrowRight className="h-5 w-5" aria-hidden />
              </span>
            </Link>
          </div>
        </div>
        <RestOffscreen />
        <div className="hm-marquee font-heading" aria-hidden>
          <div>
            {run.map((s, i) => (
              <span key={i}>{s.name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* JUDUL UTAMA */}
      <section className="hm-say">
        <svg className="hm-pcb" viewBox="0 0 1440 640" aria-hidden>
          <path d={chip.d} />
        </svg>
        <svg className="hm-pcb is-flow hm-flow" viewBox="0 0 1440 640" aria-hidden>
          {chip.flow.map((d, i) => (
            <path key={i} d={d} pathLength={100} style={{ animationDelay: `${-((i * 1.7) % 6)}s` }} />
          ))}
        </svg>
        <div className="container">
          <LitHeading text={`${settings.heroTitle} ${settings.heroTitleAccent}`} />
          <p>{settings.heroSubtitle}</p>
        </div>
      </section>

      {/* SERVIS */}
      <section className="pb-16 pt-6 md:pb-22 md:pt-10">
        <div className="container">
          <ServicePicker items={repairs.map((s) => ({ slug: s.slug, name: s.name.replace(/^(servis|instal) /i, '').replace(/^./, (c) => c.toUpperCase()), price: servicePrice(s), text: s.summary, image: serviceCutout(s) }))} />
        </div>
      </section>

      {/* RAKIT PC */}
      <section className="pb-16 md:pb-22">
        <div className="container hm-photos">
          <Reveal className="hm-shot">
            <Parallax>
              <Image src="/img/rakit.webp" alt="Merakit komponen di dalam PC" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
            </Parallax>
            <div>
              <h2 className="font-heading">Rakit PC sesuai kebutuhan dan anggaran</h2>
              <p>Pilih spek low, mid, atau high. Harga mengikuti sparepart saat itu.</p>
              <Link href="/layanan/upgrade-rakit-pc" className="btn-blue">
                Lihat rekomendasi <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100} className="hm-shot">
            <Parallax>
              <Image src="/img/bongkar.webp" alt="Membongkar laptop untuk diperbaiki" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
            </Parallax>
            <div>
              <h3 className="font-title text-h3">Anda setuju biayanya dulu, baru kami kerjakan.</h3>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRODUK */}
      <section className="hm-prod">
        <div className="container">
          <ProductStrip products={products} />
          <Link href="/toko" className="btn-white mt-9">
            Semua produk <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* ANTAR JEMPUT */}
      <PickupRoute>
        <PcbCorner className="!w-[33.75rem]" />
        <div className="hm-routehead xl:pr-36">
          <h2 className="font-heading">
            Dijemput, diservis,
            <br />
            diantar kembali
          </h2>
          <div>
            <p>Area Bandung dan Cimahi. Biaya jemput mengikuti jarak.</p>
            <a href={waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin menjadwalkan antar-jemput perangkat.')} target="_blank" rel="noopener noreferrer" className="btn-white">
              Jadwalkan jemput <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </PickupRoute>

      {/* TESTIMONI */}
      <section id="ulasan" className="pt-10 md:pt-14">
        <div className="container">
          <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <h2 className="font-heading text-h2-sm md:text-h1">Kata pelanggan</h2>
            <a href={`${settings.tokopediaUrl.replace(/\/$/, '')}/review`} target="_blank" rel="noopener noreferrer" className="btn-tokped">
              Semua ulasan di Tokopedia <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </Reveal>
          <div className="hm-reviews">
            <Reveal className="hm-review is-score">
              <p>
                <span className="hm-score">{settings.ratingValue}</span>
                <span className="ml-2.5 text-h4 font-semibold text-[#5c5c5c]">dari 5</span>
              </p>
              <p className="mb-6 mt-2 text-body-s text-[#4a4a4a]">
                {settings.ratingCount.toLocaleString('id-ID')} rating dan {settings.reviewCount.toLocaleString('id-ID')} ulasan di Tokopedia. {settings.soldCount.toLocaleString('id-ID')} produk terjual.
              </p>
              <ul className="hm-bars">
                {stars.map((n, i) => (
                  <li key={i}>
                    <span>
                      <span className="sr-only">Bintang </span>
                      {5 - i}
                    </span>
                    <i style={{ ['--v' as string]: `${(n / starTotal) * 100}%` }} />
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            {settings.testimonials.slice(0, 2).map((t, i) => (
              <Reveal key={t.name + i} delay={(i + 1) * 100}>
                <figure className="hm-review">
                  <div className="hm-stars" role="img" aria-label="5 dari 5 bintang">
                    {[0, 1, 2, 3, 4].map((k) => (
                      <Star key={k} className="h-5 w-5" fill="currentColor" strokeWidth={0} />
                    ))}
                  </div>
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    <span className={cx('hm-init', i % 2 === 1 && 'is-red')} aria-hidden>
                      {t.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <span className="block font-bold">{t.name}</span>
                      <span className="block text-body-s text-ink-500">{t.service}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AJAKAN */}
      <section className="py-18 md:py-30">
        <div className="container hm-ask">
          <Reveal>
            <h2 className="font-heading">{settings.ctaTitle}</h2>
            <p className="mb-7 mt-5 max-w-md text-body-l text-ink-500">{settings.ctaText}</p>
            <ContactDock settings={settings} message="Halo MDFKINGPC, saya ingin cek kendala perangkat." />
          </Reveal>
          <ChatDemo />
        </div>
      </section>
    </>
  );
}
