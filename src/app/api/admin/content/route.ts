import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { quickCms } from '@/lib/admin-cache';
import { jaga } from '@/lib/admin-guard';
import { CMS_TAG, getContentFresh, withStored } from '@/lib/content';
import { sheetsConfigured, sheetsPost } from '@/lib/sheets';
import type { CollectionKey } from '@/content/types';

export const dynamic = 'force-dynamic';
const KEYS: CollectionKey[] = ['settings', 'services', 'prices', 'products', 'articles', 'presets'];

/** Boleh dibaca semua yang masuk: isinya memang tampil di website, dan item cepat dipakai di halaman invoice. */
export const GET = jaga(null, async (req) => {
  if (sheetsConfigured() && new URL(req.url).searchParams.has('cepat')) {
    const { at, data } = await quickCms();
    return NextResponse.json({ ok: true, at, ...withStored(data) });
  }
  return NextResponse.json({ ok: true, at: Date.now(), ...(await getContentFresh()) });
});

export const POST = jaga('konten', async (req) => {
  const { collection, items } = (await req.json()) as { collection: CollectionKey; items: unknown };
  if (!KEYS.includes(collection)) return NextResponse.json({ ok: false, error: 'Koleksi tidak dikenal' }, { status: 400 });
  await sheetsPost('saveCollection', { collection, items });
  revalidateTag(CMS_TAG);
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
});
