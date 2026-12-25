import { NextResponse } from 'next/server';
import { quickSemua } from '@/lib/admin-cache';
import { belumSiap, jaga } from '@/lib/admin-guard';
import type { SemuaData } from '@/lib/bisnis';
import { saring } from '@/lib/saring';
import { sheetsGet } from '@/lib/sheets';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export const GET = jaga(null, async (req, me) => {
  try {
    if (new URL(req.url).searchParams.has('cepat')) {
      const { at, data } = await quickSemua();
      return NextResponse.json({ ok: true, at, data: saring(data, me) });
    }
    return NextResponse.json({ ok: true, at: Date.now(), data: saring(await sheetsGet<SemuaData>('semua', {}, { cache: 'no-store' }), me) });
  } catch (e) {
    if (!belumSiap(e)) throw e;
    const { tickets } = await sheetsGet<{ tickets: SemuaData['tiket'] }>('tickets', {}, { cache: 'no-store' });
    const data: SemuaData = {
      tiket: tickets.map((t) => ({ ...t, sampai: '', nilai: null })),
      transaksi: [], transfer: [], pengeluaran: [], orang: [], diimpor: true, siap: false,
      persen: { teknisi: 50, kas: 30, liburan: 10, darurat: 10 },
    };
    return NextResponse.json({ ok: true, at: Date.now(), data: saring(data, me) });
  }
});
