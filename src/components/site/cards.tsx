import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Article, Product, Service } from '@/content/types';
import { formatDate, rupiah } from '@/lib/format';
import { productTint, productVisual, serviceCutout, servicePrice } from '@/lib/visual';
import { Visual } from './Visual';

/** Kartu produk: foto, nama, harga. Status stok hanya tampil jika bukan "Ready stock". */
export function ProductCard({ p, priority }: { p: Product; priority?: boolean }) {
  return (
    <Link href={`/toko/${p.slug}`} className="group block">
      <div className="relative aspect-[1/1.08] overflow-hidden rounded-[1.375rem]" style={{ backgroundColor: productTint(p.category) }}>
        <Visual
          src={productVisual(p)}
          alt={p.name}
          sizes="(min-width:1024px) 21vw, 50vw"
          priority={priority}
          className="transition-transform duration-[900ms] ease-brand group-hover:-rotate-3 group-hover:scale-105"
        />
        {p.stock !== 'Ready stock' && <span className="absolute left-3 top-3 rounded-full bg-[#0a0a0a] px-3 py-1 text-caption font-semibold text-white">{p.stock}</span>}
        <span
          className="raised absolute bottom-4 right-4 hidden h-11 w-11 translate-y-3 items-center justify-center rounded-sm opacity-0 transition-[opacity,transform] duration-250 ease-brand group-hover:translate-y-0 group-hover:opacity-100 md:flex"
          aria-hidden
        >
          <ArrowRight className="h-5 w-5" />
        </span>
      </div>
      <h3 className="mt-4 text-body font-semibold leading-snug md:text-[1.125rem]">{p.name}</h3>
      <p className="mt-0.5 text-body-s opacity-70 md:text-body">
        {p.priceStrike > p.price && <span className="mr-2 line-through opacity-70">{rupiah(p.priceStrike)}</span>}
        {rupiah(p.price)}
      </p>
    </Link>
  );
}

/** Kartu servis dengan gambar potongan. Cahaya merah dan biru bergantian. */
export function ServiceCard({ s, index = 0 }: { s: Service; index?: number }) {
  return (
    <Link href={`/layanan/${s.slug}`} className="card group flex h-full flex-col overflow-hidden">
      <div
        className="relative h-56 overflow-hidden"
        style={{ background: `radial-gradient(60% 75% at 50% 60%, ${index % 2 ? 'rgb(5 143 247 / 0.32)' : 'rgb(222 10 32 / 0.32)'}, transparent)` }}
      >
        <Visual src={serviceCutout(s)} alt={s.name} sizes="(min-width:1024px) 29vw, 100vw" className="!p-7 transition-transform duration-[900ms] ease-brand group-hover:-rotate-3 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-title text-h3">{s.name}</h3>
        <p className="mt-2 flex-1 text-body-s text-ink-500">{s.summary}</p>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-body-s font-semibold">{servicePrice(s)}</p>
          <span className="raised flex h-10 w-10 items-center justify-center rounded-sm" aria-hidden>
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ServiceMiniCard({ s }: { s: Service }) {
  return (
    <Link href={`/layanan/${s.slug}`} className="card group flex items-center gap-4 p-4 transition-colors duration-150 hover:border-ink-300">
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-sm">
        <Visual src={serviceCutout(s)} alt="" sizes="80px" className="!p-0.5" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-title text-h4">{s.name}</h3>
        <p className="mt-0.5 text-body-s text-ink-500">{servicePrice(s)}</p>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-ink-400 transition-transform duration-150 group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/artikel/${a.slug}`} className="group block">
      <div className="img-zoom relative aspect-video overflow-hidden rounded-[1.375rem] bg-ink-100">
        <Image src={a.image} alt={a.title} fill sizes="(min-width:1024px) 29vw, 100vw" className="object-cover" />
      </div>
      <p className="mt-4 text-caption text-ink-500">
        {a.category} · <time dateTime={a.date}>{formatDate(a.date)}</time>
      </p>
      <h3 className="font-title mt-2 text-h4 md:text-h3">{a.title}</h3>
      <p className="mt-2 text-body-s text-ink-500">{a.excerpt}</p>
    </Link>
  );
}
