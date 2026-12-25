import type { Metadata } from 'next';
import { Fragment } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Check, Mail } from 'lucide-react';
import { getContent } from '@/lib/content';
import { waLink } from '@/lib/format';
import { mapEmbedUrl } from '@/lib/maps';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { ArrowLink, Breadcrumbs, JsonLd, SectionHead } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { Brand } from '@/components/site/Brand';
import { MapFrame, SmartImage } from '@/components/site/SmartImage';
import { CtaBand } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Tentang Kami & Lokasi Servis Bandung, Cimahi',
  description: 'MDFKINGPC, servis gaming gear, laptop, dan PC. Workshop di Kopo, Bandung dan Melong, Cimahi. Lihat peta, jam buka, dan kontak WhatsApp.',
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
  const channels = [
    { icon: <Brand name="whatsapp" className="h-11 w-11" />, label: 'WhatsApp', value: settings.whatsappDisplay, href: waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin bertanya.') },
    { icon: <Brand name="instagram" className="h-11 w-11" />, label: 'Instagram', value: `@${settings.instagram}`, href: `https://instagram.com/${settings.instagram}` },
    { icon: <Brand name="tokopedia" onDark className="h-11 w-11" />, label: 'Tokopedia', value: 'MDFKINGPC', href: settings.tokopediaUrl },
    { icon: <Mail className="h-11 w-11 rounded-[0.75rem] bg-ink-950/10 p-2.5" aria-hidden />, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
  ];
  return (
    <>
      <section className="hero-glow">
        <div className="container grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Tentang Kami' }]} />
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
              <ArrowLink href="#lokasi">Lokasi workshop</ArrowLink>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Reveal className="relative col-span-2 aspect-video overflow-hidden rounded-lg bg-ink-100">
              <Image src="/img/bongkar.webp" alt="Perbaikan komponen di dalam laptop" fill priority sizes="(min-width:1024px) 43vw, 100vw" className="object-cover" />
            </Reveal>
            <Reveal delay={60} className="relative aspect-square overflow-hidden rounded-lg bg-ink-100">
              <SmartImage src="/img/feature.jpg" alt="Perbaikan komponen" fill sizes="(min-width:1024px) 21vw, 50vw" className="object-cover" />
            </Reveal>
            <Reveal delay={120} className="relative aspect-square overflow-hidden rounded-lg bg-ink-100">
              <SmartImage src="/img/intro1.jpg" alt="Perakitan PC" fill sizes="(min-width:1024px) 21vw, 50vw" className="object-cover" />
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

      <section id="lokasi" className="scroll-mt-20 py-16 md:py-22">
        <div className="container">
          <SectionHead title="Kontak & lokasi workshop" text="Cara tercepat lewat WhatsApp. Sebelum datang, buat janji dulu supaya admin siap di tempat." />
          <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {channels.map((c, i) => (
              <Reveal key={c.label} delay={i * 60}>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="card card-hover flex h-full flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center">{c.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-caption text-ink-500">{c.label}</span>
                    <span className="block break-words text-caption font-semibold sm:text-body-s">
                      {c.value.split(/(?=@)/).map((part, k) => (
                        <Fragment key={k}>
                          {k > 0 && <wbr />}
                          {part}
                        </Fragment>
                      ))}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {settings.locations.map((l, i) => (
              <Reveal key={l.name} delay={i * 60} className="card flex flex-col overflow-hidden">
                <MapFrame title={`Peta ${l.name}`} src={mapEmbedUrl(l)} />
                <div className="flex flex-1 flex-col items-start p-6">
                  <h3 className="font-title text-h3">{l.name}</h3>
                  <p className="mt-2 text-body-s text-ink-500">{l.address}</p>
                  <p className="mb-5 mt-1 text-body-s text-ink-500">{l.hours}</p>
                  <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-auto">
                    Petunjuk arah <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Tentang Kami', path: '/tentang' }])} />
    </>
  );
}
