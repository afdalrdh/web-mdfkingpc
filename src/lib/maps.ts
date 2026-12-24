import { defaultSettings } from '@/content/defaults';
import type { Location } from '@/content/types';

/** Koordinat lokasi. Jika data dari admin belum punya koordinat, pakai bawaan dengan link Maps yang sama. */
export function locationCoords(l: Location): { lat: number; lng: number } | null {
  const raw = l.coords || defaultSettings.locations.find((d) => d.mapsUrl === l.mapsUrl)?.coords || '';
  const m = raw.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
}

/** Peta embed dengan pin tepat di tengah. Tanpa koordinat, Google menebak dari alamat. */
export function mapEmbedUrl(l: Location): string {
  const c = locationCoords(l);
  const q = c ? `${c.lat},${c.lng}` : encodeURIComponent(l.address);
  return `https://www.google.com/maps?q=${q}&z=17&hl=id&output=embed`;
}
