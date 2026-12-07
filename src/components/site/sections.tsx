import { ArrowUpRight, Check, FileText, MapPin, MessageCircle, Package, Truck } from 'lucide-react';
import type { Settings } from '@/content/types';
import { waLink } from '@/lib/format';
import { Reveal } from './Reveal';

export function CtaBand({ settings, title, text, message }: { settings: Settings; title?: string; text?: string; message?: string }) {
  return (
    <section className="container py-16 md:py-22">
      <Reveal className="relative overflow-hidden rounded-lg bg-ink-950 px-6 py-12 text-ink-0 md:px-14 md:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-red-500/20 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-h2-sm md:text-h2">{title || settings.ctaTitle}</h2>
            <p className="mt-3 text-body text-ink-300">{text || settings.ctaText}</p>
          </div>
          <a
            href={waLink(settings.whatsapp, message || 'Halo MDFKINGPC, saya ingin cek kendala perangkat.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary shrink-0 self-start md:self-auto"
          >
            Konsultasi via WhatsApp <ArrowUpRight className="h-4 w-4" />
          </a>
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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ORDER_STEPS.map((s, i) => (
        <Reveal key={s.title} delay={i * 60} className="card card-hover p-6">
          <div className="flex items-center justify-between">
            <span className={`flex h-9 w-9 items-center justify-center rounded-sm ${i === 0 ? 'bg-red-500 text-ink-0' : 'bg-ink-100 text-ink-950'}`}>
              <s.icon className="h-4 w-4" />
            </span>
            <span className="text-caption font-bold text-ink-400">0{i + 1}</span>
          </div>
          <h3 className="font-heading mt-6 text-h4">{s.title}</h3>
          <p className="mt-2 text-body-s text-ink-500">{s.text}</p>
        </Reveal>
      ))}
    </div>
  );
}

export function HandoverChips({ settings }: { settings: Settings }) {
  return (
    <div className="flex flex-wrap gap-2">
      {settings.locations.map((l) => (
        <a key={l.name} href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="chip hover:border-ink-400">
          <MapPin className="h-3.5 w-3.5" /> {l.name}
        </a>
      ))}
      <span className="chip">
        <Truck className="h-3.5 w-3.5" /> Luar kota · Ekspedisi
      </span>
    </div>
  );
}
