import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { parseSetCookie } from 'cookie';
import type { SetCookie } from 'cookie';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

const matches = (pathname: string, routes: string[]) =>
  routes.some(route => pathname === route || pathname.startsWith(`${route}/`));

// Якщо accessToken протух, але є refreshToken — оновлюємо сесію
// і повертаємо нові куки з відповіді бекенда.
type RefreshedCookie = SetCookie & { value: string };

const refreshSession = async (): Promise<RefreshedCookie[]> => {
  try {
    const response = await checkSession();
    const setCookie = response.headers['set-cookie'];
    if (!response.data.success || !setCookie) return [];

    const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
    return cookieArray
      .map(str => parseSetCookie(str))
      .filter((c): c is RefreshedCookie => Boolean(c.value));
  } catch {
    return [];
  }
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateRoute = matches(pathname, privateRoutes);
  const isPublicRoute = matches(pathname, publicRoutes);

  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;

  let isAuthenticated = Boolean(accessToken);
  let refreshedCookies: RefreshedCookie[] = [];

  if (!accessToken && refreshToken) {
    refreshedCookies = await refreshSession();
    isAuthenticated = refreshedCookies.length > 0;
  }

  let response: NextResponse;

  if (isAuthenticated && isPublicRoute) {
    response = NextResponse.redirect(new URL('/profile', request.url));
  } else if (!isAuthenticated && isPrivateRoute) {
    response = NextResponse.redirect(new URL('/sign-in', request.url));
  } else if (refreshedCookies.length > 0) {
    // Передаємо оновлені токени й у поточний запит, щоб серверні
    // компоненти (наприклад, getMe на сторінці профілю) вже бачили їх.
    refreshedCookies.forEach(({ name, value }) =>
      request.cookies.set(name, value)
    );
    response = NextResponse.next({
      request: { headers: request.headers },
    });
  } else {
    response = NextResponse.next();
  }

  refreshedCookies.forEach(({ name, value, ...options }) =>
    response.cookies.set(name, value, options)
  );

  return response;
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
