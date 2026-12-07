import { NextResponse } from 'next/server';
import { sheetsPost } from '@/lib/sheets';

export async function POST(req: Request) {
  try {
    const { id, status } = (await req.json()) as { id: string; status: string };
    await sheetsPost('updateStatus', { id, status });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
