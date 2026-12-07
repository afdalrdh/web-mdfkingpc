import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { CMS_TAG, getContentFresh } from '@/lib/content';
import { sheetsPost } from '@/lib/sheets';
import type { CollectionKey } from '@/content/types';

export const dynamic = 'force-dynamic';
const KEYS: CollectionKey[] = ['settings', 'services', 'prices', 'products', 'articles', 'presets'];

export async function GET() {
  try {
    const { content, stored } = await getContentFresh();
    return NextResponse.json({ ok: true, content, stored });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { collection, items } = (await req.json()) as { collection: CollectionKey; items: unknown };
    if (!KEYS.includes(collection)) return NextResponse.json({ ok: false, error: 'Koleksi tidak dikenal' }, { status: 400 });
    await sheetsPost('saveCollection', { collection, items });
    revalidateTag(CMS_TAG);
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
