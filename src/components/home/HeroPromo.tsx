'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import type { Promo } from '@/content/types';
import { cx, waLink } from '@/lib/format';

/** Lama tiap slide. Umumnya 5-7 detik: cukup untuk membaca judul, keterangan, dan tombol. */
const SECONDS = 6;

/** Banner foto di beranda. Garis di pojok terisi pelan; begitu penuh, slide berganti. */
export function HeroPromo({ promos, whatsapp }: { promos: Promo[]; whatsapp: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = promos.length;

  return (
    <div
      className="hm-hero fixed-palette"
      role="group"
      aria-roledescription="carousel"
      aria-label="Promo"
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
        <div className={cx('hm-dots', paused && 'is-paused')}>
          {promos.map((p, k) => (
            <button key={k} type="button" aria-label={`Slide ${k + 1}: ${p.title}`} aria-current={k === i} onClick={() => setI(k)}>
              <span className={cx(k < i && 'is-done')}>
                {k === i && <i style={{ animationDuration: `${SECONDS}s` }} onAnimationEnd={() => setI((v) => (v + 1) % n)} />}
              </span>
            </button>
          ))}
          <button type="button" className="hm-pause" onClick={() => setPaused((v) => !v)} aria-label={paused ? 'Putar slide' : 'Jeda slide'}>
            {paused ? <Play className="h-3.5 w-3.5 fill-current" aria-hidden /> : <Pause className="h-3.5 w-3.5 fill-current" aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
