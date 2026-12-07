import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getContent } from '@/lib/content';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, PageHero } from '@/components/site/ui';
import { ShopGrid } from '@/components/site/ShopGrid';
import { CtaBand } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Toko - PC Rakitan, Keyboard, Keycaps, Switch & Mouse',
  description: 'Belanja PC rakitan, keyboard mechanical, keycaps, switch, mouse, dan komponen upgrade dari MDFKINGPC. Pembelian melalui Tokopedia resmi.',
  path: '/toko',
});

export default async function TokoPage() {
  const { settings, products } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="Toko"
        title="Toko MDFKINGPC"
        text="PC rakitan, keyboard, keycaps, switch, dan aksesoris pilihan. Pembelian dan pembayaran melalui Tokopedia resmi MDFKINGPC."
      >
        <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Toko' }]} />
      </PageHero>
      <section className="py-12 md:py-16">
        <div className="container">
          <Suspense fallback={null}>
            <ShopGrid products={products} />
          </Suspense>
        </div>
      </section>
      <CtaBand
        settings={settings}
        title="Butuh rakitan custom?"
        text="Ceritakan kebutuhan dan anggaran Anda. Admin akan menyiapkan rekomendasi spesifikasi."
        message="Halo MDFKINGPC, saya ingin konsultasi rakitan PC custom."
      />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Toko', path: '/toko' }])} />
    </>
  );
}
