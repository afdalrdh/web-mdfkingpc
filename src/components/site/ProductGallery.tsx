'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cx } from '@/lib/format';

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const list = images.length ? images : ['/img/box.jpg'];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-ink-100 md:aspect-5/4">
        <Image key={list[i]} src={list[i]} alt={alt} fill priority sizes="(min-width:1024px) 640px, 100vw" className="object-cover" />
      </div>
      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {list.slice(0, 8).map((src, idx) => (
            <button
              key={src + idx}
              type="button"
              onClick={() => setI(idx)}
              aria-label={`Foto ${idx + 1}`}
              className={cx('relative aspect-square overflow-hidden rounded-sm border-2 transition-colors', idx === i ? 'border-ink-950' : 'border-transparent opacity-80 hover:opacity-100')}
            >
              <Image src={src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
