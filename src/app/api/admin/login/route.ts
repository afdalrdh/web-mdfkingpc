import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_MAX_AGE, adminPin, createSessionToken } from '@/lib/admin-session';

const attempts = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.n >= 8 && now - a.t < 10 * 60 * 1000) {
    return NextResponse.json({ ok: false, error: 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.' }, { status: 429 });
  }
  const { pin } = (await req.json().catch(() => ({}))) as { pin?: string };
  const expected = adminPin();
  if (!expected) {
    return NextResponse.json({ ok: false, error: 'ADMIN_PIN belum diatur di environment variable Vercel.' }, { status: 500 });
  }
  if (String(pin || '') !== expected) {
    attempts.set(ip, { n: (a && now - a.t < 10 * 60 * 1000 ? a.n : 0) + 1, t: now });
    return NextResponse.json({ ok: false, error: 'PIN salah.' }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
