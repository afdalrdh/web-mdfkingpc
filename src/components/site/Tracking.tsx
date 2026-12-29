'use client';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

/** Statistik pengunjung & performa (Vercel Web Analytics + Speed Insights). Halaman admin tidak dihitung. */
export function Tracking() {
  return (
    <>
      <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith('/admin') ? null : e)} />
      <SpeedInsights beforeSend={(e) => (new URL(e.url).pathname.startsWith('/admin') ? null : e)} />
    </>
  );
}
