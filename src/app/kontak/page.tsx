import type { Metadata } from 'next';
import { ArrowUpRight, Instagram, Mail, MessageCircle, ShoppingBag } from 'lucide-react';
import { getContent } from '@/lib/content';
import { waLink } from '@/lib/format';
import { mapEmbedUrl } from '@/lib/maps';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { JsonLd, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Kontak & Lokasi Servis di Bandung dan Cimahi',
  description: 'Hubungi MDFKINGPC via WhatsApp 0812-2161-1651. Workshop di Kopo, Bandung dan Melong, Cimahi. Melayani kiriman dari luar kota.',
  path: '/kontak',
  share: 'kontak',
});

export default async function KontakPage() {
  const { settings } = await getContent();
  const channels = [
    { icon: MessageCircle, label: 'WhatsApp', value: settings.whatsappDisplay, href: waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin bertanya.'), primary: true },
    { icon: Instagram, label: 'Instagram', value: `@${settings.instagram}`, href: `https://instagram.com/${settings.instagram}` },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    { icon: ShoppingBag, label: 'Tokopedia', value: 'MDFKINGPC', href: settings.tokopediaUrl, green: true },
  ];
  return (
    <>
      <PageHero crumbs={[{ label: 'Beranda', href: '/' }, { label: 'Kontak & Lokasi' }]} title="Kontak & lokasi" text="Cara tercepat menghubungi kami adalah melalui WhatsApp. Kunjungan ke workshop dengan janji temu terlebih dahulu." />

      <section className="py-16 md:py-22">
        <div className="container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map((c, i) => (
            <Reveal key={c.label} delay={i * 60}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`card card-hover flex h-full flex-col p-6 `}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-sm ${c.primary ? 'raised-red !min-h-0 !p-0' : c.green ? 'btn-tokped !min-h-0 !p-0' : 'raised'}`}>
                  <c.icon className="h-5 w-5" aria-hidden />
                </span>
                <p className={`mt-6 text-caption text-ink-500`}>{c.label}</p>
                <p className="mt-1 flex items-center gap-1 text-body font-semibold">
                  {c.value} <ArrowUpRight className="h-4 w-4" />
                </p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container grid gap-6 lg:grid-cols-2">
          {settings.locations.map((l, i) => (
            <Reveal key={l.name} delay={i * 60} className="card overflow-hidden">
              <iframe
                title={`Peta ${l.name}`}
                src={mapEmbedUrl(l)}
                className="aspect-video w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-6">
                <h2 className="font-title text-h3">{l.name}</h2>
                <p className="mt-2 text-body-s text-ink-500">{l.address}</p>
                <p className="mt-1 text-caption text-ink-500">{l.hours}</p>
                <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-5">
                  Petunjuk arah <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Kontak', path: '/kontak' }])} />
    </>
  );
}
