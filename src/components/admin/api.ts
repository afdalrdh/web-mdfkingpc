'use client';

export async function api<T = any>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({ ok: false, error: 'Respons server tidak valid' }));
  if (res.status === 401) {
    window.location.href = `/admin/masuk?next=${encodeURIComponent(window.location.pathname)}`;
    throw new Error(json.error || 'Sesi berakhir');
  }
  if (!json.ok) throw new Error(json.error || 'Terjadi kesalahan');
  return json as T;
}

const FRESH = 15_000;
const boxKey = (url: string) => `mdf:${url}`;

/** Buang salinan di browser, dipanggil setelah menyimpan. */
export function forget(...urls: string[]) {
  try {
    urls.forEach((u) => sessionStorage.removeItem(boxKey(u)));
  } catch {}
}

/** Simpan salinan baru, dipakai kalau jawaban server sudah berisi data terbaru. */
export function remember(url: string, value: unknown) {
  try {
    sessionStorage.setItem(boxKey(url), JSON.stringify(value));
  } catch {}
}

/** Baca salinan yang sudah ada di browser, tanpa meminta ke server. */
export function peek<T>(url: string): T | null {
  try {
    return JSON.parse(sessionStorage.getItem(boxKey(url)) || 'null');
  } catch {
    return null;
  }
}

export function forgetAll() {
  try {
    sessionStorage.clear();
  } catch {}
}

/**
 * Tampilkan salinan terakhir dulu, lalu perbarui dari Google di belakang.
 * onData dipanggil dengan fresh=false untuk salinan, fresh=true untuk data terbaru.
 */
export async function apiQuick<T extends { at: number }>(url: string, onData: (res: T, fresh: boolean) => void, force = false): Promise<void> {
  const keep = (res: T) => {
    try {
      sessionStorage.setItem(boxKey(url), JSON.stringify(res));
    } catch {}
  };
  const isFresh = (res: T) => !force && Date.now() - res.at < FRESH;
  let copy: T | null = null;
  try {
    copy = JSON.parse(sessionStorage.getItem(boxKey(url)) || 'null');
  } catch {}
  if (!copy && !force) {
    copy = await api<T>(`${url}?cepat=1`);
    keep(copy);
  }
  if (copy) {
    onData(copy, isFresh(copy));
    if (isFresh(copy)) return;
  }
  const res = await api<T>(url);
  keep(res);
  onData(res, true);
}

/** Perkecil gambar di browser sebelum diunggah (maks 1600px, JPEG 82%). */
export async function compressImage(file: File, max = 1600): Promise<{ data: string; mime: string; name: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  const data = canvas.toDataURL('image/jpeg', 0.82);
  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  return { data, mime: 'image/jpeg', name };
}

export async function uploadImage(file: File): Promise<string> {
  const img = await compressImage(file);
  const res = await api<{ url: string }>('/api/admin/upload', { method: 'POST', body: JSON.stringify(img) });
  return res.url;
}
