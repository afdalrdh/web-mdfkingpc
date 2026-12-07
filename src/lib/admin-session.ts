// Sesi admin berbasis PIN. Cookie ditandatangani HMAC-SHA256 (Web Crypto, jalan di Edge & Node).
export const ADMIN_COOKIE = 'mdf_admin';
const MAX_AGE = 60 * 60 * 24 * 14; // 14 hari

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

export async function createSessionToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifySessionToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [who, expStr, sig] = parts;
  const exp = Number(expStr);
  if (who !== 'admin' || !Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  const expected = await hmac(`${who}.${expStr}`);
  if (expected.length !== sig.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

export const SESSION_MAX_AGE = MAX_AGE;

export function adminPin(): string {
  return process.env.ADMIN_PIN || '';
}
