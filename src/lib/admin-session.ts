// Sesi admin. Cookie ditandatangani HMAC-SHA256 (Web Crypto, jalan di Edge & Node).
import { isRole, type Me } from './roles';

export const ADMIN_COOKIE = 'mdf_admin';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 14; // 14 hari

/** versi berubah saat kata sandi, role, atau status akun diubah, jadi sesi lama langsung tidak berlaku. */
export interface Session extends Me {
  versi: number;
}

/** Username untuk masuk pertama kali memakai ADMIN_PIN, sebelum ada akun super admin. */
export const PIN_USER = '-pin';

function secret(): string {
  return process.env.ADMIN_SECRET || process.env.SHEETS_API_KEY || process.env.ADMIN_PIN || 'mdfkingpc-dev-secret';
}

async function hmac(data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const encode = (v: unknown) => btoa(encodeURIComponent(JSON.stringify(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (s: string) => JSON.parse(decodeURIComponent(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export async function createSessionToken(s: Session): Promise<string> {
  const body = `v2.${encode({ ...s, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE })}`;
  return `${body}.${await hmac(body)}`;
}

export async function readSession(token?: string | null): Promise<Session | null> {
  const parts = (token || '').split('.');
  if (parts.length !== 3 || parts[0] !== 'v2') return null;
  const expected = await hmac(`${parts[0]}.${parts[1]}`);
  if (expected.length !== parts[2].length) return null;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ parts[2].charCodeAt(i);
  if (diff !== 0) return null;
  try {
    const v = decode(parts[1]);
    if (!(v.exp > Date.now() / 1000) || !v.user || !Array.isArray(v.peran)) return null;
    return { user: v.user, nama: String(v.nama || ''), peran: v.peran.filter(isRole), versi: Number(v.versi) || 0 };
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_MAX_AGE,
};

export function adminPin(): string {
  return process.env.ADMIN_PIN || '';
}
