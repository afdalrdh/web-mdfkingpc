'use client';

import { useMemo, useState, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import type { Product } from '@/content/types';
import { ProductCard } from './cards';
import { Dropdown } from './Dropdown';
import { Segmented } from './Segmented';

const SORTS = [
  { id: 'unggulan', label: 'Unggulan' },
  { id: 'termurah', label: 'Harga terendah' },
  { id: 'termahal', label: 'Harga tertinggi' },
];

/** Membaca ?kategori= dari alamat. Sebelum itu siap, ShopView yang sama sudah tampil dari server (lihat toko/page.tsx). */
export function ShopGrid({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [cat, setCat] = useState(params.get('kategori') || 'Semua');
  const [moved, setMoved] = useState(false); // kartu baru beranimasi setelah kategori diganti, bukan saat halaman dibuka

  useEffect(() => {
    setCat(params.get('kategori') || 'Semua');
  }, [params]);

  const pick = (c: string) => {
    setCat(c);
    setMoved(true);
    const q = c === 'Semua' ? '' : `?kategori=${encodeURIComponent(c)}`;
    router.replace(`${pathname}${q}`, { scroll: false });
  };

  return <ShopView products={products} cat={cat} onPick={pick} moved={moved} />;
}

export function ShopView({ products, cat = 'Semua', onPick = () => {}, moved = false }: { products: Product[]; cat?: string; onPick?: (c: string) => void; moved?: boolean }) {
  const cats = useMemo(() => ['Semua', ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const [sort, setSort] = useState('unggulan');
  const list = useMemo(() => {
    const l = products.filter((p) => cat === 'Semua' || p.category === cat);
    if (sort === 'termurah') return [...l].sort((a, b) => a.price - b.price);
    if (sort === 'termahal') return [...l].sort((a, b) => b.price - a.price);
    return [...l].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, cat, sort]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Segmented label="Kategori produk" items={cats.map((c) => ({ id: c, label: c }))} value={cat} onChange={onPick} />
        <Dropdown label="Urutkan" items={SORTS} value={sort} onChange={setSort} />
      </div>
      <p className="mt-6 text-caption text-ink-500">{list.length} produk</p>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-10 lg:grid-cols-4">
        {list.map((p, i) => (
          <div key={`${cat}-${p.slug}`} className={moved ? 'pop' : undefined} style={moved ? { animationDelay: `${Math.min(i, 7) * 50}ms` } : undefined}>
            <ProductCard p={p} priority={i < 4} />
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="py-20 text-center text-body-s text-ink-500">Belum ada produk di kategori ini.</p>}
    </div>
  );
}
