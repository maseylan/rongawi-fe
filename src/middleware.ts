import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_ROUTES = ['/login', '/register'];
const PROTECTED_PREFIX = '/chat';

// Mock mode auto-login token
const MOCK_TOKEN = 'mock_jwt_token_rongawi_demo_2024';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('access_token')?.value;

  const isPublic = PUBLIC_ROUTES.includes(pathname);
  const isProtected = pathname.startsWith(PROTECTED_PREFIX);

  // Mock mode: auto-set cookie if not present
  const isMockMode = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

  if (isMockMode && !token) {
    // Set cookie dan redirect ke /chat
    const res = NextResponse.redirect(new URL('/chat', req.url));
    res.cookies.set('access_token', MOCK_TOKEN, {
      path: '/',
      maxAge: 86400,
      sameSite: 'lax',
    });
    return res;
  }

  // Belum login, coba akses halaman protected → redirect ke login
  if (isProtected && !token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname);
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
