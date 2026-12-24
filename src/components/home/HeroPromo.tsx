'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Promo } from '@/content/types';
import { cx, waLink } from '@/lib/format';

const DELAY = 5500;

/** Banner foto di beranda. Berganti otomatis, berhenti saat disorot atau setelah penanda diklik. */
export function HeroPromo({ promos, whatsapp }: { promos: Promo[]; whatsapp: string }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState(false);
  const n = promos.length;
  const paused = hover || manual || n < 2;
  const next = useCallback(() => setI((v) => (v + 1) % n), [n]);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(next, DELAY);
    return () => clearTimeout(t);
  }, [i, paused, next]);

  return (
    <div
      className="hm-promo fixed-palette"
      role="group"
      aria-roledescription="carousel"
      aria-label="Promo"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      {promos.map((p, k) => (
        <div key={p.title + k} className={cx('hm-slide', k === i && 'is-on')} aria-hidden={k !== i}>
          <div className="hm-photo">
            <Image src={p.image} alt="" fill priority={k === 0} sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" />
          </div>
          <div className="hm-copy">
            {p.badge && <p className={cx('hm-badge', p.badge.length > 4 && 'is-long')}>{p.badge}</p>}
            <h2 className="font-heading">{p.title}</h2>
            <p>{p.text}</p>
            <a href={waLink(whatsapp, p.message)} target="_blank" rel="noopener noreferrer" className={p.badge ? 'btn-white' : 'btn-primary'} tabIndex={k === i ? 0 : -1}>
              {p.button} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      ))}
      {n > 1 && (
        <div className="hm-dots">
          {promos.map((p, k) => (
            <button
              key={k}
              type="button"
              aria-label={`Slide ${k + 1}: ${p.title}`}
              aria-current={k === i}
              onClick={() => {
                setManual(true);
                setI(k);
              }}
            >
              <span className={cx(k === i && 'is-on', paused && 'is-still')} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
