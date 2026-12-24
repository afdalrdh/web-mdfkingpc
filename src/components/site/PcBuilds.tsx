import { ArrowUpRight } from 'lucide-react';
import type { PcBuild } from '@/content/types';
import { waLink } from '@/lib/format';
import { Reveal } from './Reveal';
import { SectionHead } from './ui';

/** Rekomendasi rakitan per kelas. Isinya diubah dari /admin/konten > Layanan > Rakit & Upgrade PC. */
export function PcBuilds({ builds, note, whatsapp }: { builds: PcBuild[]; note?: string; whatsapp: string }) {
  return (
    <section id="rekomendasi" className="py-16 md:py-22">
      <div className="container">
        <Reveal>
          <SectionHead
           
            title="Rakit PC gaming low, mid, dan high"
            text="Titik awal untuk menentukan anggaran. Setiap komponen bisa diganti sesuai game, monitor, dan kebutuhan Anda."
          />
        </Reveal>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {builds.map((b, i) => (
            <Reveal key={b.tier} delay={i * 60} className="card flex flex-col p-6 md:p-7">
              <p className="text-body-s font-semibold text-ink-500">Kelas {b.tier}</p>
              <h3 className="font-title mt-2 text-h3">{b.title}</h3>
              <p className="font-title mt-3 text-[1.625rem] leading-tight">{b.price}</p>
              <p className="mt-3 text-body-s text-ink-500">{b.target}</p>
              <dl className="mt-6 divide-y divide-ink-200 border-y border-ink-200">
                {b.specs.map((sp) => (
                  <div key={sp.label} className="flex justify-between gap-4 py-2.5 text-body-s">
                    <dt className="shrink-0 text-ink-500">{sp.label}</dt>
                    <dd className="text-right font-semibold text-ink-950">{sp.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mb-6 mt-5 text-body-s text-ink-500">{b.note}</p>
              <a
                href={waLink(whatsapp, `Halo MDFKINGPC, saya ingin tanya harga terbaru rakit PC kelas ${b.tier} (${b.title}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className={i === 1 ? 'btn-blue mt-auto' : 'btn-outline mt-auto'}
              >
                Tanya harga terbaru <ArrowUpRight className="h-4 w-4" />
              </a>
            </Reveal>
          ))}
        </div>
        {note && <p className="mt-6 max-w-prose text-body-s text-ink-500">{note}</p>}
      </div>
    </section>
  );
}
