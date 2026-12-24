import { cornerPath } from '@/lib/pcb';

/** Jalur PCB tipis di pojok kanan atas. Hanya tampil di layar lebar, saat tidak bertabrakan dengan teks. */
export function PcbCorner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 620 300" className={`pcb-corner pointer-events-none absolute right-0 top-0 hidden w-[38.75rem] xl:block ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d={cornerPath()} />
    </svg>
  );
}
