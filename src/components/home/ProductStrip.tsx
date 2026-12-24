'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/content/types';
import { ProductCard } from '@/components/site/cards';

export function ProductStrip({ products }: { products: Product[] }) {
  const cats = useMemo(() => ['Semua', ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const [cat, setCat] = useState('Semua');
  // "Semua": utamakan produk unggulan, satu per kategori lebih dulu supaya pilihannya beragam.
  const list = useMemo(() => {
    if (cat !== 'Semua') return products.filter((p) => p.category === cat).slice(0, 4);
    const sorted = [...products].sort((a, b) => Number(b.featured) - Number(a.featured));
    const first = sorted.filter((p, i) => sorted.findIndex((x) => x.category === p.category) === i);
    return [...first, ...sorted.filter((p) => !first.includes(p))].slice(0, 4);
  }, [cat, products]);
  return (
    <>
      <div className="hm-prodhead">
        <h2 className="font-heading">Produk</h2>
        <div className="seg" role="group" aria-label="Kategori produk">
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:gap-5 lg:grid-cols-4">
        {list.map((p, i) => (
          <div key={p.slug} className="hm-pop" style={{ animationDelay: `${i * 70}ms` }}>
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </>
  );
}
