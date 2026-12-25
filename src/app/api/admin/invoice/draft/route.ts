import { NextResponse } from 'next/server';
import { jaga } from '@/lib/admin-guard';
import { createDraft } from '@/lib/invoice-app';

export const maxDuration = 60; // Apps Script bisa butuh belasan detik untuk membuat PDF

export const POST = jaga('tiket', async (req) => {
  const { id } = (await req.json()) as { id?: string };
  if (!id) return NextResponse.json({ ok: false, error: 'ID tiket kosong' }, { status: 400 });
  return NextResponse.json({ ok: true, data: await createDraft(id) });
});
