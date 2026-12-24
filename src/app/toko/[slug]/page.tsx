import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { getContent } from '@/lib/content';
import { SITE_URL, rupiah, waLink } from '@/lib/format';
import { breadcrumbLd, pageMeta, productDescription, productReady, productShare } from '@/lib/seo';
import { ArrowLink, Breadcrumbs, JsonLd, SectionHead } from '@/components/site/ui';
import { ProductGallery } from '@/components/site/ProductGallery';
import { ProductTabs } from '@/components/site/ProductTabs';
import { ProductCard } from '@/components/site/cards';
import { Reveal } from '@/components/site/Reveal';
import { StickyBar } from '@/components/site/StickyBar';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { products } = await getContent();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { products, settings } = await getContent();
  const p = products.find((x) => x.slug === params.slug);
  if (!p) return {};
  const meta = pageMeta({ title: `${p.name} - ${rupiah(p.price)}`, description: productDescription(p), path: `/toko/${p.slug}`, share: productShare(p) });
  return productReady(p, settings) ? meta : { ...meta, robots: { index: false, follow: true } };
}

export default async function ProductDetail({ params }: { params: { slug: string } }) {
  const { settings, products } = await getContent();
  const p = products.find((x) => x.slug === params.slug);
  if (!p) notFound();
  const related = [...products.filter((x) => x.slug !== p.slug && x.category === p.category), ...products.filter((x) => x.slug !== p.slug && x.category !== p.category)].slice(0, 4);
  const tokped = p.tokopediaUrl || settings.tokopediaUrl;
  const wa = waLink(settings.whatsapp, `Halo MDFKINGPC, saya tertarik dengan ${p.name} (${rupiah(p.price)}). Apakah masih tersedia?`);
  const soldOut = p.stock === 'Habis';

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.summary,
    image: p.images.map((i) => (i.startsWith('http') ? i : `${SITE_URL}${i}`)),
    category: p.category,
    // Hanya PC rakitan yang benar-benar buatan MDFKINGPC.
    ...(p.category === 'PC Rakitan' ? { brand: { '@type': 'Brand', name: 'MDFKINGPC' } } : {}),
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: 'IDR',
      availability: soldOut ? 'https://schema.org/OutOfStock' : p.stock === 'Pre-order' ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
      url: `${SITE_URL}/toko/${p.slug}`,
      seller: { '@type': 'Organization', name: 'MDFKINGPC' },
    },
  };

  return (
    <>
      <section>
        <div className="container py-8 md:py-10">
          <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Toko', href: '/toko' }, { label: p.category, href: `/toko?kategori=${encodeURIComponent(p.category)}` }, { label: p.name }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <ProductGallery images={p.images} alt={p.name} />
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="chip">{p.category}</span>
                <span className="chip">
                  <span className={`h-2 w-2 rounded-full ${soldOut ? 'bg-ink-400' : p.stock === 'Pre-order' ? 'bg-blue-500' : 'bg-green-500'}`} />
                  {p.stock}
                </span>
              </div>
              <h1 className="font-heading mt-5 text-h1-sm md:text-h1">{p.name}</h1>
              <p className="font-title mt-4 text-[1.75rem] leading-tight">
                {p.priceStrike > p.price && <span className="mr-3 text-ink-400 line-through">{rupiah(p.priceStrike)}</span>}
                {rupiah(p.price)}
              </p>
              <p className="mt-5 text-body text-ink-500">{p.summary}</p>
              {p.highlights.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3 text-body-s">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-500" /> {h}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <a href={tokped} target="_blank" rel="noopener noreferrer" className={`btn-tokped ${soldOut ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={soldOut}>
                  {soldOut ? 'Stok habis' : 'Beli di Tokopedia'} <ArrowUpRight className="h-4 w-4" />
                </a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline">
                  Tanya via WhatsApp
                </a>
              </div>
              <ul className="mt-6 divide-y divide-ink-200 rounded-md border border-ink-200">
                {[
                  { icon: Truck, t: 'Pengiriman', d: 'Antar langsung area Bandung - Cimahi, luar kota via Tokopedia.' },
                  { icon: CreditCard, t: 'Pembayaran', d: 'Melalui Tokopedia (transfer, e-wallet, atau cicilan).' },
                  { icon: ShieldCheck, t: 'Dukungan', d: 'Konsultasi dan pengecekan gratis di MDFKINGPC.' },
                ].map((x) => (
                  <li key={x.t} className="flex gap-3 p-4">
                    <x.icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" />
                    <div>
                      <p className="text-body-s font-semibold">{x.t}</p>
                      <p className="text-caption text-ink-500">{x.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink-50 py-14 md:py-20">
        <div className="container">
          <ProductTabs p={p} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16 md:py-22">
          <div className="container">
            <SectionHead title="Mungkin Anda juga suka" action={<ArrowLink href="/toko">Lihat semua produk</ArrowLink>} />
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
              {related.map((r, i) => (
                <Reveal key={r.slug} delay={i * 60}>
                  <ProductCard p={r} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <StickyBar label={p.name} value={rupiah(p.price)}>
        <a href={tokped} target="_blank" rel="noopener noreferrer" className="btn-tokped shrink-0 px-4 py-2.5">
          Beli <ArrowUpRight className="h-4 w-4" />
        </a>
      </StickyBar>

      {productReady(p, settings) && <JsonLd data={productLd} />}
      <JsonLd
        data={breadcrumbLd([
          { name: 'Beranda', path: '/' },
          { name: 'Toko', path: '/toko' },
          { name: p.name, path: `/toko/${p.slug}` },
        ])}
      />
    </>
  );
}
