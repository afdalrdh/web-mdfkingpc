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
