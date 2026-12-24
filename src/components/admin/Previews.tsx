'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { ProductCard } from '@/components/site/cards';
import type { Product } from '@/content/types';
import type { SectionDef } from './schemas';

const HOST = 'www.mdfkingpc.store';

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-caption font-semibold text-ink-500">{title}</h3>
      {children}
    </section>
  );
}

/** Perkiraan tampilan di kartu toko, hasil Google, dan link WhatsApp. Berubah langsung saat diketik. */
export function Previews({ section, item }: { section: SectionDef; item: any }) {
  const meta =
    section.id === 'produk'
      ? { title: `${item.name || 'Nama produk'} - Rp${Number(item.price || 0).toLocaleString('id-ID')}`, desc: item.summary, img: item.images?.[0], path: 'toko' }
      : section.id === 'servis'
        ? { title: item.metaTitle || item.name || 'Nama servis', desc: item.metaDescription || item.summary, img: item.image, path: 'layanan' }
        : section.id === 'artikel'
          ? { title: item.title || 'Judul artikel', desc: item.excerpt, img: item.image, path: 'artikel' }
          : null;
  if (!meta) return null;
  return (
    <div className="space-y-6">
      {section.id === 'produk' && (
        <Box title="Kartu di website">
          <div className="pointer-events-none max-w-56" aria-hidden>
            <ProductCard p={{ ...(item as Product), name: item.name || 'Nama produk' }} />
          </div>
        </Box>
      )}
      <Box title="Hasil di Google">
        <div className="rounded-sm border border-ink-200 bg-ink-0 p-4">
          <p className="truncate text-caption text-ink-500">
            {HOST} › {meta.path}
          </p>
          <p className="mt-1 line-clamp-2 text-body font-medium leading-snug text-blue-700">{meta.title}</p>
          <p className="mt-1 line-clamp-3 text-caption text-ink-700">{meta.desc || 'Deskripsi belum diisi.'}</p>
        </div>
      </Box>
      <Box title="Saat link dikirim di WhatsApp">
        <div className="overflow-hidden rounded-sm bg-[#d9fdd3] p-1.5">
          <div className="overflow-hidden rounded-[0.5rem] bg-[#cdf2c5]">
            <div className="relative aspect-[1.91/1] bg-ink-200">{meta.img && <Image src={meta.img} alt="" fill sizes="320px" className="object-cover" />}</div>
            <div className="p-2.5">
              <p className="line-clamp-2 text-caption font-semibold text-ink-950">{meta.title}</p>
              <p className="mt-0.5 line-clamp-2 text-caption text-ink-700">{meta.desc}</p>
              <p className="mt-0.5 text-caption text-ink-500">{HOST}</p>
            </div>
          </div>
        </div>
      </Box>
    </div>
  );
}
