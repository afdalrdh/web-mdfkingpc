import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { belumSiap } from '@/lib/admin-guard';
import { ADMIN_COOKIE, PIN_USER, adminPin, cookieOptions, createSessionToken, type Session } from '@/lib/admin-session';
import type { AkunInfo } from '@/lib/bisnis';
import { checkPassword } from '@/lib/password';
import { sheetsConfigured, sheetsPost } from '@/lib/sheets';

const LOCK = 10 * 60 * 1000;
const attempts = new Map<string, { n: number; t: number }>();
const no = (error: string, status = 401) => NextResponse.json({ ok: false, error }, { status });
type Cari = { akun: (AkunInfo & { sandi?: string }) | null; adaSuper: boolean; terkunci: boolean };

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.n >= 10 && now - a.t < LOCK) return no('Terlalu banyak percobaan. Coba lagi 10 menit lagi.', 429);
  const fail = (msg: string) => {
    attempts.set(ip, { n: (a && now - a.t < LOCK ? a.n : 0) + 1, t: now });
    return no(msg);
  };
  const masuk = async (s: Session) => {
    attempts.delete(ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, await createSessionToken(s), cookieOptions);
    return res;
  };

  const body = (await req.json().catch(() => ({}))) as { user?: string; sandi?: string; pin?: string };
  try {
    if (body.pin !== undefined) {
      const pin = adminPin();
      if (!pin) return no('ADMIN_PIN belum diatur di environment variable Vercel.', 500);
      const x = Buffer.from(String(body.pin));
      const y = Buffer.from(pin);
      if (x.length !== y.length || !timingSafeEqual(x, y)) return fail('PIN salah.');
      if (sheetsConfigured()) {
        try {
          if ((await sheetsPost<Cari>('cariAkun', { user: '' })).adaSuper) return no('PIN sudah tidak dipakai. Masuk dengan username dan kata sandi.', 403);
        } catch (e) {
          if (!belumSiap(e)) throw e;
        }
      }
      return masuk({ user: PIN_USER, nama: 'Super admin', peran: ['super'], versi: 0 });
    }

    const user = String(body.user || '').trim().toLowerCase();
    const sandi = String(body.sandi || '');
    if (!user || !sandi) return no('Isi username dan kata sandi.', 400);
    const { akun, terkunci } = await sheetsPost<Cari>('cariAkun', { user });
    if (terkunci) return no('Akun dikunci sementara karena terlalu banyak percobaan. Coba lagi 10 menit lagi.', 429);
    const cocok = await checkPassword(sandi, akun?.sandi || '');
    if (!akun || !akun.aktif || !cocok) {
      if (akun) await sheetsPost('salahSandi', { user });
      return fail('Username atau kata sandi salah.');
    }
    return masuk({ user: akun.user, nama: akun.nama, peran: akun.peran, versi: akun.versi });
  } catch (e) {
    if (belumSiap(e)) return no('Akun belum tersedia karena Bisnis.gs belum dipasang. Masuk dulu memakai PIN.', 503);
    return no((e as Error).message, 500);
  }
}
