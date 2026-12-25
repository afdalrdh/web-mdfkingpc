import 'server-only';
import { randomBytes, scrypt, timingSafeEqual } from 'crypto';

const derive = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, 32, (e, k) => (e ? no(e) : ok(k))));

/** Kata sandi diacak satu arah. Yang disimpan di Google hanya hasil acaknya. */
export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  return `s1$${salt.toString('base64url')}$${(await derive(pw, salt)).toString('base64url')}`;
}

export async function checkPassword(pw: string, saved: string): Promise<boolean> {
  const [v, salt, hash] = String(saved || '').split('$');
  if (v !== 's1' || !salt || !hash) return false;
  const a = Buffer.from(hash, 'base64url');
  const b = await derive(pw, Buffer.from(salt, 'base64url'));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passwordProblem(pw: unknown): string {
  if (typeof pw !== 'string' || pw.length < 8) return 'Kata sandi minimal 8 karakter.';
  if (pw.length > 100) return 'Kata sandi terlalu panjang.';
  if (/^(.)\1+$/.test(pw) || /^(12345678|password|mdfking)/i.test(pw)) return 'Kata sandi terlalu mudah ditebak.';
  return '';
}
