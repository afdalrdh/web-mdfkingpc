import 'server-only';
import { unstable_cache } from 'next/cache';
import { CMS_TAG } from './content';
import type { AkunInfo, SemuaData } from './bisnis';
import { sheetsGet } from './sheets';

/**
 * Salinan data admin supaya halaman langsung tampil.
 * Google Apps Script butuh beberapa detik per permintaan, jadi salinan ditampilkan dulu, lalu diperbarui di belakang.
 * `at` = kapan data diambil. Halaman memutuskan sendiri apakah perlu mengambil yang terbaru.
 */
export const BISNIS_TAG = 'bisnis';
export const AKUN_TAG = 'akun';

const wrap = <T,>(action: string, tag: string) =>
  unstable_cache(async () => ({ at: Date.now(), data: await sheetsGet<T>(action, {}, { cache: 'no-store' }) }), [`admin-${action}`], { revalidate: 60, tags: [tag] });

export const quickSemua = wrap<SemuaData>('semua', BISNIS_TAG);
export const quickAkun = wrap<{ akun: AkunInfo[] }>('akun', AKUN_TAG);
export const quickCms = wrap<Record<string, unknown>>('cms', CMS_TAG);
