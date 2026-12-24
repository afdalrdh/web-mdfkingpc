import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check, MapPin } from 'lucide-react';
import { getContent } from '@/lib/content';
import { SITE_URL, waLink } from '@/lib/format';
import { breadcrumbLd, faqLd, ORG_ID, pageMeta, serviceShare } from '@/lib/seo';
import { Breadcrumbs, JsonLd, SectionHead } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { PriceTable } from '@/components/site/PriceTabs';
import { FaqList } from '@/components/site/Faq';
import { ArticleCard, ServiceMiniCard } from '@/components/site/cards';
import { PcBuilds } from '@/components/site/PcBuilds';
import { articlesForService } from '@/lib/related';
import { CtaBand } from '@/components/site/sections';
import { Visual } from '@/components/site/Visual';
import { serviceCutout, servicePrice } from '@/lib/visual';
import { StickyBar, StickyWa } from '@/components/site/StickyBar';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { services } = await getContent();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { services } = await getContent();
  const s = services.find((x) => x.slug === params.slug);
  if (!s) return {};
  return pageMeta({ title: s.metaTitle || s.name, description: s.metaDescription || s.summary, path: `/layanan/${s.slug}`, share: serviceShare(s) });
}

const PROCESS = [
  { title: 'Pengecekan', text: 'Perangkat dibongkar dan diperiksa untuk menemukan penyebab kendala.' },
  { title: 'Konfirmasi biaya', text: 'Admin menjelaskan kerusakan, pilihan komponen, dan total biaya.' },
  { title: 'Perbaikan', text: 'Komponen diganti atau diperbaiki, lalu perangkat dirakit kembali dengan rapi.' },
  { title: 'Uji & serah terima', text: 'Fungsi perangkat diuji, invoice dikirim, lalu perangkat dikembalikan.' },
];

const PROCESS_BUILD = [
  { title: 'Konsultasi', text: 'Tentukan anggaran, game atau aplikasi, dan monitor yang dipakai.' },
  { title: 'Penawaran harga', text: 'Admin mengirim daftar komponen dengan harga sparepart terbaru.' },
  { title: 'Perakitan', text: 'Komponen dirakit, kabel dirapikan, lalu driver dipasang.' },
  { title: 'Uji & serah terima', text: 'Suhu dan kestabilan diuji, invoice dikirim, lalu PC diserahkan.' },
];

