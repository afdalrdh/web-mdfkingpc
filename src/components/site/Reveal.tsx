'use client';

import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from 'react';

interface Props {
  as?: ElementType;
  delay?: number; // ms, untuk stagger (kelipatan 60)
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}

/** Fade + naik 16px saat elemen masuk viewport. Menghormati prefers-reduced-motion lewat CSS. */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, style }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-in');
            io.disconnect();
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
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
