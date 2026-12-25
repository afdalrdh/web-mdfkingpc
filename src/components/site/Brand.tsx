/* eslint-disable @next/next/no-img-element */
const FILES = { instagram: 'instagram.svg', tokopedia: 'tokopedia.png', whatsapp: 'whatsapp.webp' };

/** Logo platform dari public/brand. Untuk mengganti logo, cukup timpa berkasnya.
    onDark: garis tepi putih tipis, supaya logo bergaris hitam tetap jelas di latar gelap. */
export function Brand({ name, className = 'h-6 w-6', onDark }: { name: keyof typeof FILES; className?: string; onDark?: boolean }) {
  return <img src={`/brand/${FILES[name]}`} alt="" width={24} height={24} className={`shrink-0 object-contain ${onDark ? 'logo-edge ' : ''}${className}`} />;
}
