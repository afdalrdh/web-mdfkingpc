import type { Metadata } from 'next';
import { Gift, GraduationCap, Percent, Users } from 'lucide-react';
import { getContent } from '@/lib/content';
import { breadcrumbLd, pageMeta } from '@/lib/seo';
import { Breadcrumbs, JsonLd, PageHero } from '@/components/site/ui';
import { Reveal } from '@/components/site/Reveal';
import { PriceTable } from '@/components/site/PriceTabs';
import { CtaBand } from '@/components/site/sections';

export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: 'Daftar Harga Servis Mouse, Keyboard, Joystick & Laptop',
  description:
    'Daftar harga servis MDFKINGPC Bandung & Cimahi: ganti switch mouse mulai Rp45.000, switch keyboard Rp15.000/tombol, analog joystick mulai Rp50.000, cleaning laptop mulai Rp50.000.',
  path: '/harga',
});

const PROMOS = [
  { icon: Gift, title: 'Gratis bongkar pasang', text: 'Unggah testimoni di Instagram Story dan tandai @mdfkingpc.' },
  { icon: Percent, title: 'Diskon akhir pekan 20%', text: 'Berlaku untuk pemesanan di hari Sabtu dan Minggu.' },
  { icon: GraduationCap, title: 'Mahasiswa 30%', text: 'Potongan servis laptop dengan kartu mahasiswa aktif.' },
  { icon: Users, title: 'Cashback referral Rp20.000', text: 'Ajak teman servis dan dapatkan cashback.' },
];

export default async function HargaPage() {
  const { settings, prices } = await getContent();
  return (
    <>
      <PageHero
        eyebrow="Daftar harga"
        title="Daftar harga servis"
        text="Tarif jasa dan komponen standar. Biaya akhir dikonfirmasi setelah pengecekan gratis, sebelum pengerjaan dimulai."
      >
        <Breadcrumbs items={[{ label: 'Beranda', href: '/' }, { label: 'Daftar Harga' }]} />
        <nav aria-label="Kategori harga" className="mt-8 flex flex-wrap gap-2">
          {prices.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="chip hover:border-ink-400">
              {g.tab}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="py-16 md:py-22">
        <div className="container grid gap-14 lg:grid-cols-2">
          {prices.map((g, i) => (
            <Reveal key={g.id} delay={(i % 2) * 60} className="scroll-mt-24" >
              <div id={g.id} className="scroll-mt-24">
                <p className="eyebrow">{g.tab}</p>
                <h2 className="font-heading mt-3 text-h2-sm">{g.title}</h2>
                <div className="mt-5">
                  <PriceTable g={g} />
                </div>
                {g.note && <p className="mt-3 text-caption text-ink-500">{g.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ink-50 py-16 md:py-22">
        <div className="container">
          <p className="eyebrow">Promo</p>
          <h2 className="font-heading mt-3 text-h2-sm md:text-h2">Promo yang sedang berjalan</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROMOS.map((p, i) => (
              <Reveal key={p.title} delay={i * 60} className="card p-6">
                <p.icon className="h-5 w-5 text-red-500" />
                <h3 className="font-heading mt-5 text-h4">{p.title}</h3>
                <p className="mt-2 text-body-s text-ink-500">{p.text}</p>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-caption text-ink-500">Syarat dan ketentuan promo dapat ditanyakan ke admin. Promo tidak dapat digabung kecuali disebutkan.</p>
        </div>
      </section>

      <CtaBand settings={settings} />
      <JsonLd data={breadcrumbLd([{ name: 'Beranda', path: '/' }, { name: 'Daftar Harga', path: '/harga' }])} />
    </>
  );
}
