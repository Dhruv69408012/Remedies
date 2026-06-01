import { NextResponse } from 'next/server';

const PROTECTED_PREFIXES = ['/remedies', '/products', '/cart', '/payment', '/address', '/show'];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get('auth-token')?.value;
  if (!token) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/remedies/:path*', '/products/:path*', '/cart/:path*', '/payment/:path*', '/address/:path*', '/show/:path*'],
};
