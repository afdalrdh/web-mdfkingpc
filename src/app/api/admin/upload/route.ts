import { NextResponse } from 'next/server';
import { jaga } from '@/lib/admin-guard';
import { sheetsPost } from '@/lib/sheets';

export const POST = jaga('konten', async (req) => {
  const { name, mime, data } = (await req.json()) as { name: string; mime: string; data: string };
  if (!data || data.length > 8_000_000) return NextResponse.json({ ok: false, error: 'Ukuran gambar terlalu besar (maks ~6 MB).' }, { status: 400 });
  const res = await sheetsPost<{ url: string }>('uploadImage', { name, mime, data });
  return NextResponse.json({ ok: true, url: res.url });
});
