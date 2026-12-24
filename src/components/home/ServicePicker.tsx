'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { isCutout } from '@/lib/visual';

export interface PickItem {
  slug: string;
  name: string;
  price: string;
  text: string;
  image: string;
}

/** Daftar servis interaktif. Berganti sendiri sampai pengunjung memilih. */
export function ServicePicker({ items }: { items: PickItem[] }) {
  const [i, setI] = useState(0);
  const [manual, setManual] = useState(false);
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setSeen(e[0].isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (manual || !seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % items.length), 3200);
    return () => clearTimeout(t);
  }, [i, manual, seen, items.length]);

  const pick = (k: number) => {
    setManual(true);
    setI(k);
  };
  return (
    <div className="hm-pick">
      <div>
        <h2 className="font-title text-h3">Pilih perangkat yang bermasalah</h2>
        <ul className="mt-5">
          {items.map((s, k) => (
            <li key={s.slug} className={cx('hm-row', k === i && 'is-on')}>
              <button type="button" aria-expanded={k === i} aria-controls={`servis-${s.slug}`} onClick={() => pick(k)} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(k)}>
                <span className="font-heading">{s.name}</span>
                <span className="hm-price">{s.price}</span>
              </button>
              <div id={`servis-${s.slug}`} className="hm-more">
                <div>
                  <p>{s.text}</p>
                  <Link href={`/layanan/${s.slug}`}>Lihat detail servis</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div ref={stage} className="hm-stage" aria-hidden>
        {items.map((s, k) => (
          <div key={s.slug} className={cx('hm-obj', k === i && 'is-on')}>
            <Image src={s.image} alt="" fill sizes="(min-width:1024px) 32vw, 60vw" className={isCutout(s.image) ? 'object-contain' : 'rounded-md object-cover'} />
          </div>
        ))}
      </div>
    </div>
  );
}
