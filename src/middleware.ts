import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_ROUTES = ['/login', '/register'];
const PROTECTED_PREFIX = '/chat';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('access_token')?.value;

  const isPublic = PUBLIC_ROUTES.includes(pathname);
  const isProtected = pathname.startsWith(PROTECTED_PREFIX);

  // Belum login, coba akses halaman protected → redirect ke login
  if (isProtected && !token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname); // simpan tujuan asal
    return NextResponse.redirect(loginUrl);
  }

  // Sudah login, coba akses login/register → redirect ke chat
  if (isPublic && token) {
    return NextResponse.redirect(new URL('/chat', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api).*)'
  ]
};