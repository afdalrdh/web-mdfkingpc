import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { BISNIS_TAG } from '@/lib/admin-cache';
import { belumSiap, jaga } from '@/lib/admin-guard';
import { sheetsPost } from '@/lib/sheets';

export const maxDuration = 60;

export const POST = jaga('tiket', async (req, me) => {
  const body = (await req.json()) as { id: string; items: { group: string; name: string; qty: number; price: number }[]; status?: string; tindakan?: string };
  if (!body.id) return NextResponse.json({ ok: false, error: 'ID tiket kosong' }, { status: 400 });
  // Harga boleh minus: dipakai untuk baris potongan harga.
  const items = (body.items || [])
    .filter((i) => i.name && Number(i.qty) > 0)
    .map((i) => ({ group: i.group || 'Lainnya', name: i.name.trim(), qty: Number(i.qty), price: Number(i.price) || 0 }));
  const isi = { id: body.id, items, status: body.status, tindakan: body.tindakan, oleh: me.nama };
  try {
    await sheetsPost('simpanInvoice', isi);
  } catch (e) {
    if (!belumSiap(e)) throw e;
    await sheetsPost('saveInvoice', isi);
  }
  revalidateTag(BISNIS_TAG);
  return NextResponse.json({ ok: true });
});
