'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Product } from '@/content/types';
import { ProductCard } from './cards';
import { cx } from '@/lib/format';

const SORTS = [
  { id: 'unggulan', label: 'Unggulan' },
  { id: 'termurah', label: 'Harga terendah' },
  { id: 'termahal', label: 'Harga tertinggi' },
];

export function ShopGrid({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const cats = useMemo(() => ['Semua', ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const [cat, setCat] = useState(params.get('kategori') || 'Semua');
  const [sort, setSort] = useState('unggulan');

  useEffect(() => {
    setCat(params.get('kategori') || 'Semua');
  }, [params]);

  const pick = (c: string) => {
    setCat(c);
    const q = c === 'Semua' ? '' : `?kategori=${encodeURIComponent(c)}`;
    router.replace(`${pathname}${q}`, { scroll: false });
  };

  const list = useMemo(() => {
    const l = products.filter((p) => cat === 'Semua' || p.category === cat);
    if (sort === 'termurah') return [...l].sort((a, b) => a.price - b.price);
    if (sort === 'termahal') return [...l].sort((a, b) => b.price - a.price);
    return [...l].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, cat, sort]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Kategori produk" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {cats.map((c) => (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={c === cat}
              onClick={() => pick(c)}
              className={cx(
                'shrink-0 rounded-full border px-4 py-2 text-caption font-semibold transition-colors duration-250',
                c === cat ? 'border-ink-950 bg-ink-950 text-ink-0' : 'border-ink-200 bg-ink-0 hover:border-ink-400',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-caption text-ink-500">
          Urutkan
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-ink-200 bg-ink-0 px-3 py-2 text-caption font-semibold text-ink-950">
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-6 text-caption text-ink-500">{list.length} produk</p>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p, i) => (
          <ProductCard key={p.slug} p={p} priority={i < 4} />
        ))}
      </div>
      {list.length === 0 && <p className="py-20 text-center text-body-s text-ink-500">Belum ada produk di kategori ini.</p>}
    </div>
  );
}
