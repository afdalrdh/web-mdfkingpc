'use client';

import { useCallback, useEffect, useState } from 'react';
import type { SemuaData } from '@/lib/bisnis';
import { api, apiQuick, remember } from './api';

export const DATA_URL = '/api/admin/data';

/** Data tiket dan keuangan. Salinan tampil dulu, lalu diperbarui dari Google di belakang. */
export function useBisnis() {
  const [d, setD] = useState<SemuaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setErr('');
    try {
      await apiQuick<{ at: number; data: SemuaData }>(DATA_URL, (r) => setD(r.data), force);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  // Angka di menu samping ikut diperbarui.
  useEffect(() => {
    if (d) window.dispatchEvent(new Event('mdf-data'));
  }, [d]);

  /** Simpan perubahan. Jawabannya sudah berisi data terbaru. */
  const kirim = useCallback(async (aksi: string, isi: Record<string, unknown> = {}) => {
    const r = await api<{ at: number; data: SemuaData; hasil: Record<string, unknown> }>('/api/admin/bisnis', { method: 'POST', body: JSON.stringify({ aksi, ...isi }) });
    remember(DATA_URL, { at: r.at, data: r.data });
    setD(r.data);
    return r.hasil;
  }, []);

  return { d, loading, err, load, kirim };
}
