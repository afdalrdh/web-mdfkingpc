'use client';

import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from 'react';

interface Props {
  as?: ElementType;
  delay?: number; // ms, untuk stagger (kelipatan 60)
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}

/**
 * Fade + naik 16px.
 * - Elemen yang sudah terlihat di layar saat halaman dibuka langsung dianimasikan bersamaan
 *   (tidak menunggu scroll), jadi tidak ada kartu yang "telat" muncul sendiri.
 * - Elemen di bawah layar dianimasikan saat mulai masuk viewport.
 * Menghormati prefers-reduced-motion lewat CSS.
 */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, style }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.classList.add('is-in');

    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight || typeof IntersectionObserver === 'undefined') {
      // Satu frame jeda supaya transisi tetap berjalan setelah render pertama.
      const id = requestAnimationFrame(() => requestAnimationFrame(show));
      return () => cancelAnimationFrame(id);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ ...style, ['--reveal-delay' as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
