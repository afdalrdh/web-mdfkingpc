import type { Product, Service } from '@/content/types';

// Gambar potongan (latar transparan) untuk kartu. Jika tidak ada, foto biasa yang dipakai.
const cut = (k: string) => `/img/cut/${k}.webp`;

// Foto bawaan servis -> gambar potongannya. Kalau foto servis diganti lewat admin, foto baru itu yang tampil.
const SERVICE_CUTOUT: Record<string, string> = {
  '/img/f_mouse.jpg': cut('mouse'),
  '/img/f_kb.jpg': cut('kb'),
  '/img/f_ctrl.jpg': cut('joystick'),
  '/img/c_laptop.jpg': cut('laptop'),
  '/img/g_pc.jpg': cut('pc'),
  '/img/g_esport.jpg': cut('instal-game'),
};

const PHOTO_CUTOUT: Record<string, string> = {
  '/img/pc_white.jpg': cut('pc'),
  '/img/keycaps.jpg': cut('kbretro'),
  '/img/d_switch.jpg': cut('switch'),
  '/img/p_ergo.jpg': cut('mouse2'),
  '/img/p_kb.jpg': cut('kb'),
};

const TINT: Record<string, string> = {
  'PC Rakitan': '#e2dcd6',
  Keyboard: '#dfe3ea',
  Keycaps: '#f0d9cb',
  Switch: '#f6e7a8',
  Mouse: '#d5dbee',
  Upgrade: '#d9e6df',
};

export const isCutout = (src: string) => src.startsWith('/img/cut/');
export const serviceCutout = (s: Pick<Service, 'image'>) => SERVICE_CUTOUT[s.image] || s.image || '/img/box.jpg';
export const productVisual = (p: Pick<Product, 'images'>) => PHOTO_CUTOUT[p.images[0]] || p.images[0] || '/img/box.jpg';
export const productTint = (category: string) => TINT[category] || '#e6e6e4';

export function servicePrice(s: Pick<Service, 'priceFrom' | 'priceUnit'>): string {
  const perUnit = s.priceUnit.startsWith('/');
  return `${/^rp/i.test(s.priceFrom) && !perUnit ? 'Mulai ' : ''}${s.priceFrom} ${s.priceUnit}`.trim();
}
