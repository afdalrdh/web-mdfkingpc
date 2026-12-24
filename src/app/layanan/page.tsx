import type { Metadata } from 'next';
import { getContent } from '@/lib/content';
import { pageMeta, breadcrumbLd } from '@/lib/seo';
import { JsonLd, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { ServiceCard } from '@/components/site/cards';
import { CtaBand, OrderSteps } from '@/components/site/sections';
import { SectionHead } from '@/components/site/ui';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Layanan Servis Mouse, Keyboard, Laptop & PC',
  description:
    'Daftar layanan MDFKINGPC di Bandung & Cimahi: servis mouse, keyboard mechanical, joystick, laptop, rakit PC, dan instal game. Pengecekan gratis.',
  path: '/layanan',
  share: 'layanan',
});

export default async function LayananPage() {
  const { settings, services } = await getContent();
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Beranda', href: '/' }, { label: 'Layanan' }]}
        title="Layanan servis gaming gear, laptop & PC"
        text="Setiap perangkat diperiksa lebih dulu. Estimasi biaya disampaikan sebelum pengerjaan, dan setiap pekerjaan dicatat dalam invoice resmi."
       />
      <section className="py-16 md:py-22">
        <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 3) * 60} className="h-full">
              <ServiceCard s={s} index={i} />
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <SectionHead title="Empat langkah memesan servis" />
          <div className="mt-10">
            <OrderSteps />
          </div>
        </div>
      </section>
      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Layanan', path: '/layanan' }])} />
    </>
  );
}
