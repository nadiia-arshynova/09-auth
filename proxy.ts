import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import type { SetCookie } from 'cookie';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

const matches = (pathname: string, routes: string[]) =>
  routes.some(route => pathname === route || pathname.startsWith(`${route}/`));

type RefreshedCookie = SetCookie & { value: string };

// Якщо accessToken протух, але є refreshToken — оновлюємо сесію
// і повертаємо нові куки з відповіді бекенда.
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

  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  if (!accessToken && refreshToken) {
    const refreshedCookies = await refreshSession();

    if (refreshedCookies.length > 0) {
      // Нові токени потрапляють у Set-Cookie відповіді.
      refreshedCookies.forEach(({ name, value, ...options }) =>
        cookieStore.set(name, value, options)
      );

      // Публічна сторінка — на головну; приватна — повторюємо запит,
      // щоб сторінка рендерилась уже з новими токенами.
      return NextResponse.redirect(
        isPublicRoute ? new URL('/', request.url) : request.nextUrl
      );
    }
  }

  if (!accessToken) {
    return isPrivateRoute
      ? NextResponse.redirect(new URL('/sign-in', request.url))
      : NextResponse.next();
  }

  return isPublicRoute
    ? NextResponse.redirect(new URL('/', request.url))
    : NextResponse.next();
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};
