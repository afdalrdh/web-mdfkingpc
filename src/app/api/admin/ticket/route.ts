import { NextResponse } from 'next/server';
import { jaga } from '@/lib/admin-guard';
import { sheetsGet } from '@/lib/sheets';

export const dynamic = 'force-dynamic';

export const GET = jaga('tiket', async (req) => {
  const id = new URL(req.url).searchParams.get('id') || '';
  return NextResponse.json({ ok: true, data: await sheetsGet('ticket', { id }, { cache: 'no-store' }) });
});
