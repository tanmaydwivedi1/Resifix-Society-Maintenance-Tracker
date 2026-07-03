import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  // Define protected paths
  const isDashboardPath = pathname.startsWith('/dashboard') || pathname.startsWith('/complaints') || pathname.startsWith('/notice-board') || pathname.startsWith('/settings');
  const isAdminPath = pathname.startsWith('/admin');

  // If trying to access protected paths without a token, redirect to login
  if (isDashboardPath || isAdminPath) {
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    const payload = parseJwt(token);
    if (!payload) {
      // Invalid token, clear it and redirect to login
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('token');
      return response;
    }

    // Role-based access control for /admin
    if (isAdminPath && payload.role !== 'ADMIN') {
      // Residents cannot access admin pages, redirect to resident dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Redirect authenticated users away from auth pages (login/register/landing to dashboard)
  const isAuthPath = pathname === '/login' || pathname === '/register' || pathname === '/';
  if (isAuthPath && token) {
    const payload = parseJwt(token);
    if (payload) {
      const destination = payload.role === 'ADMIN' ? '/admin' : '/dashboard';
      return NextResponse.redirect(new URL(destination, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/register',
    '/dashboard/:path*',
    '/admin/:path*',
    '/complaints/:path*',
    '/notice-board/:path*',
    '/settings/:path*',
  ],
};
