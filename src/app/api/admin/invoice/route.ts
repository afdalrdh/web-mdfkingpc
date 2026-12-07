import { NextResponse } from 'next/server';
import { sheetsPost } from '@/lib/sheets';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      id: string;
      items: { group: string; name: string; qty: number; price: number }[];
      status?: string;
      tindakan?: string;
    };
    if (!body.id) return NextResponse.json({ ok: false, error: 'ID tiket kosong' }, { status: 400 });
    const clean = (body.items || [])
      .filter((i) => i.name && Number(i.qty) > 0)
      .map((i) => ({ group: i.group || 'Lainnya', name: i.name.trim(), qty: Number(i.qty), price: Math.max(0, Number(i.price) || 0) }));
    const data = await sheetsPost('saveInvoice', { id: body.id, items: clean, status: body.status, tindakan: body.tindakan });
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
