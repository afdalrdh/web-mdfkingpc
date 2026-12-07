import { NextResponse } from 'next/server';
import { sheetsGet } from '@/lib/sheets';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') || '';
  try {
    const data = await sheetsGet('ticket', { id }, { cache: 'no-store' });
    return NextResponse.json({ ok: true, data, invoiceUrl: invoiceUrl(id) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

function invoiceUrl(id: string) {
  const base =
    process.env.INVOICE_APP_URL ||
    'https://script.google.com/macros/s/AKfycbw-d8GnZ7CoCok-U8nmp9v9_cxybwmp5WKaN5t1edaEFbRhlkOZWqDmsglxobGGlk4ZJQ/exec';
  const key = process.env.INVOICE_APP_KEY || 'mdfkingpc2026';
  return `${base}?id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`;
}
