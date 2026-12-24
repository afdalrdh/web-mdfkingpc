'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Package, Wrench } from 'lucide-react';
import { cx } from '@/lib/format';

const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Menjalankan fn setiap scroll/resize, paling banyak sekali per frame. */
function useScrollFrame(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    let id = 0;
    const ask = () => {
      if (!id)
        id = requestAnimationFrame(() => {
          id = 0;
          ref.current();
        });
    };
    ask();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);
}
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Menghentikan animasi berulang di bagian beranda yang sedang tidak terlihat. */
export function RestOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('is-away', !e.isIntersecting)));
    document.querySelectorAll('.hm-marquee, .hm-say, .hm-pick, .hm-route').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return null;
}

/** H1 beranda: kata menyala satu per satu saat di-scroll. */
export function LitHeading({ text }: { text: string }) {
  const el = useRef<HTMLHeadingElement>(null);
  const words = text.split(' ');
  useScrollFrame(() => {
    const h = el.current;
    if (!h) return;
    const r = h.getBoundingClientRect();
    const k = calm() ? 1 : clamp((window.innerHeight * 0.88 - r.top) / (window.innerHeight * 0.45 + r.height * 0.4));
    Array.from(h.children).forEach((s, i) => (s as HTMLElement).style.setProperty('--o', String(0.2 + 0.8 * clamp(k * (words.length + 2) - i))));
  });
  return (
    <h1 ref={el} className="font-heading">
      {words.map((w, i) => (
        <span key={i}>{w + (i < words.length - 1 ? ' ' : '')}</span>
      ))}
    </h1>
  );
}

/** Foto bergeser pelan mengikuti scroll. */
export function Parallax({ children }: { children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useScrollFrame(() => {
    const n = el.current;
    if (!n?.parentElement || calm()) return;
    const b = n.parentElement.getBoundingClientRect();
    n.style.setProperty('--y', `${-10 * clamp((window.innerHeight - b.top) / (window.innerHeight + b.height))}%`);
  });
  return (
    <div ref={el} className="hm-parallax">
      {children}
    </div>
  );
}

const STEPS = [
  { title: 'Dijemput', text: 'Admin mengatur jadwal', icon: Package },
  { title: 'Diservis', text: 'Biaya disetujui dulu', icon: Wrench },
  { title: 'Diantar', text: 'Perangkat siap dipakai', icon: Check },
];

/** Paket berjalan dari dijemput sampai diantar, mengikuti posisi scroll bagian ini. */
export function PickupRoute({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useScrollFrame(() => {
    const w = wrap.current;
    if (!w) return;
    const r = w.getBoundingClientRect();
    const room = r.height - window.innerHeight;
    const z = calm() || room < 50 ? 1 : clamp(-(r.top - 72) / room);
    const p = z < 0.42 ? clamp((z - 0.06) / 0.32) * 0.5 : 0.5 + clamp((z - 0.54) / 0.34) * 0.5;
    rail.current?.style.setProperty('--p', String(p));
    setStep(p < 0.47 ? 0 : p < 0.97 ? 1 : 2);
  });
  return (
    <section ref={wrap} id="antar-jemput" className="hm-route">
      <div className="hm-stick">
        <div className="container">
          <div className="hm-panel">
            {children}
            <div ref={rail} className="hm-rail" aria-hidden>
              <i />
              <div className="hm-parcel">
                {STEPS.map((s, i) => (
                  <s.icon key={s.title} className={cx(i === step && 'is-on')} />
                ))}
              </div>
            </div>
            <ol className="hm-steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className={cx(i <= step && 'is-on')}>
                  <h3 className="font-title">{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

const CHAT = [
  { me: true, text: 'Kak, mouse saya suka klik dua kali sendiri.' },
  { me: false, text: 'Itu biasanya dari switch. Boleh kirim videonya?' },
  { me: true, text: 'Ini ya. Kira-kira berapa?' },
  { me: false, text: 'Perbaikan satu tombol Rp65.000 sampai Rp100.000. Mau dijemput atau datang ke workshop?' },
];

export function ChatDemo() {
  const el = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const n = el.current;
    if (!n) return;
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) {
        setOn(true);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(n);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={el} className={cx('hm-chat', on && 'is-on')}>
      <p className="text-caption text-ink-500">Contoh percakapan</p>
      {CHAT.map((c, i) => (
        <p key={i} className={c.me ? 'hm-me' : 'hm-ad'} style={{ transitionDelay: `${300 + i * 900}ms` }}>
          {c.text}
        </p>
      ))}
    </div>
  );
}
