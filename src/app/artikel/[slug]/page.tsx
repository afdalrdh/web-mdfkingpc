import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { getContent } from '@/lib/content';
import { SITE_URL, formatDate, waLink } from '@/lib/format';
import { renderMarkdown } from '@/lib/markdown';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, SectionHead, ArrowLink } from '@/components/site/ui';
import { ArticleCard, ServiceMiniCard } from '@/components/site/cards';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { articles } = await getContent();
  return articles.filter((a) => a.published).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { articles } = await getContent();
  const a = articles.find((x) => x.slug === params.slug);
  if (!a) return {};
  const m = pageMeta({ title: a.title, description: a.excerpt, path: `/artikel/${a.slug}`, image: a.image });
  return { ...m, openGraph: { ...m.openGraph, type: 'article', publishedTime: a.date } };
}

export default async function ArticleDetail({ params }: { params: { slug: string } }) {
  const { settings, articles, services } = await getContent();
  const a = articles.find((x) => x.slug === params.slug && x.published);
  if (!a) notFound();
  const more = articles.filter((x) => x.published && x.slug !== a.slug).slice(0, 3);
  const svc = services.find((s) => s.name.toLowerCase().includes(a.category.toLowerCase().split(' ')[0])) || services[0];

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    image: a.image.startsWith('http') ? a.image : `${SITE_URL}${a.image}`,
    datePublished: a.date,
    author: { '@type': 'Organization', name: 'MDFKINGPC' },
    publisher: { '@type': 'Organization', name: 'MDFKINGPC', logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` } },
    mainEntityOfPage: `${SITE_URL}/artikel/${a.slug}`,
  };

  return (
    <>
      <article>
        <header className="hero-glow">
          <div className="container max-w-4xl py-10 md:py-16">
            <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Artikel', href: '/artikel' }, { label: a.category }]} />
            <div className="mt-6 flex items-center gap-3 text-caption text-ink-500">
              <span className="chip py-1">{a.category}</span>
              <time dateTime={a.date}>{formatDate(a.date)}</time>
            </div>
            <h1 className="font-heading mt-4 text-h1-sm md:text-h1">{a.title}</h1>
            <p className="mt-5 text-body-l text-ink-500">{a.excerpt}</p>
          </div>
          <div className="container max-w-5xl">
            <div className="relative aspect-video overflow-hidden rounded-lg bg-ink-100">
              <Image src={a.image} alt={a.title} fill priority sizes="(min-width:1024px) 1000px, 100vw" className="object-cover" />
            </div>
          </div>
        </header>
        <div className="container grid max-w-5xl gap-12 py-12 md:py-16 lg:grid-cols-12">
          <div className="prose-article lg:col-span-8">{renderMarkdown(a.body)}</div>
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="card bg-ink-950 p-6 text-ink-0">
                <h2 className="font-heading text-h3">Perlu bantuan?</h2>
                <p className="mt-2 text-body-s text-ink-300">Kirim foto atau video kendala, admin akan membantu memperkirakan biaya.</p>
                <a href={waLink(settings.whatsapp, `Halo MDFKINGPC, saya membaca artikel "${a.title}" dan ingin konsultasi.`)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full">
                  Konsultasi gratis <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
              {svc && <ServiceMiniCard s={svc} />}
            </div>
          </aside>
        </div>
      </article>

      {more.length > 0 && (
        <section className="bg-ink-50 py-16 md:py-22">
          <div className="container">
            <SectionHead eyebrow="Artikel lainnya" title="Baca juga" action={<ArrowLink href="/artikel">Semua artikel</ArrowLink>} />
            <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
              {more.map((m) => (
                <ArticleCard key={m.slug} a={m} />
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd data={articleLd} />
      <JsonLd
        data={breadcrumbLd([
          { name: 'Beranda', path: '/' },
          { name: 'Artikel', path: '/artikel' },
          { name: a.title, path: `/artikel/${a.slug}` },
        ])}
      />
    </>
  );
}
