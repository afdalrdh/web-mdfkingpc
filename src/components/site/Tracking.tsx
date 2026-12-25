'use client';

import { Analytics } from '@vercel/analytics/next';

/** Statistik pengunjung (Vercel Web Analytics). Halaman admin tidak dihitung. Hanya aktif di Vercel, tidak di komputer lokal. */
export function Tracking() {
  return <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith('/admin') ? null : e)} />;
}
