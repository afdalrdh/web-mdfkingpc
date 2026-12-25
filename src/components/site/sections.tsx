import Image from 'next/image';
import { ArrowUpRight, Check, FileText, MessageCircle, Package } from 'lucide-react';
import type { Settings } from '@/content/types';
import { waLink } from '@/lib/format';
import { Brand } from './Brand';
import { PcbCorner } from './Pcb';
import { Reveal } from './Reveal';

/** Deretan tombol kontak: Instagram, Tokopedia, WhatsApp. */
export function ContactDock({ settings, message, label = 'Chat WhatsApp' }: { settings: Settings; message: string; label?: string }) {
  const icon = 'raised flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-[0.9375rem] [--tray:transparent]';
  return (
    <div className="inline-flex gap-2 rounded-[1.5rem] bg-gradient-to-b from-[#2b2b2b] to-[#1a1a1a] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_18px_40px_-14px_rgba(0,0,0,0.6)]">
      <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noopener noreferrer" aria-label={`Instagram @${settings.instagram}`} className={icon}>
        <Brand name="instagram" className="h-[1.625rem] w-[1.625rem]" />
      </a>
      <a href={settings.tokopediaUrl} target="_blank" rel="noopener noreferrer" aria-label="Toko Tokopedia MDFKINGPC" className={icon}>
        <Brand name="tokopedia" className="h-[1.625rem] w-[1.625rem]" />
      </a>
      <a href={waLink(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn-wa h-[3.25rem] rounded-[0.9375rem] px-3.5 sm:px-5 [--tray:transparent]">
        {label} <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );
}

export function CtaBand({ settings, title, text, message }: { settings: Settings; title?: string; text?: string; message?: string }) {
  return (
    <section className="container py-16 md:py-22">
      <Reveal className="relative overflow-hidden rounded-lg bg-card px-6 py-12 md:px-14 md:py-20">
        <div className="cta-glow" aria-hidden />
        <PcbCorner className="opacity-50" />
        <div className="cta-art" aria-hidden>
          <Image src="/img/cut/perangkat.webp" alt="" width={1400} height={1000} sizes="(min-width:1024px) 42vw, 90vw" />
        </div>
        <div className="relative max-w-xl">
          <h2 className="font-heading text-h2-sm md:text-h2">{title || settings.ctaTitle}</h2>
          <p className="mb-7 mt-4 max-w-md text-body text-ink-500">{text || settings.ctaText}</p>
          <ContactDock settings={settings} message={message || 'Halo MDFKINGPC, saya ingin cek kendala perangkat.'} />
        </div>
      </Reveal>
    </section>
  );
}

export const ORDER_STEPS = [
  { icon: MessageCircle, title: 'Hubungi admin', text: 'Ceritakan kendala perangkat melalui WhatsApp. Pengecekan awal gratis.' },
  { icon: FileText, title: 'Isi formulir', text: 'Admin mengirim tautan formulir agar data servis tercatat.' },
  { icon: Package, title: 'Serahkan perangkat', text: 'Datang langsung, gunakan antar-jemput, atau kirim via ekspedisi.' },
  { icon: Check, title: 'Servis & pembayaran', text: 'Invoice dikirim via WhatsApp, lalu perangkat dikembalikan.' },
];

export function OrderSteps() {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ORDER_STEPS.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 60} className="card p-6">
          <span className="icon-tile">
            <s.icon className="h-[1.125rem] w-[1.125rem]" aria-hidden />
          </span>
          <h3 className="card-title mt-8">{s.title}</h3>
          <p className="card-text mt-2">{s.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}
