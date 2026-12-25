import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, readSession } from '@/lib/admin-session';
import { HALAMAN, boleh } from '@/lib/roles';

/** Lapis pertama: wajib masuk, dan halaman dibatasi sesuai role. API memeriksa ulang di admin-guard. */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/masuk' || pathname === '/api/admin/login') return NextResponse.next();

  const me = await readSession(req.cookies.get(ADMIN_COOKIE)?.value);
  const url = req.nextUrl.clone();
  if (!me) {
    if (pathname.startsWith('/api/')) return NextResponse.json({ ok: false, error: 'Sesi admin berakhir. Silakan masuk lagi.' }, { status: 401 });
    url.pathname = '/admin/masuk';
    url.search = pathname !== '/admin' ? `?next=${encodeURIComponent(pathname)}` : '';
    return NextResponse.redirect(url);
  }
  const butuh = HALAMAN.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  if (butuh && !boleh(me.peran, butuh[1])) {
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }
  const res = NextResponse.next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
