'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BatteryFull, Check, CheckCheck, ChevronLeft, Mic, Package, Phone, Play, Wifi, Wrench } from 'lucide-react';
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
    document.querySelectorAll('.hm-hero, .hm-marquee, .hm-rows, .hm-say, .hm-pick, .hm-route').forEach((n) => io.observe(n));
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

interface Bubble {
  guest: boolean;
  text: string;
  time: string;
  video?: boolean;
}
const CHAT: Bubble[] = [
  { guest: true, text: 'Kak, mouse saya suka klik dua kali sendiri.', time: '10.12' },
  { guest: false, text: 'Itu biasanya dari switch. Boleh kirim videonya?', time: '10.13' },
  { guest: true, text: 'Ini ya. Kira-kira berapa?', time: '10.15', video: true },
  { guest: false, text: 'Perbaikan satu tombol Rp65.000 sampai Rp100.000. Mau dijemput atau datang ke workshop?', time: '10.16' },
];

/** Contoh chat di layar HP. Pesan muncul satu per satu, dan admin terlihat mengetik sebelum membalas. */
export function ChatDemo() {
  const el = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const n = el.current;
    if (!n) return;
    if (calm()) {
      setShown(CHAT.length);
      return;
    }
    const io = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        setStarted(true);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(n);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started || shown >= CHAT.length) return;
    const guest = CHAT[shown].guest;
    const a = guest ? undefined : setTimeout(() => setTyping(true), 500);
    const b = setTimeout(
      () => {
        setTyping(false);
        setShown((v) => v + 1);
      },
      guest ? (shown ? 1300 : 300) : 1900,
    );
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [started, shown]);

  return (
    <div ref={el} className="hm-phone" role="img" aria-label={`Contoh percakapan. ${CHAT.map((c) => `${c.guest ? 'Pelanggan' : 'Admin'}: ${c.text}`).join(' ')}`}>
      <div className="hm-screen" aria-hidden>
        <div className="hm-status">
          <span>10.16</span>
          <b />
          <span>
            <Wifi className="h-3.5 w-3.5" />
            <BatteryFull className="h-4 w-4" />
          </span>
        </div>
        <div className="hm-contact">
          <ChevronLeft className="h-5 w-5" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon-192.png" alt="" width={36} height={36} loading="lazy" />
          <p>
            MDFKINGPC
            <small>{typing ? 'sedang mengetik...' : 'online'}</small>
          </p>
          <Phone className="h-4 w-4" />
        </div>
        <div className="hm-chat">
          {CHAT.slice(0, shown).map((c, i) => (
            <div key={i} className={cx('hm-bub', c.guest ? 'is-guest' : 'is-shop')}>
              {c.video && (
                <div className="hm-video">
                  <Image src="/img/cut/mouse.webp" alt="" fill sizes="190px" className="object-contain p-2" />
                  <span>
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                </div>
              )}
              {c.text}
              <time>
                {c.time} {c.guest && <CheckCheck />}
              </time>
            </div>
          ))}
          {typing && (
            <div className="hm-bub is-shop hm-typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        <div className="hm-input">
          <p>Ketik pesan</p>
          <span>
            <Mic className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
