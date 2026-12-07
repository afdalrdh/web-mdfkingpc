import 'server-only';

// Klien untuk Google Apps Script "MDFKINGPC Website API" (lihat apps-script/WebsiteAPI.gs).
const API_URL = process.env.SHEETS_API_URL || '';
const API_KEY = process.env.SHEETS_API_KEY || '';

export const sheetsConfigured = () => Boolean(API_URL && API_KEY);

export class SheetsError extends Error {}

export async function sheetsGet<T = unknown>(action: string, params: Record<string, string> = {}, init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } }): Promise<T> {
  if (!sheetsConfigured()) throw new SheetsError('Google Sheets belum terhubung. Isi SHEETS_API_URL dan SHEETS_API_KEY di Vercel.');
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  url.searchParams.set('key', API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { redirect: 'follow', ...init });
  return parse<T>(res);
}

export async function sheetsPost<T = unknown>(action: string, body: Record<string, unknown>): Promise<T> {
  if (!sheetsConfigured()) throw new SheetsError('Google Sheets belum terhubung. Isi SHEETS_API_URL dan SHEETS_API_KEY di Vercel.');
  const res = await fetch(API_URL, {
    method: 'POST',
    // text/plain menghindari preflight; Apps Script membaca e.postData.contents
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...body, action, key: API_KEY }),
    redirect: 'follow',
    cache: 'no-store',
  });
  return parse<T>(res);
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: { ok?: boolean; error?: string; data?: unknown } & Record<string, unknown>;
  try {
    json = JSON.parse(text);
  } catch {
    throw new SheetsError('Respons Apps Script tidak valid. Pastikan Web App dideploy dengan akses "Anyone".');
  }
  if (!json.ok) throw new SheetsError(json.error || 'Permintaan ke Google Sheets gagal');
  return (json.data !== undefined ? json.data : json) as T;
}
