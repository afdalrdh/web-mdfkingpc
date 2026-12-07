import type { Metadata } from 'next';
import { ArrowUpRight, MapPin, Package, Truck } from 'lucide-react';
import { getContent } from '@/lib/content';
import { waLink } from '@/lib/format';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, PageHero, SectionHead } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { CtaBand, OrderSteps } from '@/components/site/sections';
import { FaqList } from '@/components/site/Faq';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Cara Pesan Servis - Antar Langsung, Antar-Jemput, atau Ekspedisi',
  description:
    'Cara memesan servis di MDFKINGPC: hubungi admin via WhatsApp, isi formulir, lalu serahkan perangkat langsung, lewat antar-jemput, atau kirim via ekspedisi dari luar kota.',
  path: '/cara-pesan',
});

export default async function CaraPesanPage() {
  const { settings } = await getContent();
  const methods = [
    {
      icon: MapPin,
      title: 'Antar langsung',
      text: 'Datang ke workshop Bandung (Kopo) atau Cimahi (Melong). Hubungi admin dulu untuk janji temu.',
      links: settings.locations.map((l) => ({ label: l.name, href: l.mapsUrl })),
    },
    {
      icon: Truck,
      title: 'Antar-jemput',
      text: 'Perangkat dijemput dan diantar kembali ke alamat Anda. Biaya dihitung sesuai jarak dan diinformasikan sebelum penjemputan.',
      links: [],
    },
    {
      icon: Package,
      title: 'Kirim via ekspedisi',
      text: 'Untuk pelanggan luar kota. Kemas perangkat dengan aman, sertakan nomor tiket, lalu kirim ke alamat workshop yang diberikan admin.',
      links: [],
    },
  ];
  const faqs = [
    { q: 'Apakah harus mengisi formulir?', a: 'Ya. Formulir membantu kami mencatat data perangkat dan kendala, sehingga setiap servis memiliki nomor tiket dan invoice resmi.' },
    { q: 'Kapan saya membayar?', a: 'Pembayaran dilakukan setelah servis selesai dan invoice dikirim melalui WhatsApp.' },
    { q: 'Bagaimana jika saya batal setelah pengecekan?', a: 'Tidak apa-apa. Pengecekan gratis, perangkat dikembalikan tanpa biaya servis.' },
    ...settings.homeFaqs.filter((f) => /lama|luar kota/i.test(f.q)),
  ];
  return (
    <>
      <PageHero
        eyebrow="Cara pesan"
        title="Cara memesan servis"
        text="Empat langkah sederhana dari konsultasi hingga perangkat kembali ke tangan Anda."
      >
        <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Cara Pesan' }]} />
      </PageHero>

      <section className="py-16 md:py-22">
        <div className="container">
          <OrderSteps />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={waLink(settings.whatsapp, 'Halo MDFKINGPC, saya ingin memesan servis.')} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Mulai via WhatsApp <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={settings.orderFormUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
              Isi formulir servis <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <SectionHead eyebrow="Penyerahan perangkat" title="Pilih cara menyerahkan perangkat" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {methods.map((m, i) => (
              <Reveal key={m.title} delay={i * 60} className="card p-6">
                <m.icon className="h-5 w-5 text-red-500" />
                <h3 className="font-heading mt-5 text-h3">{m.title}</h3>
                <p className="mt-2 text-body-s text-ink-500">{m.text}</p>
                {m.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {m.links.map((l) => (
                      <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="chip hover:border-ink-400">
                        {l.label} <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-22">
        <div className="container grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="FAQ" title="Pertanyaan seputar pemesanan" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Cara Pesan', path: '/cara-pesan' }])} />
    </>
  );
}
