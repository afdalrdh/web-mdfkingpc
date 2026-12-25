import 'server-only';
import { sheetsGet } from './sheets';

/** Penghubung ke Apps Script invoice yang sudah ada (Code.gs + apps-script/InvoiceWebsite.gs). */
const APP_URL =
  process.env.INVOICE_APP_URL ||
  'https://script.google.com/macros/s/AKfycbw-d8GnZ7CoCok-U8nmp9v9_cxybwmp5WKaN5t1edaEFbRhlkOZWqDmsglxobGGlk4ZJQ/exec';
const APP_KEY = process.env.INVOICE_APP_KEY || 'mdfkingpc2026';
const WAIT = 55_000;

export interface PdfResult {
  pdfUrl: string;
  date?: string;
  emailReady: boolean; // false = InvoiceWebsite.gs belum dipasang, draf email belum bisa
}

/** null = script belum punya doPost (InvoiceWebsite.gs belum dipasang). */
async function call<T>(action: string, id: string): Promise<T | null> {
  const res = await fetch(APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, id, key: APP_KEY }),
    cache: 'no-store',
    signal: AbortSignal.timeout(WAIT),
  });
  let json: { ok: boolean; error?: string; data: T };
  try {
    json = JSON.parse(await res.text());
  } catch {
    return null;
  }
  if (!json.ok) throw new Error(json.error || 'Apps Script invoice gagal memproses permintaan.');
  return json.data;
}

/** Buat PDF, atau pakai yang lama kalau isinya tidak berubah. */
export async function ensurePdf(id: string): Promise<PdfResult> {
  const data = await call<{ pdfUrl: string; date: string }>('pdf', id);
  if (data) return { ...data, emailReady: true };

  // Tanpa InvoiceWebsite.gs: buka halaman invoice seperti tombol "View Invoice" di AppSheet. PDF ikut dibuat dan link-nya ditulis ke spreadsheet.
  const url = `${APP_URL}?id=${encodeURIComponent(id)}&key=${encodeURIComponent(APP_KEY)}`;
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(WAIT) });
  const html = await res.text();
  if (!res.ok || res.url.includes('accounts.google.com')) throw new Error('Apps Script invoice tidak bisa dibuka. Pastikan akses Web App-nya "Anyone".');
  if (html.includes('tidak dapat ditampilkan')) throw new Error('Apps Script invoice menolak permintaan. Periksa INVOICE_APP_KEY dan ID tiket.');
  const t = await sheetsGet<{ ticket: { linkInvoice: string } }>('ticket', { id }, { cache: 'no-store' });
  const pdfUrl = t.ticket.linkInvoice;
  if (!/^https?:/.test(pdfUrl)) throw new Error('PDF belum terbentuk. Coba lagi.');
  return { pdfUrl, emailReady: false };
}

export async function createDraft(id: string) {
  const data = await call<{ url: string; to: string; account: string }>('draft', id);
  if (!data) throw new Error('Draf email perlu tambahan script. Pasang InvoiceWebsite.gs sekali saja, langkahnya ada di PANDUAN-ADMIN.md.');
  return data;
}
