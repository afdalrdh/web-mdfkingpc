import type { Metadata } from 'next';
import Image from 'next/image';
import { Check } from 'lucide-react';
import { getContent } from '@/lib/content';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { ArrowLink, Breadcrumbs, JsonLd, SectionHead } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { CtaBand } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Tentang Kami, Servis Gaming Gear Bandung',
  description: 'Mengenal MDFKINGPC, layanan servis gaming gear, laptop, dan PC di Bandung dan Cimahi dengan pengecekan gratis dan invoice resmi.',
  path: '/tentang',
  share: 'tentang',
});

const VALUES = [
  { title: 'Transparan', text: 'Estimasi biaya disampaikan sebelum pengerjaan. Tidak ada biaya tersembunyi.' },
  { title: 'Teliti', text: 'Setiap perangkat diperiksa menyeluruh, bukan hanya kendala yang terlihat.' },
  { title: 'Tercatat', text: 'Setiap servis memiliki nomor tiket dan invoice resmi.' },
];

export default async function TentangPage() {
  const { settings } = await getContent();
  return (
    <>
      <section className="hero-glow">
        <div className="container grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Tentang' }]} />
            <h1 className="font-heading mt-3 text-h1-sm md:text-h1">{settings.aboutTitle}</h1>
            <p className="mt-5 max-w-xl text-body-l text-ink-500">{settings.aboutText}</p>
            <ul className="mt-6 space-y-3">
              {settings.aboutPoints.map((p) => (
                <li key={p} className="flex items-start gap-3 text-body-s">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-500" /> {p}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ArrowLink href="/layanan" variant="primary">
                Lihat layanan
              </ArrowLink>
              <ArrowLink href="/kontak">Kontak & lokasi</ArrowLink>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Reveal className="relative col-span-2 aspect-video overflow-hidden rounded-lg bg-ink-100">
              <Image src="/img/bongkar.webp" alt="Perbaikan komponen di dalam laptop" fill priority sizes="(min-width:1024px) 43vw, 100vw" className="object-cover" />
            </Reveal>
            <Reveal delay={60} className="relative aspect-square overflow-hidden rounded-lg bg-ink-100">
              <Image src="/img/feature.jpg" alt="Perbaikan komponen" fill sizes="(min-width:1024px) 21vw, 50vw" className="object-cover" />
            </Reveal>
            <Reveal delay={120} className="relative aspect-square overflow-hidden rounded-lg bg-ink-100">
              <Image src="/img/intro1.jpg" alt="Perakitan PC" fill sizes="(min-width:1024px) 21vw, 50vw" className="object-cover" />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <SectionHead title="Tiga hal yang kami pegang" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 60} className="card p-6">
                <h3 className="font-title text-h3">{v.title}</h3>
                <p className="mt-2 text-body-s text-ink-500">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-22">
        <div className="container">
          <SectionHead title="Dua workshop, satu standar" />
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {settings.locations.map((l) => (
              <div key={l.name} className="card p-6">
                <h3 className="font-title text-h3">{l.name}</h3>
                <p className="mt-2 text-body-s text-ink-500">{l.address}</p>
                <p className="mt-1 text-caption text-ink-500">{l.hours}</p>
                <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-5">
                  Buka di Google Maps
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Tentang', path: '/tentang' }])} />
    </>
  );
}
