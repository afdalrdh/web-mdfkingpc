import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check } from 'lucide-react';
import { getContent } from '@/lib/content';
import { SITE_URL, waLink } from '@/lib/format';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, SectionHead, StatusPill } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { PriceTable } from '@/components/site/PriceTabs';
import { FaqList } from '@/components/site/Faq';
import { ServiceMiniCard } from '@/components/site/cards';
import { CtaBand } from '@/components/site/sections';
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
  return pageMeta({ title: s.metaTitle || s.name, description: s.metaDescription || s.summary, path: `/layanan/${s.slug}`, image: s.image });
}

const PROCESS = [
  { title: 'Pengecekan', text: 'Perangkat dibongkar dan diperiksa untuk menemukan penyebab kendala.' },
  { title: 'Konfirmasi biaya', text: 'Admin menjelaskan kerusakan, pilihan komponen, dan total biaya.' },
  { title: 'Perbaikan', text: 'Komponen diganti atau diperbaiki, lalu perangkat dirakit kembali dengan rapi.' },
  { title: 'Uji & serah terima', text: 'Fungsi perangkat diuji, invoice dikirim, lalu perangkat dikembalikan.' },
];

export default async function ServiceDetail({ params }: { params: { slug: string } }) {
  const { settings, services, prices } = await getContent();
  const s = services.find((x) => x.slug === params.slug);
  if (!s) notFound();
  const groups = s.priceGroupIds.map((id) => prices.find((g) => g.id === id)).filter(Boolean) as typeof prices;
  const related = services.filter((x) => x.slug !== s.slug).slice(0, 3);
  const wa = waLink(settings.whatsapp, `Halo MDFKINGPC, saya ingin konsultasi ${s.name.toLowerCase()}.`);
  const priceText = `${/^rp/i.test(s.priceFrom) ? 'Mulai ' : ''}${s.priceFrom} ${s.priceUnit}`.trim();

  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    description: s.metaDescription || s.summary,
    serviceType: s.name,
    url: `${SITE_URL}/layanan/${s.slug}`,
    image: `${SITE_URL}${s.image}`,
    areaServed: ['Bandung', 'Cimahi'],
    provider: { '@type': 'LocalBusiness', name: 'MDFKINGPC', url: SITE_URL, telephone: `+${settings.whatsapp}` },
  };

  return (
    <>
      {/* HERO */}
      <section className="hero-glow">
        <div className="container grid items-center gap-10 py-10 md:py-16 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Layanan', href: '/layanan' }, { label: s.name }]} />
            <div className="mt-6">
              <StatusPill>Pengecekan gratis · Bandung & Cimahi</StatusPill>
            </div>
            <h1 className="font-heading mt-5 text-h1-sm md:text-h1">{s.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-body text-ink-500">{s.heroText}</p>
            <dl className="mt-7 grid max-w-md grid-cols-3 gap-4">
              <div>
                <dt className="text-caption text-ink-500">{/^rp/i.test(s.priceFrom) ? 'Mulai' : 'Harga'}</dt>
                <dd className="font-heading mt-1 text-h4">
                  {s.priceFrom} {s.priceUnit}
                </dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Pengecekan</dt>
                <dd className="font-heading mt-1 text-h4">Gratis</dd>
              </div>
              <div>
                <dt className="text-caption text-ink-500">Cakupan</dt>
                <dd className="font-heading mt-1 text-h4">{s.scopeLabel}</dd>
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
          <Reveal className="relative aspect-4/3 overflow-hidden rounded-lg bg-ink-100 lg:aspect-square">
            <Image src={s.image} alt={s.name} fill priority sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* MASALAH */}
      {s.issues.length > 0 && (
        <section className="bg-ink-50 py-16 md:py-22">
          <div className="container">
            <Reveal>
              <SectionHead eyebrow="Kerusakan yang ditangani" title={s.issuesTitle} text="Setiap kerusakan diperiksa terlebih dahulu. Berikut jenis kendala yang paling sering kami tangani beserta solusinya." />
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {s.issues.map((it, i) => (
                <Reveal key={i} delay={(i % 3) * 60} className="card flex flex-col p-6">
                  <h3 className="font-heading text-h4">{it.title}</h3>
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

      {/* HARGA */}
      {groups.length > 0 && (
        <section id="harga" className="py-16 md:py-22">
          <div className={`container grid gap-12 ${groups.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {groups.map((g, i) => (
              <Reveal key={g.id} delay={i * 60}>
                <p className="eyebrow">{i === 0 ? `Harga ${s.name.toLowerCase()}` : 'Pilihan komponen'}</p>
                <h2 className="font-heading mt-3 text-h2-sm md:text-h2">{g.title}</h2>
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
            <SectionHead eyebrow="Proses pengerjaan" title={s.processTitle} />
          </Reveal>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 60} className={`border-t-2 pt-5 ${i === 0 ? 'border-red-500' : 'border-ink-200'}`}>
                <span className="text-caption font-bold text-ink-500">0{i + 1}</span>
                <h3 className="font-heading mt-2 text-h4">{p.title}</h3>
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
              <Image src={s.caseStudy.image || s.image} alt={s.caseStudy.title} fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
            </Reveal>
            <Reveal delay={60}>
              <p className="eyebrow">Contoh pengerjaan</p>
              <h2 className="font-heading mt-3 text-h2-sm md:text-h2">{s.caseStudy.title}</h2>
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
              <SectionHead eyebrow={`FAQ ${s.name.toLowerCase()}`} title={`Pertanyaan seputar ${s.name.replace(/^servis /i, 'servis ').toLowerCase()}`} />
            </div>
            <div className="lg:col-span-8">
              <FaqList items={s.faqs} />
            </div>
          </div>
          <JsonLd data={faqLd(s.faqs)} />
        </section>
      )}

      {/* TERKAIT */}
      <section className="py-16 md:py-22">
        <div className="container">
          <SectionHead eyebrow="Layanan lainnya" title="Layanan terkait" action={<Link href="/layanan" className="btn-outline">Semua layanan <ArrowUpRight className="h-4 w-4" /></Link>} />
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
