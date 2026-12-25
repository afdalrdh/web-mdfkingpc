import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import '@fontsource-variable/inter';
import { MeProvider } from '@/components/admin/Me';
import { FeedbackProvider } from '@/components/admin/feedback';
import { ADMIN_COOKIE, readSession } from '@/lib/admin-session';
import './admin.css';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await readSession(cookies().get(ADMIN_COOKIE)?.value);
  return (
    <MeProvider me={s && { user: s.user, nama: s.nama, peran: s.peran }}>
      <FeedbackProvider>
        <div className="adm flex-1">{children}</div>
      </FeedbackProvider>
    </MeProvider>
  );
}
