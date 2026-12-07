import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/admin-session';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === '/admin/masuk' || pathname === '/api/admin/login';
  if (isLogin) return NextResponse.next();

  const ok = await verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
  if (ok) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ ok: false, error: 'Sesi admin berakhir. Silakan masuk lagi.' }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/admin/masuk';
  url.search = pathname !== '/admin' ? `?next=${encodeURIComponent(pathname)}` : '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