export default async function ServiceDetail({ params }: { params: { slug: string } }) {
  const { settings, services, prices, articles } = await getContent();
  const s = services.find((x) => x.slug === params.slug);
  if (!s) notFound();
  const groups = s.priceGroupIds.map((id) => prices.find((g) => g.id === id)).filter(Boolean) as typeof prices;
  const isRepair = s.slug.startsWith('servis-');
  const process = s.builds?.length ? PROCESS_BUILD : PROCESS;
  const guides = articlesForService(s, articles);
  const minPrice = /^rp/i.test(s.priceFrom) ? Number(s.priceFrom.replace(/\D/g, '')) : 0;
  const related = services.filter((x) => x.slug !== s.slug).slice(0, 3);
  const wa = waLink(settings.whatsapp, `Halo MDFKINGPC, saya ingin konsultasi ${s.name.toLowerCase()}.`);
  const priceText = servicePrice(s);

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    description: s.metaDescription || s.summary,
    serviceType: s.name,
    url: `${SITE_URL}/layanan/${s.slug}`,
    image: serviceShare(s).url,
    areaServed: ['Bandung', 'Cimahi'],
    provider: { '@type': 'Organization', '@id': ORG_ID, name: 'MDFKINGPC' },
    ...(minPrice ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'IDR', lowPrice: minPrice } } : {}),
  };

  return (
    <>
      {/* HERO */}
      <section className="hero-glow">
        <div className="container grid items-center gap-10 py-10 md:py-16 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Layanan', href: '/layanan' }, { label: s.name }]} />
            <h1 className="font-heading mt-5 text-h1-sm md:text-h1">{s.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-body text-ink-500">{s.heroText}</p>
            <dl className="mt-7 grid max-w-md grid-cols-3 gap-4">
              <div>
                <dt className="text-caption text-ink-500">{/^rp/i.test(s.priceFrom) ? 'Mulai' : 'Harga'}</dt>
                <dd className="font-title mt-1 text-h4">
                  {s.priceFrom} {s.priceUnit}
                </dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Pengecekan</dt>
                <dd className="font-title mt-1 text-h4">Gratis</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Cakupan</dt>
                <dd className="font-title mt-1 text-h4">{s.scopeLabel}</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Konsultasi via WhatsApp <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href="#harga" className="btn-outline">
                Lihat harga
              </a>
            </div>
          </div>
          <Reveal className="svc-stage relative aspect-4/3 overflow-hidden rounded-lg bg-card lg:aspect-[1/0.92]" style={{ ['--g' as string]: services.indexOf(s) % 2 ? 'rgb(5 143 247 / 0.36)' : 'rgb(222 10 32 / 0.36)' }}>
            <Visual src={serviceCutout(s)} alt={s.name} priority sizes="(min-width:1024px) 43vw, 100vw" className="svc-obj" />
          </Reveal>
        </div>
        <nav aria-label="Servis lain" className="container pb-12 md:pb-16">
          <ul className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 md:mx-0 md:px-0">
            {services.map((x) => (
              <li key={x.slug} className="shrink-0 lg:flex-1">
                <Link
                  href={`/layanan/${x.slug}`}
                  aria-current={x.slug === s.slug ? 'page' : undefined}
                  className={`flex h-full items-center gap-3 rounded-md bg-card py-2.5 pl-3 pr-4 text-body-s font-semibold leading-tight transition-colors duration-150 ${x.slug === s.slug ? 'text-ink-950 ring-2 ring-inset ring-ink-400' : 'text-ink-500 hover:text-ink-950'}`}
                >
                  <span className="relative block h-10 w-11 shrink-0">
                    <Visual src={serviceCutout(x)} alt="" sizes="44px" className="rounded-sm !p-0" />
                  </span>
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* MASALAH */}
      {s.issues.length > 0 && (
        <section className="bg-ink-50 py-16 md:py-22">
          <div className="container">
            <Reveal>
              <SectionHead title={s.issuesTitle} text={isRepair ? 'Setiap kerusakan diperiksa terlebih dahulu. Berikut jenis kendala yang paling sering kami tangani beserta solusinya.' : 'Ceritakan kebutuhan Anda. Admin membantu memilih pekerjaan yang diperlukan dan menyampaikan biayanya lebih dulu.'} />
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {s.issues.map((it, i) => (
                <Reveal key={i} delay={(i % 3) * 60} className="card flex flex-col p-6">
                  <h3 className="font-title text-h4">{it.title}</h3>
                  <p className="mt-2 flex-1 text-body-s text-ink-500">{it.desc}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink-200 pt-4 text-caption">
                    <span className="flex items-center gap-1.5 text-ink-700">
                      <Check className="h-4 w-4 text-red-500" /> {it.fix}
                    </span>
                    <span className="font-bold text-ink-950">{it.price}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* REKOMENDASI RAKITAN */}
      {s.builds && s.builds.length > 0 && <PcBuilds builds={s.builds} note={s.buildsNote} whatsapp={settings.whatsapp} />}

      {/* HARGA */}
      {groups.length > 0 && (
        <section id="harga" className="py-16 md:py-22">
          <div className={`container grid gap-12 ${groups.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {groups.map((g, i) => (
              <Reveal key={g.id} delay={i * 60} className={`min-w-0 ${groups.length === 3 && i === 1 ? 'lg:row-span-2' : ''}`}>
                <h2 className="font-heading text-h2-sm md:text-h2">{g.title}</h2>
                <div className="mt-6">
                  <PriceTable g={g} />
                </div>
                {g.note && <p className="mt-3 text-caption text-ink-500">{g.note}</p>}
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* PROSES */}
      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <Reveal>
            <SectionHead title={s.processTitle} />
          </Reveal>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 60} className={`border-t-2 pt-5 ${i % 2 ? 'border-blue-500' : 'border-red-500'}`}>
                <h3 className="font-title text-h4">{p.title}</h3>
                <p className="mt-2 text-body-s text-ink-500">{p.text}</p>
              </Reveal>
            ))}
          </ol>
          {s.brands.length > 0 && (
            <div className="mt-12">
              <p className="text-caption font-semibold text-ink-700">Merek yang pernah kami tangani</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {s.brands.map((b) => (
                  <li key={b} className="chip">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* STUDI KASUS */}
      {s.caseStudy && s.caseStudy.title && (
        <section className="py-16 md:py-22">
          <div className="container grid items-center gap-10 lg:grid-cols-2">
            <Reveal className="relative aspect-4/3 overflow-hidden rounded-lg bg-ink-100">
              <Image src={s.caseStudy.image || s.image} alt={s.caseStudy.title} fill sizes="(min-width:1024px) 43vw, 100vw" className="object-cover" />
            </Reveal>
            <Reveal delay={60}>
              <h2 className="font-heading text-h2-sm md:text-h2">{s.caseStudy.title}</h2>
              <p className="mt-4 text-body text-ink-500">{s.caseStudy.desc}</p>
              <div className="mt-6 overflow-hidden rounded-md border border-ink-200">
                <table className="table-clean">
                  <thead>
                    <tr>
                      <th scope="col">Rincian</th>
                      <th scope="col">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.caseStudy.rows.map((r, i) => (
                      <tr key={i} className={i === s.caseStudy!.rows.length - 1 ? 'font-bold' : ''}>
                        <td>{r.label}</td>
                        <td className="font-bold">{r.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* FAQ */}
      {s.faqs.length > 0 && (
        <section className="bg-ink-50 py-16 md:py-22">
          <div className="container grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHead title={`Pertanyaan seputar ${s.name.toLowerCase().replace(/\bpc\b/, 'PC')}`} />
            </div>
            <div className="lg:col-span-8">
              <FaqList items={s.faqs} />
            </div>
          </div>
          <JsonLd data={faqLd(s.faqs)} />
        </section>
      )}

      {/* AREA LAYANAN */}
      <section className="py-16 md:py-22">
        <div className="container">
          <SectionHead
           
            title={`${s.name} di Bandung & Cimahi`}
            text="Datang ke workshop dengan janji temu, atau gunakan antar-jemput. Dari luar kota, perangkat bisa dikirim lewat ekspedisi."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {settings.locations.map((l) => (
              <a key={l.name} href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="card card-hover flex gap-4 p-6">
                <span className="icon-tile">
                  <MapPin className="h-4 w-4" />
                </span>
                <span>
                  <span className="card-title block">{l.name}</span>
                  <span className="card-text mt-1.5 block">{l.address}</span>
                  <span className="card-text mt-1 block">{l.hours}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ARTIKEL TERKAIT */}
      {guides.length > 0 && (
        <section className="bg-ink-50 py-16 md:py-22">
          <div className="container">
            <SectionHead title="Baca sebelum servis" />
            <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-6">
              {guides.map((a) => (
                <ArticleCard key={a.slug} a={a} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TERKAIT */}
      <section className="py-16 md:py-22">
        <div className="container">
          <SectionHead title="Layanan terkait" action={<Link href="/layanan" className="btn-outline">Semua layanan <ArrowUpRight className="h-4 w-4" /></Link>} />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <ServiceMiniCard key={r.slug} s={r} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand settings={settings} title={s.ctaTitle} text="Kirim foto atau video kendala ke WhatsApp, admin akan membantu memperkirakan biaya." message={`Halo MDFKINGPC, saya ingin cek kendala (${s.name}).`} />

      <StickyBar label={s.name} value={priceText}>
        <StickyWa href={wa} />
      </StickyBar>

      <JsonLd data={serviceLd} />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Beranda', path: '/' },
          { name: 'Layanan', path: '/layanan' },
          { name: s.name, path: `/layanan/${s.slug}` },
        ])}
      />
    </>
  );
}
