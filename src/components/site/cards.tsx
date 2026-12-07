import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Article, Product, Service } from '@/content/types';
import { formatDate, rupiah } from '@/lib/format';

export function ProductCard({ p, priority }: { p: Product; priority?: boolean }) {
  return (
    <Link href={`/toko/${p.slug}`} className="group block">
      <div className="img-zoom relative aspect-square overflow-hidden rounded-md bg-ink-100">
        {p.images[0] && (
          <Image src={p.images[0]} alt={p.name} fill sizes="(min-width:1280px) 300px, (min-width:768px) 33vw, 50vw" className="object-cover" priority={priority} />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-ink-0/90 px-2.5 py-1 text-caption text-ink-700 backdrop-blur">{p.category}</span>
        {p.stock !== 'Ready stock' && (
          <span className="absolute right-3 top-3 rounded-full bg-ink-950 px-2.5 py-1 text-caption text-ink-0">{p.stock}</span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-body-s font-semibold text-ink-950 transition-colors group-hover:text-red-500">{p.name}</h3>
        <p className="text-body-s font-bold text-ink-500">
          {p.priceStrike > p.price && <span className="mr-1.5 font-medium text-ink-400 line-through">{rupiah(p.priceStrike)}</span>}
          {rupiah(p.price)}
        </p>
      </div>
    </Link>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <Link href={`/layanan/${s.slug}`} className="card card-hover group flex flex-col overflow-hidden">
      <div className="img-zoom relative aspect-4/3 overflow-hidden bg-ink-100">
        <Image src={s.cardImage || s.image} alt={s.name} fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-h3">{s.name}</h3>
        <p className="mt-2 flex-1 text-body-s text-ink-500">{s.summary}</p>
        <div className="mt-5 flex items-center justify-between border-t border-ink-200 pt-4">
          <p className="text-body-s">
            <span className="text-ink-500">{/^rp/i.test(s.priceFrom) ? 'Mulai ' : ''}</span>
            <span className="font-bold">
              {s.priceFrom} {s.priceUnit}
            </span>
          </p>
          <span className="flex items-center gap-1 text-body-s font-semibold text-red-500">
            Detail <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ServiceMiniCard({ s }: { s: Service }) {
  return (
    <Link href={`/layanan/${s.slug}`} className="card card-hover group flex items-center gap-4 p-4">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-ink-100">
        <Image src={s.image} alt="" fill sizes="64px" className="object-cover" />
      </div>
      <div>
        <h3 className="font-heading text-h4">{s.name}</h3>
        <p className="text-caption text-ink-500">
          {/^rp/i.test(s.priceFrom) ? 'Mulai ' : ''}
          {s.priceFrom} {s.priceUnit}
        </p>
        <p className="mt-0.5 text-caption font-semibold text-red-500">Lihat detail →</p>
      </div>
    </Link>
  );
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/artikel/${a.slug}`} className="group block">
      <div className="img-zoom relative aspect-video overflow-hidden rounded-md bg-ink-100">
        <Image src={a.image} alt={a.title} fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" />
      </div>
      <div className="mt-4 flex items-center gap-3 text-caption text-ink-500">
        <span className="chip py-1">{a.category}</span>
        <time dateTime={a.date}>{formatDate(a.date)}</time>
      </div>
      <h3 className="font-heading mt-3 text-h4 transition-colors group-hover:text-red-500 md:text-h3">{a.title}</h3>
      <p className="mt-2 text-body-s text-ink-500">{a.excerpt}</p>
      <p className="mt-3 text-caption font-semibold text-red-500">Baca selengkapnya →</p>
    </Link>
  );
}
