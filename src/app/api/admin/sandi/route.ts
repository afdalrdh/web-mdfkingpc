import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { AKUN_TAG } from '@/lib/admin-cache';
import { jaga } from '@/lib/admin-guard';
import { ADMIN_COOKIE, PIN_USER, cookieOptions, createSessionToken } from '@/lib/admin-session';
import type { AkunInfo } from '@/lib/bisnis';
import { checkPassword, hashPassword, passwordProblem } from '@/lib/password';
import { sheetsPost } from '@/lib/sheets';

/** Ganti kata sandi sendiri. */
export const POST = jaga(null, async (req, me) => {
  const no = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });
  if (me.user === PIN_USER) return no('Buat akun super admin dulu di menu Akun.');
  const { lama, baru } = (await req.json()) as { lama: string; baru: string };
  const p = passwordProblem(baru);
  if (p) return no(p);
  const { akun, terkunci } = await sheetsPost<{ akun: AkunInfo & { sandi: string }; terkunci: boolean }>('cariAkun', { user: me.user });
  if (terkunci) return no('Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
  if (!(await checkPassword(String(lama || ''), akun.sandi))) {
    await sheetsPost('salahSandi', { user: me.user });
    return no('Kata sandi lama salah.');
  }
  await sheetsPost('simpanAkun', { akun: [{ user: akun.user, nama: akun.nama, peran: akun.peran, aktif: true, sandi: await hashPassword(baru) }], oleh: me.nama });
  revalidateTag(AKUN_TAG);
  const res = NextResponse.json({ ok: true });
  // Perangkat lain keluar otomatis, perangkat ini tetap masuk.
  res.cookies.set(ADMIN_COOKIE, await createSessionToken({ ...me, versi: akun.versi + 1 }), cookieOptions);
  return res;
});
