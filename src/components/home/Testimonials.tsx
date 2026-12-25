import { Star } from 'lucide-react';
import type { Testimonial } from '@/content/types';
import { cx } from '@/lib/format';

interface Fact {
  value: string;
  label: string;
}
type Item = { q: Testimonial; i: number } | { f: Fact };

function Card({ it }: { it: Item }) {
  if ('f' in it)
    return (
      <div className="hm-quote is-fact">
        <p className="font-heading text-h2-sm">{it.f.value}</p>
        <p className="mt-1.5 text-body-s text-ink-500">{it.f.label}</p>
      </div>
    );
  return (
    <figure className="hm-quote">
      <div className="hm-stars" role="img" aria-label="5 dari 5 bintang">
        {[0, 1, 2, 3, 4].map((k) => (
          <Star key={k} className="h-4 w-4" fill="currentColor" strokeWidth={0} />
        ))}
      </div>
      <blockquote>“{it.q.quote}”</blockquote>
      <figcaption>
        <span className={cx('hm-init', it.i % 2 === 1 && 'is-red')} aria-hidden>
          {it.q.name.slice(0, 1).toUpperCase()}
        </span>
        <span>
          <span className="block font-semibold">{it.q.name}</span>
          <span className="block text-ink-500">{it.q.service}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Satu baris yang bergeser terus. Isinya diulang supaya sambungannya tidak terlihat; salinannya disembunyikan dari pembaca layar. */
function Row({ items, back }: { items: Item[]; back?: boolean }) {
  const times = Math.max(1, Math.ceil(9 / items.length));
  const half = Array.from({ length: times }, () => items).flat();
  return (
    <div className={cx('hm-belt', back && 'is-back')} style={{ ['--t' as string]: `${half.length * 7}s` }}>
      {[0, 1].map((k) => (
        <div key={k} aria-hidden={k === 1}>
          {half.map((it, i) => (
            <div key={i} aria-hidden={i >= items.length || undefined}>
              <Card it={it} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Ulasan asli diselingi angka toko. Mulai 6 ulasan, tampil dua baris yang bergerak berlawanan. */
export function Testimonials({ quotes, facts }: { quotes: Testimonial[]; facts: Fact[] }) {
  if (!quotes.length) return null;
  const items: Item[] = [];
  quotes.forEach((q, i) => {
    items.push({ q, i });
    if (facts[i]) items.push({ f: facts[i] });
  });
  facts.slice(quotes.length).forEach((f) => items.push({ f }));
  const mid = quotes.length >= 6 ? Math.ceil(items.length / 2) : items.length;
  return (
    <div className="hm-rows">
      <Row items={items.slice(0, mid)} />
      {mid < items.length && <Row items={items.slice(mid)} back />}
    </div>
  );
}
