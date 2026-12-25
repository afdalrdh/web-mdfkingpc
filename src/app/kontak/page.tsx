import { permanentRedirect } from 'next/navigation';

// Kontak dan lokasi sekarang menjadi bagian dari halaman Tentang Kami.
export default function KontakPage() {
  permanentRedirect('/tentang#lokasi');
}
