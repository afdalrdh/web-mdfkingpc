import type { Metadata } from 'next';
import { getContent } from '@/lib/content';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, PageHero } from '@/components/site/ui';
import { ArticleCard } from '@/components/site/cards';
import { Reveal } from '@/components/site/Reveal';
import { CtaBand } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Artikel - Panduan & Tips Perawatan Gaming Gear dan Laptop',
  description: 'Panduan merawat mouse, keyboard, joystick, dan laptop. Kenali penyebab kerusakan umum dan kapan perangkat perlu diservis.',
  path: '/artikel',
});

export default async function ArtikelPage() {
  const { settings, articles } = await getContent();
  const list = articles.filter((a) => a.published).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero eyebrow="Artikel" title="Panduan & tips perawatan" text="Kenali penyebab kerusakan umum, cara merawat perangkat, dan kapan perangkat perlu diservis.">
        <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Artikel' }]} />
      </PageHero>
      <section className="py-16 md:py-22">
        <div className="container grid gap-12 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {list.map((a, i) => (
            <Reveal key={a.slug} delay={(i % 3) * 60}>
              <ArticleCard a={a} />
            </Reveal>
          ))}
          {list.length === 0 && <p className="text-body-s text-ink-500">Belum ada artikel.</p>}
        </div>
      </section>
      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Artikel', path: '/artikel' }])} />
    </>
  );
}
