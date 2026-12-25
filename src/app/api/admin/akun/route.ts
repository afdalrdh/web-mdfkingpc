import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { AKUN_TAG, BISNIS_TAG } from '@/lib/admin-cache';
import { jaga } from '@/lib/admin-guard';
import type { AkunInfo } from '@/lib/bisnis';
import { hashPassword, passwordProblem } from '@/lib/password';
import { isRole } from '@/lib/roles';
import { sheetsGet, sheetsPost } from '@/lib/sheets';

export const dynamic = 'force-dynamic';
const segarkan = () => [AKUN_TAG, BISNIS_TAG].forEach((t) => revalidateTag(t));

export const GET = jaga('akun', async (req) => {
  if (new URL(req.url).searchParams.has('riwayat')) return NextResponse.json({ ok: true, ...(await sheetsGet<object>('riwayat', {}, { cache: 'no-store' })) });
  return NextResponse.json({ ok: true, ...(await sheetsGet<{ akun: AkunInfo[] }>('akun', {}, { cache: 'no-store' })) });
});

export const POST = jaga('akun', async (req, me) => {
  const { akun, baru } = (await req.json()) as { akun: { user: string; nama: string; peran: string[]; aktif?: boolean; password?: string }[]; baru?: boolean };
  const list = [];
  for (const a of akun || []) {
    if (a.password) {
      const p = passwordProblem(a.password);
      if (p) return NextResponse.json({ ok: false, error: `${a.nama}: ${p}` }, { status: 400 });
    } else if (baru) return NextResponse.json({ ok: false, error: `${a.nama}: kata sandi awal wajib diisi.` }, { status: 400 });
    if (a.user === me.user && (!a.peran.includes('super') || a.aktif === false)) return NextResponse.json({ ok: false, error: 'Anda tidak bisa mencabut akses super admin dari akun sendiri.' }, { status: 400 });
    list.push({ user: a.user, nama: a.nama, peran: a.peran.filter(isRole), aktif: a.aktif !== false, sandi: a.password ? await hashPassword(a.password) : undefined });
  }
  await sheetsPost('simpanAkun', { akun: list, baru, oleh: me.nama });
  segarkan();
  return NextResponse.json({ ok: true });
});

export const DELETE = jaga('akun', async (req, me) => {
  const user = new URL(req.url).searchParams.get('user') || '';
  if (user === me.user) return NextResponse.json({ ok: false, error: 'Akun sendiri tidak bisa dihapus.' }, { status: 400 });
  await sheetsPost('hapusAkun', { user, oleh: me.nama });
  segarkan();
  return NextResponse.json({ ok: true });
});
