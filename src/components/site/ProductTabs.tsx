'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Product } from '@/content/types';
import { cx } from '@/lib/format';
import { Segmented } from './Segmented';

export function ProductTabs({ p }: { p: Product }) {
  const tabs = [
    { id: 'spek', label: 'Spesifikasi', show: p.specs.length > 0 },
    { id: 'desk', label: 'Deskripsi', show: true },
    { id: 'kirim', label: 'Pengiriman & garansi', show: true },
  ].filter((t) => t.show);
  const [tab, setTab] = useState(tabs[0].id);
  return (
    <div>
      <Segmented line label="Informasi produk" items={tabs} value={tab} onChange={setTab} />
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div key={tab} className="pop lg:col-span-7">
          {tab === 'spek' && (
            <dl className="overflow-hidden rounded-md border border-ink-200 bg-ink-0">
              {p.specs.map((s, i) => (
                <div key={i} className={cx('grid grid-cols-3 gap-4 px-5 py-3.5 text-body-s', i > 0 && 'border-t border-ink-200')}>
                  <dt className="text-ink-500">{s.label}</dt>
                  <dd className="col-span-2 font-semibold">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {tab === 'desk' && (
            <div className="space-y-4 text-body text-ink-700">
              <p>{p.summary}</p>
              {p.description && <p>{p.description}</p>}
            </div>
          )}
          {tab === 'kirim' && (
            <ul className="space-y-3 text-body-s text-ink-700">
              <li>Pembelian dan pembayaran melalui toko Tokopedia resmi MDFKINGPC.</li>
              <li>Area Bandung dan Cimahi dapat diantar langsung. Luar kota dikirim melalui ekspedisi Tokopedia.</li>
              <li>Produk diperiksa sebelum dikirim. Konsultasi dan pengecekan setelah pembelian gratis.</li>
            </ul>
          )}
        </div>
        {p.suitableFor.length > 0 && (
          <div className="lg:col-span-5">
            <h3 className="font-title text-h3">Cocok untuk</h3>
            <ul className="mt-4 space-y-3">
              {p.suitableFor.map((s) => (
                <li key={s} className="flex items-start gap-3 text-body-s">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-500" /> {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
