import { permanentRedirect } from 'next/navigation';

// Halaman lama, dialihkan ke struktur website baru.
export default function LegacyPage() {
  permanentRedirect('/cara-pesan');
}
