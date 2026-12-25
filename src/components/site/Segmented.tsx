'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Posisi pilihan aktif di dalam wadahnya. Dipakai untuk penanda yang bergeser. */
function useThumb(value: string) {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useIsoLayout(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const on = el.querySelector<HTMLElement>('[aria-selected="true"]');
      if (on) setBox((b) => (b && b.x === on.offsetLeft && b.w === on.offsetWidth ? b : { x: on.offsetLeft, w: on.offsetWidth }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [value]);
  return { wrap, box };
}

interface Props {
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  line?: boolean; // gaya garis bawah, untuk tab di halaman produk
}

/** Pilihan kategori. Penanda aktif bergeser ke pilihan baru, tidak langsung pindah. */
export function Segmented({ items, value, onChange, label, line }: Props) {
  const { wrap, box } = useThumb(value);
  const pick = (id: string, el: HTMLElement) => {
    onChange(id);
    // Di HP: geser supaya pilihan yang ditekan ada di tengah.
    const w = wrap.current;
    if (w && w.scrollWidth > w.clientWidth) w.scrollTo({ left: el.offsetLeft - (w.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  };
  return (
    <div ref={wrap} role="tablist" aria-label={label} className={`${line ? 'seg-line' : 'seg'}${box ? ' is-ready' : ''}`}>
      {box && <span className="seg-thumb" style={{ width: box.w, transform: `translateX(${box.x}px)` }} aria-hidden />}
      {items.map((it) => (
        <button key={it.id} type="button" role="tab" aria-selected={it.id === value} onClick={(e) => pick(it.id, e.currentTarget)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}
