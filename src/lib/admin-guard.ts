import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { quickAkun } from './admin-cache';
import { ADMIN_COOKIE, PIN_USER, readSession, type Session } from './admin-session';
import { boleh, type Akses } from './roles';
import { sheetsConfigured } from './sheets';

/** Script lama belum punya Bisnis.gs: fitur akun dan keuangan belum tersedia, tapi tiket dan invoice tetap jalan. */
export const belumSiap = (e: unknown) => /Aksi tidak dikenal|bisnis_ is not defined/i.test(String((e as Error)?.message || ''));

/** Sesi yang masih berlaku: tanda tangan benar, akun masih aktif, dan versinya sama. */
export async function sesiAktif(): Promise<Session | null> {
  const s = await readSession(cookies().get(ADMIN_COOKIE)?.value);
  if (!s) return null;
  if (!sheetsConfigured()) return s.user === PIN_USER ? s : null;
  try {
    const { akun } = (await quickAkun()).data;
    if (s.user === PIN_USER) return akun.some((a) => a.aktif && a.adaSandi && a.peran.includes('super')) ? null : s;
    const a = akun.find((x) => x.user === s.user);
    return a && a.aktif && a.versi === s.versi ? { ...s, nama: a.nama, peran: a.peran } : null;
  } catch (e) {
    if (belumSiap(e) && s.user === PIN_USER) return s;
    throw e;
  }
}

type Handler = (req: Request, me: Session) => Promise<Response>;

/** Bungkus route admin: cek sesi dan izin, lalu ubah error menjadi pesan yang bisa ditampilkan. */
export function jaga(akses: Akses | null, fn: Handler) {
  return async (req: Request) => {
    try {
      const me = await sesiAktif();
      if (!me) return NextResponse.json({ ok: false, error: 'Sesi berakhir. Silakan masuk lagi.' }, { status: 401 });
      if (akses && !boleh(me.peran, akses)) return NextResponse.json({ ok: false, error: 'Akun Anda tidak punya akses untuk ini.' }, { status: 403 });
      return await fn(req, me);
    } catch (e) {
      const err = e as Error;
      const error = err.name === 'TimeoutError' ? 'Google terlalu lama merespons. Coba lagi sebentar.' : belumSiap(e) ? 'Fitur ini perlu file Bisnis.gs di Apps Script. Langkahnya ada di PANDUAN-ADMIN.md.' : err.message;
      return NextResponse.json({ ok: false, error }, { status: 500 });
    }
  };
}
